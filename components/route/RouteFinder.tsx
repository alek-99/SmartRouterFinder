"use client";

import { useState, useCallback } from "react";
import dynamic from "next/dynamic";
import {
  MapPinned,
  MousePointer2,
  RotateCcw,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Layers,
} from "lucide-react";

import RouteSearchForm from "./RouteSearchForm";
import RouteResults from "./RouteResult";
import { searchRoutes } from "@/lib/routing/route-service";
import type { RouteAlternative } from "@/types/route";

const RouteMap = dynamic(() => import("@/components/maps/RouteMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full min-h-[500px] items-center justify-center bg-slate-900 rounded-2xl">
      <div className="flex flex-col items-center gap-3">
        <Loader2 className="animate-spin text-blue-400" size={32} />
        <p className="text-sm text-slate-400">Memuat peta…</p>
      </div>
    </div>
  ),
});

const CIBOLEGER: [number, number] = [-6.59394, 106.22579];

export default function RouteFinder() {
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [origin, setOrigin] = useState<[number, number]>();
  const [destination, setDestination] = useState<[number, number]>(CIBOLEGER);
  const [routes, setRoutes] = useState<RouteAlternative[]>([]);
  const [selectedRouteId, setSelectedRouteId] = useState<number>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searchDone, setSearchDone] = useState(false);

  const clearRoutes = useCallback(() => {
    setRoutes([]);
    setSearchDone(false);
    setSelectedRouteId(undefined);
  }, []);

  function handleLatitudeChange(value: string) {
    setLatitude(value);
    clearRoutes();
  }

  function handleLongitudeChange(value: string) {
    setLongitude(value);
    clearRoutes();
  }

  function validateCoordinates() {
    const lat = Number(latitude);
    const lng = Number(longitude);

    if (latitude.trim() === "" || longitude.trim() === "") {
      return "Latitude dan longitude harus diisi.";
    }
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      return "Koordinat harus berupa angka.";
    }
    if (lat < -90 || lat > 90) {
      return "Latitude harus berada antara -90 dan 90.";
    }
    if (lng < -180 || lng > 180) {
      return "Longitude harus berada antara -180 dan 180.";
    }
    return null;
  }

  async function handleSearch() {
    setError("");
    setRoutes([]);
    setSearchDone(false);

    const validationError = validateCoordinates();
    if (validationError) {
      setError(validationError);
      return;
    }

    const lat = Number(latitude);
    const lng = Number(longitude);

    setLoading(true);
    try {
      const result = await searchRoutes({ latitude: lat, longitude: lng });
      const newOrigin: [number, number] = [
        result.origin.latitude,
        result.origin.longitude,
      ];
      const newDestination: [number, number] = [
        result.destination.latitude,
        result.destination.longitude,
      ];
      setOrigin(newOrigin);
      setDestination(newDestination);
      setRoutes(result.routes);
      setSearchDone(true);
      // Auto-select recommended route
      const recommended = result.routes.find((r) => r.recommended);
      if (recommended) setSelectedRouteId(recommended.id);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal mencari rute."
      );
    } finally {
      setLoading(false);
    }
  }

  function handleGPS() {
    setError("");
    if (!navigator.geolocation) {
      setError("Browser tidak mendukung geolocation.");
      return;
    }
    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        setLatitude(String(lat));
        setLongitude(String(lng));
        setOrigin([lat, lng]);
        clearRoutes();
        setLoading(false);
      },
      (err) => {
        setLoading(false);
        const messages: Record<number, string> = {
          1: "Izin lokasi ditolak. Aktifkan izin lokasi pada browser.",
          2: "Lokasi tidak tersedia saat ini.",
          3: "Permintaan GPS timeout. Coba lagi.",
        };
        setError(messages[err.code] ?? "Gagal mendapatkan lokasi GPS.");
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 30000 }
    );
  }

  function handleMapSelection(position: [number, number]) {
    setOrigin(position);
    setLatitude(position[0].toFixed(6));
    setLongitude(position[1].toFixed(6));
    setError("");
    clearRoutes();
  }

  function handleReset() {
    setLatitude("");
    setLongitude("");
    setOrigin(undefined);
    setDestination(CIBOLEGER);
    setRoutes([]);
    setError("");
    setSearchDone(false);
    setSelectedRouteId(undefined);
  }

  return (
    <div className="space-y-6">
      {/* ── Header ── */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/20 text-blue-400">
              <MapPinned size={20} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">Route Finder</h1>
              <p className="text-sm text-slate-400 mt-0.5">
                Temukan rute menuju Ciboleger · Wisata Baduy
              </p>
            </div>
          </div>
        </div>

        {/* Status badge */}
        {searchDone && routes.length > 0 && (
          <div className="flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-sm text-emerald-400">
            <CheckCircle2 size={14} />
            {routes.length} rute ditemukan
          </div>
        )}
      </div>

      {/* ── Search + Map Grid ── */}
      <div className="grid gap-5 lg:grid-cols-[380px_1fr]">
        {/* Form Column */}
        <div className="space-y-4">
          <RouteSearchForm
            latitude={latitude}
            longitude={longitude}
            loading={loading}
            error={error}
            onLatitudeChange={handleLatitudeChange}
            onLongitudeChange={handleLongitudeChange}
            onGetGPS={handleGPS}
            onSearch={handleSearch}
          />

          {/* Destination Info */}
          <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/20">
                <span className="text-xs font-bold text-emerald-400">B</span>
              </div>
              <h3 className="font-semibold text-white text-sm">Destinasi</h3>
            </div>
            <p className="text-sm text-slate-300 font-medium">Ciboleger</p>
            <p className="mt-1 text-xs text-slate-500">
              Leuwidamar, Lebak, Banten
            </p>
            <p className="mt-2 text-xs text-slate-600">
              -6.59394°, 106.22579° · Titik akses utama wisata Baduy
            </p>
          </div>

          {/* Route selector (if multiple routes) */}
          {routes.length > 1 && (
            <div className="rounded-2xl border border-white/10 bg-white/3 p-4">
              <div className="flex items-center gap-2 mb-3">
                <Layers size={15} className="text-slate-400" />
                <p className="text-sm font-medium text-slate-300">
                  Tampilkan Rute
                </p>
              </div>
              <div className="space-y-2">
                {routes.map((route, idx) => {
                  const colors = [
                    "border-blue-500 bg-blue-500/15 text-blue-400",
                    "border-amber-500 bg-amber-500/15 text-amber-400",
                    "border-purple-500 bg-purple-500/15 text-purple-400",
                  ];
                  const color = colors[idx] ?? colors[0];
                  const isSelected = selectedRouteId === route.id;
                  return (
                    <button
                      key={route.id}
                      onClick={() => setSelectedRouteId(route.id)}
                      className={`w-full text-left rounded-xl border px-3 py-2.5 text-xs transition-all duration-200 ${
                        isSelected
                          ? color
                          : "border-white/8 text-slate-500 hover:border-white/15 hover:text-slate-400"
                      }`}
                    >
                      <span className="font-medium">
                        Rute {route.id}
                        {route.recommended && " ★ Terpendek"}
                      </span>
                      <span className="ml-2 opacity-70">
                        {route.distance_km.toFixed(1)} km
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Reset */}
          <button
            type="button"
            onClick={handleReset}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/3 px-4 py-3 text-sm font-medium text-slate-400 hover:bg-white/8 hover:text-slate-200 transition-all duration-200"
          >
            <RotateCcw size={15} />
            Reset Pencarian
          </button>
        </div>

        {/* Map Column */}
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-slate-900">
          {/* Map header */}
          <div className="flex items-center gap-2 border-b border-white/8 px-4 py-3">
            <MousePointer2 size={16} className="text-blue-400" />
            <p className="text-sm text-slate-400">
              Klik pada peta untuk menentukan lokasi asal
            </p>
            {loading && (
              <div className="ml-auto flex items-center gap-2 text-xs text-blue-400">
                <Loader2 size={13} className="animate-spin" />
                Mencari rute…
              </div>
            )}
          </div>

          {/* Map */}
          <div className="h-[520px]">
            <RouteMap
              origin={origin}
              destination={destination}
              routes={routes}
              selectedRouteId={selectedRouteId}
              onSelectLocation={handleMapSelection}
            />
          </div>
        </div>
      </div>

      {/* ── Results ── */}
      {error && !loading && routes.length === 0 && (
        <div className="flex items-center gap-3 rounded-2xl border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-400">
          <AlertCircle size={18} className="shrink-0" />
          {error}
        </div>
      )}
      <RouteResults
        routes={routes}
        selectedRouteId={selectedRouteId}
        onSelectRoute={setSelectedRouteId}
      />
    </div>
  );
}
