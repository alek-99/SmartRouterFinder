import { NextRequest, NextResponse } from "next/server";

// Nominatim result type
interface NominatimResult {
  place_id: number;
  name: string;
  display_name: string;
  lat: string;
  lon: string;
}

function securityHeaders(response: NextResponse): NextResponse {
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  return response;
}

function errorResponse(message: string, status: number) {
  return securityHeaders(NextResponse.json({ message }, { status }));
}

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q");

  // ── Input validation ────────────────────────────────────────
  if (!query || typeof query !== "string") {
    return errorResponse("Parameter pencarian diperlukan.", 400);
  }

  const sanitised = query.trim();

  if (sanitised.length < 3) {
    return errorResponse("Masukkan minimal 3 karakter.", 400);
  }

  if (sanitised.length > 150) {
    return errorResponse("Pencarian terlalu panjang (maks 150 karakter).", 400);
  }

  // Basic check: reject strings that look like injections / path traversal
  if (/[<>"']|\.\.\/|javascript:/i.test(sanitised)) {
    return errorResponse("Input pencarian mengandung karakter tidak valid.", 400);
  }

  // ── Nominatim request ───────────────────────────────────────
  try {
    const params = new URLSearchParams({
      q: sanitised,
      format: "jsonv2",
      limit: "5",
      countrycodes: "id",
      addressdetails: "1",
    });

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8_000);

    let response: Response;
    try {
      response = await fetch(
        `https://nominatim.openstreetmap.org/search?${params}`,
        {
          headers: {
            "User-Agent":
              "SmartRouterFinder/1.0 (baduy-route-finder; contact@example.com)",
            Accept: "application/json",
          },
          cache: "no-store",
          signal: controller.signal,
        }
      );
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
        return errorResponse("Layanan geocoding timeout.", 504);
      }
      return errorResponse("Gagal menghubungi layanan geocoding.", 502);
    } finally {
      clearTimeout(timeoutId);
    }

    if (!response.ok) {
      return errorResponse("Layanan pencarian lokasi sedang terganggu.", 502);
    }

    let data: NominatimResult[];
    try {
      data = await response.json();
    } catch {
      return errorResponse("Respons geocoding tidak valid.", 502);
    }

    if (!Array.isArray(data)) {
      return errorResponse("Respons geocoding tidak valid.", 502);
    }

    const locations = data.map((item) => ({
      id: item.place_id,
      name: item.name || item.display_name.split(",")[0],
      address: item.display_name,
      latitude: parseFloat(item.lat),
      longitude: parseFloat(item.lon),
    }));

    return securityHeaders(NextResponse.json(locations));
  } catch (error) {
    console.error("Geocoding error:", error);
    return errorResponse("Gagal mencari lokasi.", 500);
  }
}

// Block unsupported methods
export async function POST() {
  return errorResponse("Method tidak didukung.", 405);
}


// Block unsupported methods
export async function POST() {
  return errorResponse("Method tidak didukung.", 405);
}