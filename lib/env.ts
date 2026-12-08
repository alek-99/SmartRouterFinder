// Centralized environment config reading from .env.local with safe defaults

function parseBbox(raw: string | undefined): [number, number, number, number] {
  const fallback: [number, number, number, number] = [105.0, -7.0, 106.8, -5.7];
  if (!raw) return fallback;
  const parts = raw.split(",").map((n) => Number(n.trim()));
  if (parts.length !== 4 || parts.some((n) => !Number.isFinite(n))) {
    return fallback;
  }
  return parts as [number, number, number, number];
}

function parseIntEnv(raw: string | undefined, fallback: number): number {
  if (!raw) return fallback;
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export const publicEnv = {
  appName: process.env.NEXT_PUBLIC_APP_NAME || "Smart Router Wisata Banten",
  appUrl:
    process.env.NEXT_PUBLIC_APP_URL || "https://smartrouter-one.vercel.app",
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL || "",
  supabaseAnonKey:
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    "",
  storageBucket:
    process.env.NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET || "destination-images",
  turnstileSiteKey: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "",
  mapTileUrl:
    process.env.NEXT_PUBLIC_MAP_TILE_URL ||
    "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
  mapAttribution:
    process.env.NEXT_PUBLIC_MAP_ATTRIBUTION ||
    "&copy; OpenStreetMap contributors",
  mapDefaultLat: Number(process.env.NEXT_PUBLIC_MAP_DEFAULT_LAT || "-6.4"),
  mapDefaultLng: Number(process.env.NEXT_PUBLIC_MAP_DEFAULT_LNG || "106.1"),
  mapDefaultZoom: parseIntEnv(process.env.NEXT_PUBLIC_MAP_DEFAULT_ZOOM, 9),
  bantenBbox: parseBbox(process.env.NEXT_PUBLIC_BANTEN_BBOX),
};

export const serverEnv = {
  serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || "",
  turnstileSecretKey: process.env.TURNSTILE_SECRET_KEY || "",
  nominatimBaseUrl:
    process.env.NOMINATIM_BASE_URL || "https://nominatim.openstreetmap.org",
  nominatimUserAgent:
    process.env.NOMINATIM_USER_AGENT ||
    "smart-router-banten/1.0 (contact@example.com)",
  orsBaseUrl: process.env.ORS_BASE_URL || "https://api.openrouteservice.org",
  orsApiKey: process.env.ORS_API_KEY || "",
  astarMaxSnapDistanceM: parseIntEnv(process.env.ASTAR_MAX_SNAP_DISTANCE_M, 2000),
  astarMaxNodesExplored: parseIntEnv(
    process.env.ASTAR_MAX_NODES_EXPLORED,
    500000
  ),
  astarDefaultSpeedKmh: parseIntEnv(process.env.ASTAR_DEFAULT_SPEED_KMH, 40),
  graphCacheTtlSeconds: parseIntEnv(process.env.GRAPH_CACHE_TTL_SECONDS, 3600),
  rateLimitRoutePerMin: parseIntEnv(process.env.RATE_LIMIT_ROUTE_PER_MIN, 10),
  rateLimitGeocodePerMin: parseIntEnv(
    process.env.RATE_LIMIT_GEOCODE_PER_MIN,
    20
  ),
  rateLimitFormPerMin: parseIntEnv(process.env.RATE_LIMIT_FORM_PER_MIN, 5),
};
