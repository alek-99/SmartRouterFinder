import { serverEnv } from "@/lib/env";

export interface ExternalRouteResult {
  provider: "openrouteservice" | "osrm";
  distanceM: number;
  durationS: number;
  coordinates: [number, number][]; // [lng, lat]
}

/**
 * Fetch route from OpenRouteService (if ORS_API_KEY is set) or fallback to OSRM public demo.
 * Used as optional comparison against A* or fallback when road graph is not yet imported.
 */
export async function fetchExternalComparisonRoute(
  originLat: number,
  originLng: number,
  destLat: number,
  destLng: number
): Promise<ExternalRouteResult | null> {
  // 1. Try OpenRouteService if API key is provided
  if (serverEnv.orsApiKey) {
    try {
      const controller = new AbortController();
      const t = setTimeout(() => controller.abort(), 8000);
      const res = await fetch(
        `${serverEnv.orsBaseUrl}/v2/directions/driving-car/geojson`,
        {
          method: "POST",
          headers: {
            Authorization: serverEnv.orsApiKey,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            coordinates: [
              [originLng, originLat],
              [destLng, destLat],
            ],
          }),
          signal: controller.signal,
          cache: "no-store",
        }
      );
      clearTimeout(t);
      if (res.ok) {
        const json = (await res.json()) as {
          features?: Array<{
            geometry?: { coordinates?: [number, number][] };
            properties?: { summary?: { distance?: number; duration?: number } };
          }>;
        };
        const feat = json.features?.[0];
        if (feat?.geometry?.coordinates && feat?.properties?.summary) {
          return {
            provider: "openrouteservice",
            distanceM: Math.round(feat.properties.summary.distance ?? 0),
            durationS: Math.round(feat.properties.summary.duration ?? 0),
            coordinates: feat.geometry.coordinates,
          };
        }
      }
    } catch {
      // Fall through to OSRM
    }
  }

  // 2. Try OSRM public demo
  try {
    const controller = new AbortController();
    const t = setTimeout(() => controller.abort(), 8000);
    const url = `https://router.project-osrm.org/route/v1/driving/${originLng},${originLat};${destLng},${destLat}?overview=full&geometries=geojson`;
    const res = await fetch(url, { signal: controller.signal, cache: "no-store" });
    clearTimeout(t);
    if (res.ok) {
      const json = (await res.json()) as {
        code?: string;
        routes?: Array<{
          distance: number;
          duration: number;
          geometry?: { coordinates?: [number, number][] };
        }>;
      };
      const r = json.routes?.[0];
      if (json.code === "Ok" && r?.geometry?.coordinates) {
        return {
          provider: "osrm",
          distanceM: Math.round(r.distance),
          durationS: Math.round(r.duration),
          coordinates: r.geometry.coordinates,
        };
      }
    }
  } catch {
    return null;
  }

  return null;
}
