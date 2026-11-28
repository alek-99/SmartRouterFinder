export interface RouteGeometry {
  coordinates: [number, number][];
}

export interface RouteAlternative {
  id: number;
  distance_km: number;
  duration_minutes: number;
  rank?: number;
  recommended: boolean;
  geometry: RouteGeometry;
}

export interface RouteDestination {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  address?: string;
}

export interface RouteSearchResponse {
  origin: {
    latitude: number;
    longitude: number;
  };
  destination: RouteDestination;
  routes: RouteAlternative[];
}

export interface RouteSearchInput {
  latitude: number;
  longitude: number;
}