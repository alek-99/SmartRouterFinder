import { NextRequest } from "next/server";
import { publicEnv, serverEnv } from "@/lib/env";
import { getClientIp, jsonError, jsonOk } from "@/lib/security/http";
import { checkRateLimit } from "@/lib/security/rate-limit";

interface NominatimItem {
  place_id: number;
  name?: string;
  display_name: string;
  lat: string;
  lon: string;
}

interface CacheEntry {
  expiresAt: number;
  items: Array<{
    id: number;
    name: string;
    address: string;
    latitude: number;
    longitude: number;
  }>;
}

const geocodeCache = new Map<string, CacheEntry>();
const CACHE_TTL_MS = 1000 * 60 * 30; // 30 minutes

export async function GET(request: NextRequest) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(
    "geocode",
    ip,
    serverEnv.rateLimitGeocodePerMin
  );
  if (!limit.allowed) {
    return jsonError(
      `Terlalu banyak pencarian lokasi. Coba lagi dalam ${limit.resetInSeconds} detik.`,
      429
    );
  }

  const query = request.nextUrl.searchParams.get("q")?.trim() || "";
  if (query.length < 3) {
    return jsonError("Masukkan minimal 3 karakter.", 400);
  }
  if (query.length > 150) {
    return jsonError("Pencarian terlalu panjang (maks 150 karakter).", 400);
  }
  if (/[<>"']|\.\.\/|javascript:/i.test(query)) {
    return jsonError("Input pencarian mengandung karakter tidak valid.", 400);
  }

  const cacheKey = query.toLowerCase();
  const cached = geocodeCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return jsonOk(cached.items);
  }

  try {
    const [minLng, minLat, maxLng, maxLat] = publicEnv.bantenBbox;
    const params = new URLSearchParams({
      q: query,
      format: "jsonv2",
      limit: "6",
      countrycodes: "id",
      viewbox: `${minLng},${maxLat},${maxLng},${minLat}`,
      bounded: "1",
      addressdetails: "1",
    });

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);

    let res: Response;
    try {
      res = await fetch(`${serverEnv.nominatimBaseUrl}/search?${params}`, {
        headers: {
          "User-Agent": serverEnv.nominatimUserAgent,
          Accept: "application/json",
        },
        cache: "no-store",
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timeoutId);
    }

    if (!res.ok) {
      return jsonError("Layanan geocoding sedang terganggu.", 502);
    }

    const rawText = await res.text();
    const data = (rawText ? JSON.parse(rawText) : []) as NominatimItem[];
    if (!Array.isArray(data)) {
      return jsonOk([]);
    }

    const items = data
      .map((item) => ({
        id: item.place_id,
        name: item.name || item.display_name.split(",")[0],
        address: item.display_name,
        latitude: Number.parseFloat(item.lat),
        longitude: Number.parseFloat(item.lon),
      }))
      .filter(
        (item) =>
          Number.isFinite(item.latitude) && Number.isFinite(item.longitude)
      );

    geocodeCache.set(cacheKey, {
      expiresAt: Date.now() + CACHE_TTL_MS,
      items,
    });

    return jsonOk(items);
  } catch (err) {
    console.error("GET /api/geocode error:", err);
    return jsonError("Gagal mencari lokasi.", 500);
  }
}
