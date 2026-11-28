"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import {
  LocateFixed,
  MapPin,
  Navigation,
  MousePointer2,
} from "lucide-react";

import LocationSearch from "./LocationSearch";

const RouteMap = dynamic(
  () => import("@/components/map/RouteMap"),
  {
    ssr: false,
    loading: () => (
      <div className="h-[500px] flex items-center justify-center bg-slate-100">
        Memuat peta...
      </div>
    ),
  }
);

interface LocationResult {
  id: number;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
}

const CIBOLEGER: [number, number] = [
  -6.59394,
  106.22579,
];

export default function RoutePlanner() {
  const [origin, setOrigin] =
    useState<[number, number]>();
  const [originName, setOriginName] =
    useState("");
  const [error, setError] = useState("");

  function selectLocation(
    location: LocationResult
  ) {
    setOrigin([
      location.latitude,
      location.longitude,
    ]);

    setOriginName(location.address);
    setError("");
  }

  function selectMapLocation(
    position: [number, number]
  ) {
    setOrigin(position);

    setOriginName(
      `Koordinat: ${position[0].toFixed(6)}, ${position[1].toFixed(6)}`
    );

    setError("");
  }

  function getGPS() {
    if (!navigator.geolocation) {
      setError(
        "Browser Anda tidak mendukung GPS."
      );
      return;
    }

    setError("");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coordinates: [number, number] = [
          position.coords.latitude,
          position.coords.longitude,
        ];

        setOrigin(coordinates);

        setOriginName(
          `Lokasi GPS: ${coordinates[0].toFixed(6)}, ${coordinates[1].toFixed(6)}`
        );
      },
      (err) => {
        switch (err.code) {
          case err.PERMISSION_DENIED:
            setError(
              "Izin lokasi ditolak. Aktifkan izin lokasi pada browser."
            );
            break;

          case err.POSITION_UNAVAILABLE:
            setError(
              "Informasi lokasi tidak tersedia."
            );
            break;

          case err.TIMEOUT:
            setError(
              "Permintaan GPS mengalami timeout."
            );
            break;

          default:
            setError(
              "Tidak dapat mendapatkan lokasi."
            );
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 30000,
      }
    );
  }

  return (
    <section
      id="route-planner"
      className="scroll-mt-24"
    >
      <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-5">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Navigation
                className="text-blue-600"
                size={20}
              />

              <h2 className="text-xl font-semibold">
                Rencanakan Perjalanan
              </h2>
            </div>

            <p className="text-sm text-slate-500">
              Tentukan lokasi awal perjalanan
              Anda menuju Ciboleger.
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Lokasi Asal
            </label>

            <LocationSearch
              onSelect={selectLocation}
            />
          </div>

          <button
            onClick={getGPS}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-blue-700 hover:bg-blue-100"
          >
            <LocateFixed size={18} />
            Gunakan Lokasi Saya
          </button>

          <div className="rounded-xl border border-slate-200 p-4">
            <div className="flex items-center gap-2 mb-2">
              <MapPin
                className="text-blue-600"
                size={18}
              />

              <span className="font-medium">
                Lokasi Asal Terpilih
              </span>
            </div>

            <p className="text-sm text-slate-500 break-words">
              {originName ||
                "Belum ada lokasi yang dipilih."}
            </p>

            {origin && (
              <div className="mt-3 text-xs text-slate-500">
                <p>
                  Latitude: {origin[0].toFixed(6)}
                </p>

                <p>
                  Longitude: {origin[1].toFixed(6)}
                </p>
              </div>
            )}
          </div>

          <div className="rounded-xl bg-slate-50 p-4">
            <div className="flex items-center gap-2 mb-2">
              <MapPin
                className="text-emerald-600"
                size={18}
              />

              <span className="font-medium">
                Tujuan Perjalanan
              </span>
            </div>

            <p className="text-sm">
              Ciboleger, Leuwidamar, Lebak,
              Banten
            </p>

            <p className="text-xs text-slate-500 mt-2">
              Titik akses awal menuju kawasan
              wisata Baduy.
            </p>
          </div>

          <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3">
            <MousePointer2
              className="text-amber-600 shrink-0"
              size={18}
            />

            <p className="text-xs text-amber-800">
              Klik langsung pada peta untuk
              menentukan lokasi asal.
            </p>
          </div>

          {error && (
            <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <button
            onClick={() => {
              setOrigin(undefined);
              setOriginName("");
              setError("");
            }}
            className="w-full rounded-xl border px-4 py-3 text-sm hover:bg-slate-50"
          >
            Reset Lokasi
          </button>
        </div>

        <div className="min-h-[500px] overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <RouteMap
            origin={origin}
            destination={CIBOLEGER}
            onSelectLocation={selectMapLocation}
          />
        </div>
      </div>
    </section>
  );
}