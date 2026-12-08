"use client";

import { useState, useCallback, useRef } from "react";
import dynamic from "next/dynamic";
import { motion, AnimatePresence } from "framer-motion";
import {
  Compass,
  LocateFixed,
  Search,
  MapPin,
  MousePointer2,
  Loader2,
  Route,
  Timer,
  Cpu,
  Network,
  RotateCcw,
  AlertCircle,
  Sparkles,
  CheckCircle2,
  GitCompare,
} from "lucide-react";
import type {
  Destination,
  GeocodeResult,
  OriginSource,
  RouteCalculationResponse,
} from "@/types";
import { parseJsonSafe } from "@/lib/security/http";
import { publicEnv } from "@/lib/env";

const RouteMap = dynamic(() => import("@/components/maps/RouteMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full min-h-[460px] items-center justify-center bg-slate-900 rounded-2xl">
      <div className="flex flex-col items-center gap-3">
        <Loader2 className="animate-spin text-blue-400" size={28} />
        <p className="text-sm text-slate-400">Memuat peta interaktif…</p>
      </div>
    </div>
  ),
});

function formatDuration(seconds: number): string {
  const mins = Math.max(1, Math.round(seconds / 60));
  const hours = Math.floor(mins / 60);
  const rem = mins % 60;
  if (hours === 0) return `${rem} menit`;
  if (rem === 0) return `${hours} jam`;
  return `${hours} jam ${rem} mnt`;
}

function isInsideBanten(lat: number, lng: number): boolean {
  const [minLng, minLat, maxLng, maxLat] = publicEnv.bantenBbox;
  return lat >= minLat && lat <= maxLat && lng >= minLng && lng <= maxLng;
}

interface SmartRouterWidgetProps {
  destinations: Destination[];
  fixedDestinationId?: string;
}

export default function SmartRouterWidget({
  destinations,
  fixedDestinationId,
}: SmartRouterWidgetProps) {
  const [selectedDestId, setSelectedDestId] = useState<string>(
    fixedDestinationId || destinations[0]?.id || ""
  );
  const activeDestination = destinations.find((d) => d.id === selectedDestId);

  const [origin, setOrigin] = useState<[number, number] | undefined>();
  const [originSource, setOriginSource] = useState<OriginSource>("manual");
  const [latInput, setLatInput] = useState("");
  const [lngInput, setLngInput] = useState("");

  // Address Geocoding
  const [query, setQuery] = useState("");
  const [geoResults, setGeoResults] = useState<GeocodeResult[]>([]);
  const [geoLoading, setGeoLoading] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Route State
  const [routeResult, setRouteResult] =
    useState<RouteCalculationResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [error, setError] = useState("");

  const runGeocode = useCallback(async (q: string) => {
    const clean = q.trim();
    if (clean.length < 3) {
      setGeoResults([]);
      return;
    }
    setGeoLoading(true);
    try {
      const res = await fetch(`/api/geocode?q=${encodeURIComponent(clean)}`, {
        cache: "no-store",
      });
      const { data } = await parseJsonSafe<
        GeocodeResult[] | { message?: string }
      >(res);
      if (!res.ok) {
        const msg =
          data && !Array.isArray(data) && data.message
            ? data.message
            : "Gagal mencari alamat.";
        setError(msg);
        setGeoResults([]);
      } else if (Array.isArray(data)) {
        setGeoResults(data);
      }
    } catch {
      setError("Gagal menghubungi layanan pencarian alamat.");
    } finally {
      setGeoLoading(false);
    }
  }, []);

  function handleQueryChange(val: string) {
    setQuery(val);
    setError("");
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (val.trim().length >= 3) {
      debounceRef.current = setTimeout(() => runGeocode(val), 550);
    } else {
      setGeoResults([]);
    }
  }

  function handleSelectGeocode(loc: GeocodeResult) {
    setQuery(loc.name);
    setGeoResults([]);
    setOrigin([loc.latitude, loc.longitude]);
    setLatInput(loc.latitude.toFixed(6));
    setLngInput(loc.longitude.toFixed(6));
    setOriginSource("manual");
    setRouteResult(null);
    setError("");
  }

  function handleMapClick(pos: [number, number]) {
    setOrigin(pos);
    setLatInput(pos[0].toFixed(6));
    setLngInput(pos[1].toFixed(6));
    setOriginSource("pin");
    setRouteResult(null);
    setError("");
  }

  function handleUseGPS() {
    setError("");
    if (!navigator.geolocation) {
      setError("Browser Anda tidak mendukung GPS / Geolocation.");
      return;
    }
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        setOrigin([lat, lng]);
        setLatInput(lat.toFixed(6));
        setLngInput(lng.toFixed(6));
        setOriginSource("gps");
        setRouteResult(null);
        setGpsLoading(false);
        if (!isInsideBanten(lat, lng)) {
          setError(
            "Lokasi GPS Anda terdeteksi di luar wilayah Provinsi Banten. Klik titik di peta Banten atau cari alamat di Banten untuk mencari rute."
          );
        }
      },
      (err) => {
        setGpsLoading(false);
        const msgMap: Record<number, string> = {
          1: "Izin lokasi ditolak. Silakan cari alamat atau klik langsung pada peta.",
          2: "Informasi lokasi tidak tersedia.",
          3: "Permintaan GPS timeout. Silakan coba lagi atau pilih titik di peta.",
        };
        setError(msgMap[err.code] || "Gagal mengambil lokasi GPS.");
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 30000 }
    );
  }

  async function handleCalculateRoute() {
    setError("");
    setRouteResult(null);

    if (!activeDestination) {
      setError("Pilih destinasi wisata tujuan terlebih dahulu.");
      return;
    }

    const lat = Number(latInput);
    const lng = Number(lngInput);
    if (!latInput.trim() || !lngInput.trim() || !Number.isFinite(lat) || !Number.isFinite(lng)) {
      setError("Tentukan titik lokasi awal melalui GPS, pencarian alamat, atau klik pada peta.");
      return;
    }

    if (!isInsideBanten(lat, lng)) {
      setError(
        "Titik awal berada di luar wilayah Provinsi Banten. Pilih lokasi di area Banten (contoh: Serang, Pandeglang, Rangkasbitung, Cilegon, Tangerang)."
      );
      return;
    }

    setOrigin([lat, lng]);
    setLoading(true);

    try {
      const res = await fetch("/api/route", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          origin: { latitude: lat, longitude: lng },
          destinationId: activeDestination.id,
          originSource,
          compareExternal: true,
        }),
      });

      const { data, rawText } =
        await parseJsonSafe<RouteCalculationResponse>(res);

      if (!res.ok) {
        setError(
          data?.message ||
            (rawText ? `Server error (${res.status})` : "Gagal menghitung rute.")
        );
        return;
      }

      if (!data || !data.geometry?.coordinates) {
        setError("Respons rute dari server tidak lengkap.");
        return;
      }

      setRouteResult(data);
    } catch {
      setError("Terjadi kesalahan jaringan saat menghitung rute.");
    } finally {
      setLoading(false);
    }
  }

  function handleReset() {
    setOrigin(undefined);
    setLatInput("");
    setLngInput("");
    setQuery("");
    setGeoResults([]);
    setRouteResult(null);
    setError("");
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[400px_1fr]">
        {/* Left Control Panel */}
        <div className="glass-panel rounded-3xl p-6 space-y-5 shadow-2xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 text-white shadow-lg shadow-blue-500/30">
                <Compass size={18} />
              </div>
              <div>
                <h3 className="font-bold text-white text-base">
                  Smart Router Finder
                </h3>
                <p className="text-[11px] text-cyan-400">
                  Algoritma A* Shortest Path
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleReset}
              title="Reset"
              className="p-2 rounded-xl border border-white/10 text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
            >
              <RotateCcw size={15} />
            </button>
          </div>

          {/* Destination Selector (when not fixed) */}
          {!fixedDestinationId && (
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">
                Wisata Tujuan (B)
              </label>
              <select
                value={selectedDestId}
                onChange={(e) => {
                  setSelectedDestId(e.target.value);
                  setRouteResult(null);
                }}
                className="w-full rounded-xl border border-white/10 bg-slate-900 px-3.5 py-3 text-sm text-white outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
              >
                {destinations.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} {d.city ? `— ${d.city}` : ""}
                  </option>
                ))}
              </select>
            </div>
          )}

          {fixedDestinationId && activeDestination && (
            <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/8 p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400">
                <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-emerald-500/20">
                  B
                </span>
                Tujuan Wisata
              </div>
              <p className="mt-1.5 text-sm font-semibold text-white">
                {activeDestination.name}
              </p>
              <p className="text-xs text-slate-400 mt-0.5">
                {activeDestination.city || activeDestination.address}
              </p>
            </div>
          )}

          {/* Origin Section */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-xs font-semibold text-blue-400">
                <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-blue-500/20">
                  A
                </span>
                Titik Asal Perjalanan
              </span>
              <button
                type="button"
                onClick={handleUseGPS}
                disabled={gpsLoading}
                className="inline-flex items-center gap-1.5 rounded-lg border border-blue-500/30 bg-blue-500/10 px-2.5 py-1.5 text-xs font-medium text-blue-300 hover:bg-blue-500/20 transition-colors disabled:opacity-50"
              >
                {gpsLoading ? (
                  <Loader2 size={12} className="animate-spin" />
                ) : (
                  <LocateFixed size={12} />
                )}
                {gpsLoading ? "Mencari GPS…" : "Gunakan GPS"}
              </button>
            </div>

            {/* Geocode Input */}
            <div className="relative">
              <Search
                size={15}
                className="absolute left-3.5 top-3.5 text-slate-500"
              />
              <input
                value={query}
                onChange={(e) => handleQueryChange(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    runGeocode(query);
                  }
                }}
                placeholder="Ketik kota / kecamatan di Banten (mis: Serang)"
                className="w-full rounded-xl border border-white/10 bg-slate-900 pl-10 pr-9 py-3 text-sm text-white placeholder-slate-500 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
              />
              {geoLoading && (
                <Loader2
                  size={14}
                  className="animate-spin text-blue-400 absolute right-3.5 top-3.5"
                />
              )}

              {geoResults.length > 0 && (
                <div className="mt-1.5 rounded-xl border border-white/10 bg-slate-900 shadow-2xl divide-y divide-white/5 max-h-48 overflow-y-auto z-50">
                  {geoResults.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectGeocode(item)}
                      className="flex w-full items-start gap-2.5 p-3 text-left hover:bg-white/5 transition-colors"
                    >
                      <MapPin
                        size={14}
                        className="mt-0.5 shrink-0 text-blue-400"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-white truncate">
                          {item.name}
                        </p>
                        <p className="text-[11px] text-slate-500 truncate">
                          {item.address}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Coordinate Inputs */}
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">
                  Latitude
                </label>
                <input
                  type="number"
                  step="any"
                  value={latInput}
                  onChange={(e) => {
                    setLatInput(e.target.value);
                    setOriginSource("manual");
                    setRouteResult(null);
                  }}
                  placeholder="-6.1200"
                  className="w-full rounded-xl border border-white/10 bg-slate-900 px-3 py-2 text-xs font-mono text-white outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">
                  Longitude
                </label>
                <input
                  type="number"
                  step="any"
                  value={lngInput}
                  onChange={(e) => {
                    setLngInput(e.target.value);
                    setOriginSource("manual");
                    setRouteResult(null);
                  }}
                  placeholder="106.1500"
                  className="w-full rounded-xl border border-white/10 bg-slate-900 px-3 py-2 text-xs font-mono text-white outline-none focus:border-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Action CTA */}
          <button
            type="button"
            onClick={handleCalculateRoute}
            disabled={loading || !activeDestination}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-500 px-5 py-3.5 text-sm font-semibold text-white btn-3d disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Menjalankan Algoritma A*…
              </>
            ) : (
              <>
                <Sparkles size={16} />
                Hitung Rute Terpendek (A*)
              </>
            )}
          </button>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-red-500/25 bg-red-500/10 p-3.5 text-xs text-red-300"
            >
              <AlertCircle size={15} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Right Map Panel */}
        <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-slate-900 shadow-2xl">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-slate-900/90 px-4 py-3">
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <MousePointer2 size={14} className="text-blue-400" />
              <span>Klik peta untuk menaruh pin titik asal (A)</span>
            </div>
            {routeResult && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-medium text-emerald-300">
                <CheckCircle2 size={12} />
                {routeResult.engine === "astar"
                  ? "Rute A* Optimal"
                  : "Rute Pembanding Eksternal"}
              </span>
            )}
          </div>

          <div className="relative h-[480px] lg:h-[540px]">
            <RouteMap
              origin={origin}
              destination={
                activeDestination
                  ? [activeDestination.latitude, activeDestination.longitude]
                  : undefined
              }
              destinationName={activeDestination?.name}
              geometryCoordinates={routeResult?.geometry.coordinates}
              onSelectLocation={handleMapClick}
            />

            {/* Animated A* Calculating Overlay */}
            <AnimatePresence>
              {loading && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 z-[500] flex items-center justify-center bg-slate-950/65 backdrop-blur-sm"
                >
                  <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="rounded-2xl border border-blue-500/30 bg-slate-900/95 p-6 text-center shadow-2xl"
                  >
                    <div className="relative mx-auto mb-3 flex h-14 w-14 items-center justify-center">
                      <span className="absolute inset-0 rounded-full border-2 border-blue-500/40 animate-ping" />
                      <Network className="text-cyan-400 animate-pulse" size={26} />
                    </div>
                    <p className="text-sm font-semibold text-white">
                      Mengeksplorasi Graf Jalan Banten…
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Menghitung f(n) = g(n) + h(n) dengan Min-Heap A*
                    </p>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Animated Result Metrics Panel */}
      <AnimatePresence>
        {routeResult && (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.35 }}
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
          >
            <div className="card-3d glass-panel rounded-2xl p-5">
              <div className="flex items-center gap-2 text-xs text-blue-400 font-medium">
                <Route size={15} />
                Total Jarak Tempuh
              </div>
              <p className="mt-2 text-3xl font-bold text-white">
                {(routeResult.distance_m / 1000).toFixed(2)}{" "}
                <span className="text-sm font-normal text-slate-400">km</span>
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {routeResult.distance_m.toLocaleString("id-ID")} meter
              </p>
            </div>

            <div className="card-3d glass-panel rounded-2xl p-5">
              <div className="flex items-center gap-2 text-xs text-emerald-400 font-medium">
                <Timer size={15} />
                Estimasi Waktu
              </div>
              <p className="mt-2 text-3xl font-bold text-white">
                {formatDuration(routeResult.duration_s)}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Berdasarkan kecepatan kelas jalan
              </p>
            </div>

            <div className="card-3d glass-panel rounded-2xl p-5">
              <div className="flex items-center gap-2 text-xs text-cyan-400 font-medium">
                <Network size={15} />
                Node Dieksplorasi A*
              </div>
              <p className="mt-2 text-3xl font-bold text-white">
                {routeResult.nodes_explored.toLocaleString("id-ID")}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Engine:{" "}
                <span className="text-slate-300 font-medium">
                  {routeResult.engine === "astar"
                    ? "Custom A* Graph"
                    : routeResult.engine === "ors"
                    ? "OpenRouteService Fallback"
                    : "OSRM Fallback"}
                </span>
              </p>
            </div>

            <div className="card-3d glass-panel rounded-2xl p-5">
              <div className="flex items-center gap-2 text-xs text-amber-400 font-medium">
                <Cpu size={15} />
                Waktu Komputasi
              </div>
              <p className="mt-2 text-3xl font-bold text-white">
                {routeResult.compute_ms}{" "}
                <span className="text-sm font-normal text-slate-400">ms</span>
              </p>
              {routeResult.comparison ? (
                <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                  <GitCompare size={12} className="text-purple-400" />
                  Selisih vs {routeResult.comparison.provider}:{" "}
                  <strong className="text-white">
                    {routeResult.comparison.diff_percent}%
                  </strong>
                </p>
              ) : (
                <p className="mt-1 text-xs text-slate-500">
                  Snap awal: {routeResult.origin.snap_distance_m ?? 0} m
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
