// Secure OSRM client – sanitises inputs before calling external API
const OSRM_BASE_URL =
  process.env.OSRM_BASE_URL ?? "https://router.project-osrm.org";

export interface RouteAlternative {
  distance: number; // metres
  duration: number; // seconds
  geometry: {
    coordinates: [number, number][]; // [lng, lat]
  };
}

function sanitiseCoordinate(value: number): number {
  if (!Number.isFinite(value)) throw new Error("Koordinat tidak valid.");
  return value;
}

export async function getRoutes(
  origin: [number, number],
  destination: [number, number]
): Promise<RouteAlternative[]> {
  // Validate inputs strictly
  const [oLng, oLat] = origin.map(sanitiseCoordinate);
  const [dLng, dLat] = destination.map(sanitiseCoordinate);

  if (oLat < -90 || oLat > 90 || dLat < -90 || dLat > 90) {
    throw new Error("Latitude di luar rentang yang valid.");
  }
  if (oLng < -180 || oLng > 180 || dLng < -180 || dLng > 180) {
    throw new Error("Longitude di luar rentang yang valid.");
  }

  // Build URL with validated coords (no user-controlled string interpolation into path)
  const coords = `${oLng},${oLat};${dLng},${dLat}`;
  const params = new URLSearchParams({
    alternatives: "3",
    overview: "full",
    geometries: "geojson",
  });

  const url = `${OSRM_BASE_URL}/route/v1/driving/${coords}?${params}`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10_000);

  let response: Response;
  try {
    response = await fetch(url, {
      cache: "no-store",
      signal: controller.signal,
      headers: {
        Accept: "application/json",
      },
    });
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      throw new Error("Routing engine timeout. Coba lagi.");
    }
    throw new Error("Gagal menghubungi routing engine.");
  } finally {
    clearTimeout(timeoutId);
  }

  if (!response.ok) {
    throw new Error("Routing engine mengembalikan error.");
  }

  let data: { code: string; routes?: RouteAlternative[] };
  try {
    data = await response.json();
  } catch {
    throw new Error("Respons routing engine tidak valid.");
  }

  if (data.code !== "Ok" || !data.routes?.length) {
    throw new Error("Tidak ditemukan rute perjalanan untuk koordinat ini.");
  }

  return data.routes.map((route) => ({
    distance: route.distance,
    duration: route.duration,
    geometry: { coordinates: route.geometry.coordinates },
  }));
}
