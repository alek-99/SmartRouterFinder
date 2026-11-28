"use client";

import { useState } from "react";
import {
  LocateFixed,
  Search,
  Loader2,
  MapPin,
  Navigation2,
} from "lucide-react";
import LocationSearch from "./LocationSearch";

interface RouteSearchFormProps {
  latitude: string;
  longitude: string;
  loading: boolean;
  error: string;
  onLatitudeChange: (value: string) => void;
  onLongitudeChange: (value: string) => void;
  onGetGPS: () => void;
  onSearch: () => void;
}

export default function RouteSearchForm({
  latitude,
  longitude,
  loading,
  error,
  onLatitudeChange,
  onLongitudeChange,
  onGetGPS,
  onSearch,
}: RouteSearchFormProps) {
  const [mode, setMode] = useState<"search" | "coords">("search");
  const hasCoords = latitude !== "" && longitude !== "";

  return (
    <div className="rounded-2xl border border-white/10 bg-slate-900/80 p-5 space-y-5 backdrop-blur">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <div className="flex h-6 w-6 items-center justify-center rounded-md bg-blue-500/20 text-xs font-bold text-blue-400">
            A
          </div>
          <h2 className="text-base font-semibold text-white">Lokasi Asal</h2>
        </div>
        <p className="text-xs text-slate-500 ml-8">
          Tentukan titik awal perjalanan Anda
        </p>
      </div>

      {/* Mode Toggle */}
      <div className="flex rounded-xl border border-white/8 overflow-hidden p-0.5 bg-slate-800/50">
        <button
          onClick={() => setMode("search")}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-medium rounded-lg transition-all duration-200 ${
            mode === "search"
              ? "bg-blue-600 text-white shadow-lg shadow-blue-500/20"
              : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <Search size={13} />
          Cari Lokasi
        </button>
        <button
          onClick={() => setMode("coords")}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-medium rounded-lg transition-all duration-200 ${
            mode === "coords"
              ? "bg-blue-600 text-white shadow-lg shadow-blue-500/20"
              : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <Navigation2 size={13} />
          Koordinat
        </button>
      </div>

      {/* Search Mode */}
      {mode === "search" && (
        <LocationSearch
          onSelect={(loc) => {
            onLatitudeChange(String(loc.latitude));
            onLongitudeChange(String(loc.longitude));
          }}
        />
      )}

      {/* Coordinate Mode */}
      {mode === "coords" && (
        <div className="space-y-3">
          <div>
            <label
              htmlFor="latitude"
              className="mb-1.5 block text-xs font-medium text-slate-400"
            >
              Latitude
            </label>
            <input
              id="latitude"
              type="number"
              step="any"
              value={latitude}
              onChange={(e) => onLatitudeChange(e.target.value)}
              placeholder="-6.200000"
              className="w-full rounded-xl border border-white/10 bg-slate-800 px-4 py-3 text-sm text-white placeholder-slate-600 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-200"
            />
          </div>
          <div>
            <label
              htmlFor="longitude"
              className="mb-1.5 block text-xs font-medium text-slate-400"
            >
              Longitude
            </label>
            <input
              id="longitude"
              type="number"
              step="any"
              value={longitude}
              onChange={(e) => onLongitudeChange(e.target.value)}
              placeholder="106.800000"
              className="w-full rounded-xl border border-white/10 bg-slate-800 px-4 py-3 text-sm text-white placeholder-slate-600 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-200"
            />
          </div>
        </div>
      )}

      {/* Coordinate display when selected via search/GPS */}
      {hasCoords && mode === "search" && (
        <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 px-4 py-3">
          <div className="flex items-center gap-2 text-xs text-blue-400">
            <MapPin size={12} />
            <span className="font-medium">Koordinat dipilih</span>
          </div>
          <p className="mt-1 text-xs font-mono text-slate-300">
            {Number(latitude).toFixed(6)}, {Number(longitude).toFixed(6)}
          </p>
        </div>
      )}

      {/* GPS Button */}
      <button
        type="button"
        onClick={onGetGPS}
        disabled={loading}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-blue-500/30 bg-blue-500/10 px-4 py-3 text-sm font-medium text-blue-400 transition-all duration-200 hover:bg-blue-500/20 hover:border-blue-500/50 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <LocateFixed size={16} />
        Gunakan GPS
      </button>

      {/* Search Button */}
      <button
        type="button"
        onClick={onSearch}
        disabled={loading || !hasCoords}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 px-4 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/30 transition-all duration-200 hover:shadow-blue-500/50 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50 disabled:translate-y-0 disabled:shadow-none btn-3d"
      >
        {loading ? (
          <>
            <Loader2 size={16} className="animate-spin" />
            Mencari Rute…
          </>
        ) : (
          <>
            <Search size={16} />
            Cari Rute
          </>
        )}
      </button>

      {/* Error */}
      {error && (
        <div
          className="rounded-xl border border-red-500/20 bg-red-500/8 p-3 text-sm text-red-400"
          role="alert"
        >
          {error}
        </div>
      )}
    </div>
  );
}
