"use client";
import { useEffect, useRef } from "react";
import { useMap } from "react-leaflet";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMapEvents,
  Polyline,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { RouteAlternative } from "@/types/route";

// ─── Custom SVG Markers ───────────────────────────────────────
function createSvgIcon(color: string, label: string) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="36" height="48" viewBox="0 0 36 48">
      <defs>
        <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="${color}" flood-opacity="0.4"/>
        </filter>
      </defs>
      <path d="M18 2C10.3 2 4 8.3 4 16C4 26 18 46 18 46S32 26 32 16C32 8.3 25.7 2 18 2Z"
        fill="${color}" stroke="white" stroke-width="2.5" filter="url(#shadow)"/>
      <circle cx="18" cy="16" r="7" fill="white" opacity="0.95"/>
      <text x="18" y="21" text-anchor="middle" font-size="10" font-weight="700" fill="${color}">${label}</text>
    </svg>
  `;
  return L.divIcon({
    html: svg,
    className: "",
    iconSize: [36, 48],
    iconAnchor: [18, 48],
    popupAnchor: [0, -48],
  });
}

const originIcon = createSvgIcon("#2563eb", "A");
const destinationIcon = createSvgIcon("#10b981", "B");

// Route colors for each alternative
const ROUTE_COLORS = [
  "#2563eb", // recommended – blue
  "#f59e0b", // alt 2 – amber
  "#8b5cf6", // alt 3 – purple
];

const ROUTE_WEIGHTS = [5, 4, 3];
const ROUTE_OPACITY = [0.9, 0.7, 0.6];
const ROUTE_DASH = [undefined, "10 6", "6 8"];

// ─── Handlers ────────────────────────────────────────────────
function MapClickHandler({
  onSelectLocation,
}: {
  onSelectLocation?: (position: [number, number]) => void;
}) {
  useMapEvents({
    click(event) {
      onSelectLocation?.([event.latlng.lat, event.latlng.lng]);
    },
  });
  return null;
}

function MapUpdater({ position }: { position?: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    if (position) {
      map.flyTo(position, 13, { animate: true, duration: 1.2 });
    }
  }, [map, position]);
  return null;
}

function RouteFitBounds({ routes }: { routes: RouteAlternative[] }) {
  const map = useMap();
  const prevRoutesRef = useRef<RouteAlternative[]>([]);

  useEffect(() => {
    if (routes.length === 0) return;
    if (routes === prevRoutesRef.current) return;
    prevRoutesRef.current = routes;

    // Collect all coordinates from all routes
    const allCoords: L.LatLngTuple[] = [];
    routes.forEach((r) => {
      r.geometry.coordinates.forEach(([lng, lat]) => {
        allCoords.push([lat, lng]);
      });
    });

    if (allCoords.length > 0) {
      const bounds = L.latLngBounds(allCoords);
      map.fitBounds(bounds, { padding: [40, 40], animate: true, duration: 1.2 });
    }
  }, [map, routes]);

  return null;
}

// ─── Main Component ──────────────────────────────────────────
interface RouteMapProps {
  origin?: [number, number];
  destination: [number, number];
  routes?: RouteAlternative[];
  selectedRouteId?: number;
  onSelectLocation?: (position: [number, number]) => void;
}

export default function RouteMap({
  origin,
  destination,
  routes = [],
  selectedRouteId,
  onSelectLocation,
}: RouteMapProps) {
  return (
    <MapContainer
      center={destination}
      zoom={10}
      scrollWheelZoom={true}
      className="h-full w-full"
      zoomControl={true}
    >
      {/* Dark-ish Tile Layer – Carto Dark Matter */}
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        subdomains="abcd"
        maxZoom={20}
      />

      <MapClickHandler onSelectLocation={onSelectLocation} />
      <MapUpdater position={origin} />
      <RouteFitBounds routes={routes} />

      {/* ── Route Polylines ── */}
      {routes.map((route, idx) => {
        // Convert GeoJSON [lng, lat] → Leaflet [lat, lng]
        const positions: L.LatLngTuple[] = route.geometry.coordinates.map(
          ([lng, lat]) => [lat, lng]
        );
        const isSelected =
          selectedRouteId === undefined
            ? route.recommended
            : selectedRouteId === route.id;
        const colorIdx = route.id - 1 < ROUTE_COLORS.length ? route.id - 1 : idx;

        return (
          <Polyline
            key={route.id}
            positions={positions}
            pathOptions={{
              color: ROUTE_COLORS[colorIdx] ?? "#2563eb",
              weight: isSelected
                ? (ROUTE_WEIGHTS[colorIdx] ?? 5) + 1
                : ROUTE_WEIGHTS[colorIdx] ?? 4,
              opacity: isSelected ? 1 : ROUTE_OPACITY[colorIdx] ?? 0.65,
              dashArray: isSelected ? undefined : ROUTE_DASH[colorIdx],
              lineCap: "round",
              lineJoin: "round",
            }}
          />
        );
      })}

      {/* ── Destination Marker ── */}
      <Marker position={destination} icon={destinationIcon}>
        <Popup className="font-sans">
          <div className="p-1">
            <strong className="text-emerald-700">Ciboleger</strong>
            <p className="text-xs text-slate-500 mt-1">
              Titik akses wisata Baduy
              <br />
              Leuwidamar, Lebak, Banten
            </p>
          </div>
        </Popup>
      </Marker>

      {/* ── Origin Marker ── */}
      {origin && (
        <Marker position={origin} icon={originIcon}>
          <Popup className="font-sans">
            <div className="p-1">
              <strong className="text-blue-700">Lokasi Asal</strong>
              <p className="text-xs text-slate-500 mt-1">
                {origin[0].toFixed(5)}, {origin[1].toFixed(5)}
              </p>
            </div>
          </Popup>
        </Marker>
      )}
    </MapContainer>
  );
}
