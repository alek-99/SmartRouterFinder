"use client";

import { useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  useMap,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { publicEnv } from "@/lib/env";

const pickerIcon = L.divIcon({
  html: `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="44" viewBox="0 0 36 48">
    <path d="M18 2C10.3 2 4 8.3 4 16C4 26 18 45 18 45S32 26 32 16C32 8.3 25.7 2 18 2Z" fill="#2563eb" stroke="#fff" stroke-width="2.5"/>
    <circle cx="18" cy="16" r="6" fill="#fff"/>
  </svg>`,
  className: "",
  iconSize: [32, 44],
  iconAnchor: [16, 44],
});

function ClickListener({
  onChange,
}: {
  onChange: (lat: number, lng: number) => void;
}) {
  useMapEvents({
    click(e) {
      onChange(
        Number(e.latlng.lat.toFixed(6)),
        Number(e.latlng.lng.toFixed(6))
      );
    },
  });
  return null;
}

function CenterUpdater({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap();
  useEffect(() => {
    if (Number.isFinite(lat) && Number.isFinite(lng)) {
      map.setView([lat, lng], Math.max(map.getZoom(), 11));
    }
  }, [map, lat, lng]);
  return null;
}

export default function LocationPickerMap({
  latitude,
  longitude,
  onChange,
}: {
  latitude: number;
  longitude: number;
  onChange: (lat: number, lng: number) => void;
}) {
  const valid =
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    latitude !== 0 &&
    longitude !== 0;

  const center: [number, number] = valid
    ? [latitude, longitude]
    : [publicEnv.mapDefaultLat, publicEnv.mapDefaultLng];

  return (
    <MapContainer
      center={center}
      zoom={valid ? 12 : publicEnv.mapDefaultZoom}
      scrollWheelZoom={true}
      className="h-full w-full"
    >
      <TileLayer
        attribution={publicEnv.mapAttribution}
        url={publicEnv.mapTileUrl}
      />
      <ClickListener onChange={onChange} />
      {valid && <CenterUpdater lat={latitude} lng={longitude} />}
      {valid && <Marker position={[latitude, longitude]} icon={pickerIcon} />}
    </MapContainer>
  );
}
