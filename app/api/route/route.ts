import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/client";
import { publicEnv, serverEnv } from "@/lib/env";
import { getClientIp, jsonError, jsonOk } from "@/lib/security/http";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { isWithinBbox, roundCoord3 } from "@/lib/routing/haversine";
import { loadRoadGraph } from "@/lib/routing/graph";
import { snapToNearestNode } from "@/lib/routing/snap";
import { findShortestPathAStar } from "@/lib/routing/astar";
import { fetchExternalComparisonRoute } from "@/lib/routing/ors";

const RouteRequestSchema = z.object({
  origin: z.object({
    latitude: z.number().finite().min(-90).max(90),
    longitude: z.number().finite().min(-180).max(180),
  }),
  destinationId: z.string().uuid("ID destinasi tidak valid."),
  originSource: z.enum(["gps", "manual", "pin"]).default("manual"),
  compareExternal: z.boolean().optional().default(true),
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(
    "route",
    ip,
    serverEnv.rateLimitRoutePerMin
  );
  if (!limit.allowed) {
    return jsonError(
      `Terlalu banyak permintaan pencarian rute. Coba lagi dalam ${limit.resetInSeconds} detik.`,
      429
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return jsonError("Request body harus berupa JSON yang valid.", 400);
  }

  const parsed = RouteRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return jsonError(
      parsed.error.issues[0]?.message || "Parameter rute tidak valid.",
      400
    );
  }

  const { origin, destinationId, originSource, compareExternal } = parsed.data;

  // Validate origin lies inside Banten bounding box
  if (!isWithinBbox(origin.latitude, origin.longitude, publicEnv.bantenBbox)) {
    return jsonError(
      "Lokasi awal berada di luar jangkauan wilayah Provinsi Banten (105.0,-7.0 s/d 106.8,-5.7). Silakan pilih titik di wilayah Banten.",
      400
    );
  }

  const db = createAdminClient();

  try {
    const { data: destination, error: destError } = await db
      .from("destinations")
      .select("id, name, slug, latitude, longitude, is_published")
      .eq("id", destinationId)
      .eq("is_published", true)
      .maybeSingle();

    if (destError) {
      return jsonError(`Gagal membaca data destinasi: ${destError.message}`, 500);
    }
    if (!destination) {
      return jsonError("Destinasi wisata tidak ditemukan.", 404);
    }

    const graph = await loadRoadGraph();
    const maxSnapM = serverEnv.astarMaxSnapDistanceM;

    let engine: "astar" | "ors" | "osrm_fallback" = "astar";
    let status: "success" | "not_found" | "error" = "not_found";
    let distanceM = 0;
    let durationS = 0;
    let nodesExplored = 0;
    let computeMs = 0;
    let coordinates: [number, number][] = [];
    let startSnapId: number | undefined;
    let startSnapDist: number | undefined;
    let goalSnapId: number | undefined;
    let goalSnapDist: number | undefined;

    if (graph.nodeCount > 0 && graph.edgeCount > 0) {
      const startSnap = snapToNearestNode(
        origin.latitude,
        origin.longitude,
        graph,
        maxSnapM
      );
      const goalSnap = snapToNearestNode(
        destination.latitude,
        destination.longitude,
        graph,
        Math.max(maxSnapM, 5000) // Allow slightly larger snap radius for remote wisata like Baduy/Ujung Kulon
      );

      if (startSnap && goalSnap) {
        startSnapId = startSnap.node.id;
        startSnapDist = Math.round(startSnap.distanceM);
        goalSnapId = goalSnap.node.id;
        goalSnapDist = Math.round(goalSnap.distanceM);

        const astar = findShortestPathAStar(
          graph,
          startSnap.node.id,
          goalSnap.node.id
        );
        nodesExplored = astar.nodesExplored;
        computeMs = astar.computeMs;

        if (astar.found && astar.coordinates.length > 0) {
          status = "success";
          distanceM = astar.distanceM + startSnapDist + goalSnapDist;
          durationS =
            astar.durationS +
            Math.round(
              (startSnapDist + goalSnapDist) /
                ((serverEnv.astarDefaultSpeedKmh * 1000) / 3600)
            );
          coordinates = [
            [origin.longitude, origin.latitude],
            ...astar.coordinates,
            [destination.longitude, destination.latitude],
          ];
        }
      }
    }

    // Fetch external route for comparison OR as fallback when OSM graph is empty/disconnected
    let comparison: {
      provider: "openrouteservice" | "osrm";
      distance_m: number;
      duration_s: number;
      diff_percent: number;
    } | null = null;

    if (status !== "success" || compareExternal) {
      const extStart = performance.now();
      const ext = await fetchExternalComparisonRoute(
        origin.latitude,
        origin.longitude,
        destination.latitude,
        destination.longitude
      );
      if (ext && ext.coordinates.length > 0) {
        if (status !== "success") {
          engine = ext.provider === "openrouteservice" ? "ors" : "osrm_fallback";
          status = "success";
          distanceM = ext.distanceM;
          durationS = ext.durationS;
          computeMs = Math.max(1, Math.round(performance.now() - extStart));
          coordinates = ext.coordinates;
        } else if (distanceM > 0) {
          const diff =
            (Math.abs(distanceM - ext.distanceM) / ext.distanceM) * 100;
          comparison = {
            provider: ext.provider,
            distance_m: ext.distanceM,
            duration_s: ext.durationS,
            diff_percent: Math.round(diff * 10) / 10,
          };
        }
      }
    }

    // Log route search (origin rounded to 3 decimal places for privacy per PRD)
    await db.from("route_searches").insert({
      destination_id: destination.id,
      origin_lat: roundCoord3(origin.latitude),
      origin_lng: roundCoord3(origin.longitude),
      origin_source: originSource,
      distance_m: status === "success" ? distanceM : null,
      duration_s: status === "success" ? durationS : null,
      nodes_explored: nodesExplored,
      compute_ms: computeMs,
      status,
    });

    if (status !== "success") {
      return jsonError(
        "Rute tidak ditemukan pada graf jalan Banten. Pastikan titik awal dan tujuan dekat dengan jaringan jalan.",
        404
      );
    }

    return jsonOk({
      status: "success",
      engine,
      distance_m: distanceM,
      duration_s: durationS,
      nodes_explored: nodesExplored,
      compute_ms: computeMs,
      geometry: {
        type: "LineString" as const,
        coordinates,
      },
      origin: {
        latitude: origin.latitude,
        longitude: origin.longitude,
        snapped_node_id: startSnapId,
        snap_distance_m: startSnapDist,
      },
      destination: {
        id: destination.id,
        name: destination.name,
        slug: destination.slug,
        latitude: destination.latitude,
        longitude: destination.longitude,
        snapped_node_id: goalSnapId,
        snap_distance_m: goalSnapDist,
      },
      comparison,
    });
  } catch (err) {
    console.error("POST /api/route error:", err);
    try {
      await db.from("route_searches").insert({
        destination_id: destinationId,
        origin_lat: roundCoord3(origin.latitude),
        origin_lng: roundCoord3(origin.longitude),
        origin_source: originSource,
        status: "error",
      });
    } catch {
      // ignore logging failure
    }
    return jsonError("Gagal menghitung rute perjalanan.", 500);
  }
}

export async function GET() {
  return jsonError("Method tidak didukung. Gunakan POST.", 405);
}
