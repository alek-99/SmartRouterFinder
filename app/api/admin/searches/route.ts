import { NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/client";
import { requireAdminApi } from "@/lib/auth/api-guard";
import { jsonError, jsonOk } from "@/lib/security/http";

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const from = sp.get("from")?.trim() || "";
  const to = sp.get("to")?.trim() || "";
  const destinationId = sp.get("destinationId")?.trim() || "";
  const status = sp.get("status")?.trim() || "";
  const limit = Math.min(
    200,
    Math.max(1, Number.parseInt(sp.get("limit") || "100", 10) || 100)
  );

  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  try {

    const db = createAdminClient();
    let query = db
      .from("route_searches")
      .select(
        "id, destination_id, origin_lat, origin_lng, origin_source, distance_m, duration_s, nodes_explored, compute_ms, status, created_at, destinations(name)",
        { count: "exact" }
      )
      .order("created_at", { ascending: false })
      .limit(limit);

    if (from) {
      query = query.gte("created_at", `${from}T00:00:00.000Z`);
    }
    if (to) {
      query = query.lte("created_at", `${to}T23:59:59.999Z`);
    }
    if (destinationId) {
      query = query.eq("destination_id", destinationId);
    }
    if (status) {
      query = query.eq("status", status);
    }

    const { data, count, error } = await query;
    if (error) {
      return jsonError(`Gagal memuat log pencarian: ${error.message}`, 500);
    }

    const items = (data ?? []).map((row) => {
      const destObj = Array.isArray(row.destinations)
        ? row.destinations[0]
        : row.destinations;
      return {
        ...row,
        destination_name: (destObj as { name?: string } | null)?.name ?? "-",
      };
    });

    return jsonOk({ items, total: count ?? items.length });
  } catch (err) {
    console.error("GET /api/admin/searches error:", err);
    return jsonError("Gagal memuat log pencarian.", 500);
  }
}
