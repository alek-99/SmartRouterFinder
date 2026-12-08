"use client";

import { useEffect, useMemo, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  useMap,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { publicEnv } from "@/lib/env";

function createPinIcon(color: string, label: string, pulse = false) {
  const pulseRing = pulse
    ? `<circle cx="18" cy="43" r="8" fill="${color}" opacity="0.28"><animate attributeName="r" from="4" to="14" dur="1.6s" repeatCount="indefinite"/><animate attributeName="opacity" from="0.5" to="0" dur="1.6s" repeatCount="indefinite"/></circle>`
    : "";
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="36" height="50" viewBox="0 0 36 50">
      <defs>
        <filter id="pinShadow-${label}" x="-25%" y="-25%" width="150%" height="150%">
          <feDropShadow dx="0" dy="4" stdDeviation="3" flood-color="${color}" flood-opacity="0.45"/>
        </filter>
      </defs>
      ${pulseRing}
      <path d="M18 2C10.3 2 4 8.3 4 16C4 26 18 45 18 45S32 26 32 16C32 8.3 25.7 2 18 2Z"
        fill="${color}" stroke="#ffffff" stroke-width="2.5" filter="url(#pinShadow-${label})"/>
      <circle cx="18" cy="16" r="7" fill="#ffffff" opacity="0.96"/>
      <text x="18" y="19.5" text-anchor="middle" font-size="10" font-weight="800" fill="${color}">${label}</text>
    </svg>
  `;
  return L.divIcon({
    html: svg,
    className: "",
    iconSize: [36, 50],
    iconAnchor: [18, 45],
    popupAnchor: [0, -44],
  });
}

const originIcon = createPinIcon("#2563eb", "A", true);
const destinationIcon = createPinIcon("#10b981", "B", false);

function MapClickHandler({
  onSelectLocation,
}: {
  onSelectLocation?: (pos: [number, number]) => void;
}) {
  useMapEvents({
    click(e) {
      onSelectLocation?.([e.latlng.lat, e.latlng.lng]);
    },
  });
  return null;
}

function MapViewportController({
  origin,
  destination,
  routeCoords,
}: {
  origin?: [number, number];
  destination?: [number, number];
  routeCoords: [number, number][];
}) {
  const map = useMap();

  useEffect(() => {
    if (routeCoords.length > 1) {
      const bounds = L.latLngBounds(routeCoords);
      map.fitBounds(bounds, { padding: [44, 44], animate: true, duration: 1.0 });
      return;
    }
    if (origin && destination) {
      const bounds = L.latLngBounds([origin, destination]);
      map.fitBounds(bounds, { padding: [50, 50], animate: true, duration: 1.0 });
      return;
    }
    if (destination) {
      map.flyTo(destination, 12, { animate: true, duration: 0.9 });
    }
  }, [map, origin, destination, routeCoords]);

  return null;
}

interface RouteMapProps {
  origin?: [number, number];
  destination?: [number, number];
  destinationName?: string;
  geometryCoordinates?: [number, number][]; // GeoJSON [lng, lat]
  onSelectLocation?: (pos: [number, number]) => void;
}

export default function RouteMap({
  origin,
  destination,
  destinationName = "Tujuan Wisata",
  geometryCoordinates = [],
  onSelectLocation,
}: RouteMapProps) {
  // Convert GeoJSON [lng, lat] -> Leaflet [lat, lng]
  const fullLatLngs = useMemo<[number, number][]>(
    () => geometryCoordinates.map(([lng, lat]) => [lat, lng]),
    [geometryCoordinates]
  );

  // Progressive animated route drawing
  const [drawCount, setDrawCount] = useState(0);

  useEffect(() => {
    if (fullLatLngs.length < 2) {
      setDrawCount(0);
      return;
    }
    let rafId = 0;
    const start = performance.now();
    const duration = 900; // ms

    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const count = Math.max(2, Math.round(eased * fullLatLngs.length));
      setDrawCount(count);
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [fullLatLngs]);

  const visibleLatLngs = useMemo(
    () =>
      drawCount >= fullLatLngs.length
        ? fullLatLngs
        : fullLatLngs.slice(0, drawCount),
    [fullLatLngs, drawCount]
  );

  const center: [number, number] = destination ?? [
    publicEnv.mapDefaultLat,
    publicEnv.mapDefaultLng,
  ];

  return (
    <MapContainer
      center={center}
      zoom={publicEnv.mapDefaultZoom}
      scrollWheelZoom={true}
      className="h-full w-full"
    >
      <TileLayer
        attribution={publicEnv.mapAttribution}
        url={publicEnv.mapTileUrl}
        maxZoom={19}
      />

      <MapClickHandler onSelectLocation={onSelectLocation} />
      <MapViewportController
        origin={origin}
        destination={destination}
        routeCoords={fullLatLngs}
      />

      {/* Glowing Outer Route Underlay */}
      {visibleLatLngs.length > 1 && (
        <Polyline
          positions={visibleLatLngs}
          pathOptions={{
            color: "#38bdf8",
            weight: 10,
            opacity: 0.28,
            lineCap: "round",
            lineJoin: "round",
          }}
        />
      )}

      {/* Primary Solid Route */}
      {visibleLatLngs.length > 1 && (
        <Polyline
          positions={visibleLatLngs}
          pathOptions={{
            color: "#2563eb",
            weight: 5,
            opacity: 0.95,
            lineCap: "round",
            lineJoin: "round",
          }}
        />
      )}

      {/* Animated Flowing Highlight */}
      {visibleLatLngs.length > 1 && (
        <Polyline
          positions={visibleLatLngs}
          pathOptions={{
            color: "#34d399",
            weight: 3,
            opacity: 0.9,
            className: "astar-route-flow",
            lineCap: "round",
          }}
        />
      )}

      {destination && (
        <Marker position={destination} icon={destinationIcon}>
          <Popup>
            <div className="p-1 text-xs">
              <p className="font-bold text-emerald-400">{destinationName}</p>
              <p className="mt-1 text-slate-300">
                {destination[0].toFixed(5)}, {destination[1].toFixed(5)}
              </p>
            </div>
          </Popup>
        </Marker>
      )}

      {origin && (
        <Marker position={origin} icon={originIcon}>
          <Popup>
            <div className="p-1 text-xs">
              <p className="font-bold text-blue-400">Lokasi Awal Anda</p>
              <p className="mt-1 text-slate-300">
                {origin[0].toFixed(5)}, {origin[1].toFixed(5)}
              </p>
            </div>
          </Popup>
        </Marker>
      )}
    </MapContainer>
  );
}
