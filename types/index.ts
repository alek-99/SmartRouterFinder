export interface Category {
  id: number;
  name: string;
  slug: string;
}

export interface Destination {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  category_id: number | null;
  city: string | null;
  address: string | null;
  latitude: number;
  longitude: number;
  open_hours: string | null;
  ticket_price: string | null;
  cover_url: string | null;
  is_published: boolean;
  created_at: string;
  updated_at: string;
  category?: Category | null;
  avg_stars?: number | null;
  total_ratings?: number;
}

export interface DestinationImage {
  id: string;
  destination_id: string;
  image_url: string;
  caption: string | null;
  sort_order: number;
}

export interface Rating {
  id: string;
  destination_id: string;
  visitor_name: string | null;
  stars: number;
  review: string | null;
  is_visible: boolean;
  created_at: string;
  destination_name?: string;
}

export interface VisitorMessage {
  id: string;
  name: string;
  email: string | null;
  message: string;
  is_read: boolean;
  show_as_testimonial: boolean;
  admin_note: string | null;
  created_at: string;
}

export interface RouteSearchLog {
  id: string;
  destination_id: string | null;
  origin_lat: number | null;
  origin_lng: number | null;
  origin_source: "gps" | "manual" | "pin" | null;
  distance_m: number | null;
  duration_s: number | null;
  nodes_explored: number | null;
  compute_ms: number | null;
  status: "success" | "not_found" | "error" | null;
  created_at: string;
  destination_name?: string | null;
}

export interface SiteSetting {
  key: string;
  value: string | null;
}

export type OriginSource = "gps" | "manual" | "pin";

export interface RouteCalculationResponse {
  status: "success" | "not_found" | "error";
  engine: "astar" | "ors" | "osrm_fallback";
  message?: string;
  distance_m: number;
  duration_s: number;
  nodes_explored: number;
  compute_ms: number;
  geometry: {
    type: "LineString";
    coordinates: [number, number][];
  };
  origin: {
    latitude: number;
    longitude: number;
    snapped_node_id?: number;
    snap_distance_m?: number;
  };
  destination: {
    id: string;
    name: string;
    slug: string;
    latitude: number;
    longitude: number;
    snapped_node_id?: number;
    snap_distance_m?: number;
  };
  comparison?: {
    provider: "openrouteservice" | "osrm";
    distance_m: number;
    duration_s: number;
    diff_percent: number;
  } | null;
}

export interface GeocodeResult {
  id: number;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
}
