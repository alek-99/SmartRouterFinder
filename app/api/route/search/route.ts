
import { NextResponse } from "next/server";
import { getRoutes } from "@/lib/routing/osrm";
import { supabase } from "@/lib/supabase/client";

// Security headers
function securityHeaders(response: NextResponse): NextResponse {
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  return response;
}

// Standard error response
function errorResponse(message: string, status: number) {
  return securityHeaders(
    NextResponse.json({ message }, { status })
  );
}

export async function POST(request: Request) {
  // Validate Content-Type
  const contentType = request.headers.get("content-type") ?? "";

  if (!contentType.includes("application/json")) {
    return errorResponse("Content-Type harus application/json.", 415);
  }

  // Parse body safely
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return errorResponse("Body request tidak valid (JSON).", 400);
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return errorResponse("Body request harus berupa objek JSON.", 400);
  }

  const { latitude, longitude } = body as Record<string, unknown>;

  // Validate coordinate types and ranges
  if (
    typeof latitude !== "number" ||
    typeof longitude !== "number" ||
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180
  ) {
    return errorResponse("Koordinat lokasi asal tidak valid.", 400);
  }

  // Reject suspicious coordinates
  if (latitude === 0 && longitude === 0) {
    return errorResponse(
      "Koordinat (0, 0) tidak valid. Masukkan lokasi nyata.",
      400
    );
  }

  try {
    // Fetch primary destination from Supabase
    const { data: destination, error: dbError } = await supabase
      .from("destinations")
      .select("id, name, latitude, longitude, address")
      .eq("is_primary", true)
      .eq("is_active", true)
      .limit(1)
      .maybeSingle();

    if (dbError) {
      console.error("Supabase error:", dbError.message);
      return errorResponse("Database error.", 500);
    }

    if (!destination) {
      return errorResponse("Destinasi utama belum tersedia.", 404);
    }

    // Validate destination coordinates
    if (
      typeof destination.latitude !== "number" ||
      typeof destination.longitude !== "number"
    ) {
      return errorResponse("Data destinasi tidak valid.", 500);
    }

    // OSRM routing
    // OSRM uses [longitude, latitude]
    const origin: [number, number] = [longitude, latitude];

    const target: [number, number] = [
      destination.longitude,
      destination.latitude,
    ];

    const routes = await getRoutes(origin, target);

    // Sort routes by distance
    const sortedRoutes = routes
      .map((route, index) => ({
        id: index + 1,
        distance_km: route.distance / 1000,
        duration_minutes: route.duration / 60,
        geometry: route.geometry,
      }))
      .sort((a, b) => a.distance_km - b.distance_km)
      .map((route, index) => ({
        ...route,
        rank: index + 1,
        recommended: index === 0,
      }));

    // Return successful response
    return securityHeaders(
      NextResponse.json({
        origin: { latitude, longitude },
        destination,
        routes: sortedRoutes,
      })
    );
  } catch (err) {
    console.error("Route search error:", err);

    const message =
      err instanceof Error
        ? err.message
        : "Gagal melakukan pencarian rute.";

    return errorResponse(message, 500);
  }
}

// Block unsupported methods
export async function GET() {
  return errorResponse("Method tidak didukung.", 405);
}
