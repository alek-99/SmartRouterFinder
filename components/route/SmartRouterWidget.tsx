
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
  ArrowUpRight,
  ExternalLink,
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
    <div className="sr-map-loading">
      <Loader2 className="sr-spin" size={30} />
      <span>Memuat peta interaktif...</span>
    </div>
  ),
});

function formatDuration(seconds: number): string {
  const mins = Math.max(1, Math.round(seconds / 60));
  const hours = Math.floor(mins / 60);
  const rem = mins % 60;

  if (hours === 0) return `${rem} menit`;
  if (rem === 0) return `${hours} jam`;

  return `${hours} jam ${rem} menit`;
}

function isInsideBanten(lat: number, lng: number): boolean {
  const [minLng, minLat, maxLng, maxLat] = publicEnv.bantenBbox;

  return (
    lat >= minLat &&
    lat <= maxLat &&
    lng >= minLng &&
    lng <= maxLng
  );
}

/**
 * Membuat URL Google Maps Directions.
 * Tidak membutuhkan Google Maps API Key.
 */
function getGoogleMapsUrl(
  origin: [number, number],
  destination: [number, number],
): string {
  const [originLat, originLng] = origin;
  const [destinationLat, destinationLng] = destination;

  const params = new URLSearchParams({
    api: "1",
    origin: `${originLat},${originLng}`,
    destination: `${destinationLat},${destinationLng}`,
    travelmode: "driving",
  });

  return `https://www.google.com/maps/dir/?${params.toString()}`;
}

interface SmartRouterWidgetProps {
  destinations: Destination[];
  fixedDestinationId?: string;
}

export default function SmartRouterWidget({
  destinations,
  fixedDestinationId,
}: SmartRouterWidgetProps) {
  const [selectedDestId, setSelectedDestId] = useState(
    fixedDestinationId || destinations[0]?.id || "",
  );

  const activeDestination = destinations.find(
    (destination) => destination.id === selectedDestId,
  );

  const [origin, setOrigin] = useState<[number, number]>();

  const [originSource, setOriginSource] =
    useState<OriginSource>("manual");

  const [latInput, setLatInput] = useState("");
  const [lngInput, setLngInput] = useState("");

  const [query, setQuery] = useState("");

  const [geoResults, setGeoResults] = useState<GeocodeResult[]>([]);
  const [geoLoading, setGeoLoading] = useState(false);

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );

  const [routeResult, setRouteResult] =
    useState<RouteCalculationResponse | null>(null);

  const [loading, setLoading] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [error, setError] = useState("");

  // ==========================================
  // GOOGLE MAPS NAVIGATION
  // ==========================================

  const googleMapsUrl =
    origin && activeDestination && routeResult
      ? getGoogleMapsUrl(origin, [
          activeDestination.latitude,
          activeDestination.longitude,
        ])
      : null;

  // ==========================================
  // GEOCODING
  // ==========================================

  const runGeocode = useCallback(async (q: string) => {
    const clean = q.trim();

    if (clean.length < 3) {
      setGeoResults([]);
      return;
    }

    setGeoLoading(true);

    try {
      const res = await fetch(
        `/api/geocode?q=${encodeURIComponent(clean)}`,
        {
          cache: "no-store",
        },
      );

      const { data } = await parseJsonSafe<
        GeocodeResult[] | { message?: string }
      >(res);

      if (!res.ok) {
        const message =
          data && !Array.isArray(data) && data.message
            ? data.message
            : "Gagal mencari alamat.";

        setError(message);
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

  function handleQueryChange(value: string) {
    setQuery(value);
    setError("");

    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    if (value.trim().length >= 3) {
      debounceRef.current = setTimeout(() => {
        runGeocode(value);
      }, 550);
    } else {
      setGeoResults([]);
    }
  }

  // ==========================================
  // SELECT GEOCODE
  // ==========================================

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

  // ==========================================
  // MAP CLICK
  // ==========================================

  function handleMapClick(pos: [number, number]) {
    setOrigin(pos);

    setLatInput(pos[0].toFixed(6));
    setLngInput(pos[1].toFixed(6));

    setOriginSource("pin");
    setRouteResult(null);
    setError("");
  }

  // ==========================================
  // GPS
  // ==========================================

  function handleUseGPS() {
    setError("");

    if (!navigator.geolocation) {
      setError("Browser tidak mendukung GPS / Geolocation.");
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
            "Lokasi GPS berada di luar wilayah Provinsi Banten. Pilih titik di peta atau cari alamat di Banten.",
          );
        }
      },
      (err) => {
        setGpsLoading(false);

        const messages: Record<number, string> = {
          1: "Izin lokasi ditolak. Silakan cari alamat atau klik peta.",
          2: "Informasi lokasi tidak tersedia.",
          3: "GPS timeout. Silakan coba kembali.",
        };

        setError(
          messages[err.code] || "Gagal mengambil lokasi GPS.",
        );
      },
      {
        enableHighAccuracy: true,
        timeout: 12000,
        maximumAge: 30000,
      },
    );
  }

  // ==========================================
  // CALCULATE ROUTE
  // ==========================================

  async function handleCalculateRoute() {
    setError("");
    setRouteResult(null);

    if (!activeDestination) {
      setError("Pilih destinasi wisata terlebih dahulu.");
      return;
    }

    const lat = Number(latInput);
    const lng = Number(lngInput);

    if (
      !latInput.trim() ||
      !lngInput.trim() ||
      !Number.isFinite(lat) ||
      !Number.isFinite(lng)
    ) {
      setError(
        "Tentukan lokasi awal melalui GPS, pencarian alamat, atau peta.",
      );
      return;
    }

    if (!isInsideBanten(lat, lng)) {
      setError(
        "Titik awal berada di luar wilayah Banten. Pilih lokasi di Serang, Pandeglang, Rangkasbitung, Cilegon, atau Tangerang.",
      );
      return;
    }

    setOrigin([lat, lng]);
    setLoading(true);

    try {
      const res = await fetch("/api/route", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          origin: {
            latitude: lat,
            longitude: lng,
          },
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
            (rawText
              ? `Server error (${res.status})`
              : "Gagal menghitung rute."),
        );
        return;
      }

      if (!data?.geometry?.coordinates) {
        setError("Respons rute dari server tidak lengkap.");
        return;
      }

      setRouteResult(data);
    } catch {
      setError(
        "Terjadi kesalahan jaringan saat menghitung rute.",
      );
    } finally {
      setLoading(false);
    }
  }

  // ==========================================
  // RESET
  // ==========================================

  function handleReset() {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    setOrigin(undefined);
    setLatInput("");
    setLngInput("");
    setQuery("");
    setGeoResults([]);
    setRouteResult(null);
    setError("");
    setOriginSource("manual");
  }

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <section className="smart-router">
      {/* EDITORIAL HEADER */}

      <div className="sr-heading mb-4 mb-lg-5">
        <div className="sr-eyebrow">
          <span className="sr-eyebrow-line" />
          EXPLORE BANTEN
        </div>

        <div className="row align-items-end g-3">
          <div className="col-lg-8">
            <h2 className="sr-title">
              Find your
              <br />
              <span>best route.</span>
            </h2>
          </div>

          <div className="col-lg-4">
            <p className="sr-description">
              Jelajahi keindahan Banten dengan rute perjalanan yang
              lebih efisien menggunakan algoritma pencarian A*.
            </p>
          </div>
        </div>
      </div>

      {/* MAIN LAYOUT */}

      <div className="row g-4 align-items-stretch">
        {/* CONTROL PANEL */}

        <div className="col-xl-4">
          <div className="sr-control-panel h-100">
            <div className="sr-panel-header">
              <div className="d-flex align-items-center gap-3">
                <div className="sr-icon-box">
                  <Compass size={21} />
                </div>

                <div>
                  <h3 className="sr-panel-title">
                    Smart Router
                  </h3>

                  <p className="sr-panel-subtitle">
                    A* Shortest Path Algorithm
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleReset}
                className="sr-reset-btn"
                title="Reset perjalanan"
                aria-label="Reset perjalanan"
              >
                <RotateCcw size={17} />
              </button>
            </div>

            <div className="sr-panel-divider" />

            {/* DESTINATION */}

            {!fixedDestinationId && (
              <div className="sr-field">
                <label className="sr-label">
                  DESTINASI TUJUAN
                </label>

                <select
                  value={selectedDestId}
                  onChange={(e) => {
                    setSelectedDestId(e.target.value);
                    setRouteResult(null);
                  }}
                  className="form-select sr-input"
                >
                  <option value="" disabled>
                    Pilih destinasi wisata
                  </option>

                  {destinations.map((destination) => (
                    <option
                      key={destination.id}
                      value={destination.id}
                    >
                      {destination.name}
                      {destination.city
                        ? ` — ${destination.city}`
                        : ""}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {fixedDestinationId && activeDestination && (
              <div className="sr-destination">
                <div className="sr-destination-label">
                  <MapPin size={15} />
                  DESTINASI TERPILIH
                </div>

                <h4>{activeDestination.name}</h4>

                <p>
                  {activeDestination.city ||
                    activeDestination.address}
                </p>
              </div>
            )}

            {/* ORIGIN */}

            <div className="sr-field">
              <div className="d-flex align-items-center justify-content-between gap-2 mb-2">
                <label className="sr-label mb-0">
                  TITIK AWAL PERJALANAN
                </label>

                <button
                  type="button"
                  onClick={handleUseGPS}
                  disabled={gpsLoading}
                  className="sr-gps-btn"
                >
                  {gpsLoading ? (
                    <Loader2
                      size={14}
                      className="sr-spin"
                    />
                  ) : (
                    <LocateFixed size={14} />
                  )}

                  {gpsLoading ? "Mencari..." : "Lokasi saya"}
                </button>
              </div>

              {/* ADDRESS SEARCH */}

              <div className="sr-search-wrapper">
                <Search
                  size={17}
                  className="sr-search-icon"
                />

                <input
                  type="text"
                  value={query}
                  onChange={(e) =>
                    handleQueryChange(e.target.value)
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      runGeocode(query);
                    }
                  }}
                  placeholder="Cari kota atau kecamatan..."
                  className="form-control sr-input sr-search-input"
                />

                {geoLoading && (
                  <Loader2
                    size={16}
                    className="sr-search-loader sr-spin"
                  />
                )}

                <AnimatePresence>
                  {geoResults.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 8 }}
                      className="sr-search-results"
                    >
                      {geoResults.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() =>
                            handleSelectGeocode(item)
                          }
                          className="sr-search-result"
                        >
                          <MapPin size={17} />

                          <span>
                            <strong>{item.name}</strong>
                            <small>{item.address}</small>
                          </span>
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* COORDINATES */}

            <div className="sr-field">
              <label className="sr-label">
                KOORDINAT LOKASI
              </label>

              <div className="row g-2">
                <div className="col-6">
                  <label className="sr-coordinate-label">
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
                    className="form-control sr-input sr-coordinate"
                  />
                </div>

                <div className="col-6">
                  <label className="sr-coordinate-label">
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
                    className="form-control sr-input sr-coordinate"
                  />
                </div>
              </div>
            </div>

            {/* MAP HINT */}

            <div className="sr-map-hint">
              <MousePointer2 size={16} />

              <span>
                Atau klik langsung pada peta untuk menentukan
                titik awal.
              </span>
            </div>

            {/* CALCULATE BUTTON */}

            <button
              type="button"
              onClick={handleCalculateRoute}
              disabled={loading || !activeDestination}
              className="sr-submit-btn"
            >
              {loading ? (
                <>
                  <Loader2
                    size={18}
                    className="sr-spin"
                  />
                  Menghitung rute...
                </>
              ) : (
                <>
                  <Sparkles size={18} />
                  Hitung Rute Terpendek
                  <ArrowUpRight size={18} />
                </>
              )}
            </button>

            {/* ERROR */}

            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="sr-error"
                  role="alert"
                >
                  <AlertCircle size={17} />
                  <span>{error}</span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* MAP */}

        <div className="col-xl-8">
          <div className="sr-map-card h-100">
            <div className="sr-map-header">
              <div>
                <span className="sr-map-overline">
                  INTERACTIVE MAP
                </span>

                <h3>Explore your journey</h3>
              </div>

              {routeResult && (
                <span className="sr-route-status">
                  <CheckCircle2 size={15} />

                  {routeResult.engine === "astar"
                    ? "A* Optimal"
                    : "External Route"}
                </span>
              )}
            </div>

            <div className="sr-map-container">
              <RouteMap
                origin={origin}
                destination={
                  activeDestination
                    ? [
                        activeDestination.latitude,
                        activeDestination.longitude,
                      ]
                    : undefined
                }
                destinationName={activeDestination?.name}
                geometryCoordinates={
                  routeResult?.geometry.coordinates
                }
                onSelectLocation={handleMapClick}
              />

              <AnimatePresence>
                {loading && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="sr-map-overlay"
                  >
                    <div className="sr-loading-card">
                      <div className="sr-loading-icon">
                        <Network size={27} />
                      </div>

                      <h4>
                        Menganalisis jaringan jalan
                      </h4>

                      <p>
                        Algoritma A* sedang mencari jalur
                        perjalanan paling optimal.
                      </p>

                      <div className="sr-loading-progress">
                        <span />
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="sr-map-footer">
              <div className="sr-map-legend">
                <span className="sr-legend-dot sr-dot-origin" />
                Titik awal (A)

                <span className="sr-legend-dot sr-dot-destination" />
                Destinasi (B)
              </div>

              <span className="sr-map-footer-note">
                BANTEN, INDONESIA
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ROUTE RESULTS */}

      <AnimatePresence>
        {routeResult && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 15 }}
            transition={{ duration: 0.35 }}
            className="sr-results"
          >
            {/* RESULTS HEADER */}

            <div className="sr-results-heading">
              <div>
                <span className="sr-eyebrow">
                  <span className="sr-eyebrow-line" />
                  ROUTE ANALYSIS
                </span>

                <h3>Journey overview.</h3>
              </div>

              <div className="sr-results-actions">
                <span className="sr-result-badge">
                  <CheckCircle2 size={15} />
                  Rute berhasil ditemukan
                </span>

                {/* GOOGLE MAPS BUTTON */}

                {googleMapsUrl && (
                  <a
                    href={googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="sr-google-maps-btn"
                    aria-label="Buka navigasi Google Maps"
                  >
                    <MapPin size={17} />

                    Arahkan ke Google Maps

                    <ExternalLink size={15} />
                  </a>
                )}
              </div>
            </div>

            {/* METRICS */}

            <div className="row g-3">
              <div className="col-12 col-sm-6 col-xl-3">
                <div className="sr-metric-card">
                  <div className="sr-metric-top">
                    <span>01 / DISTANCE</span>
                    <Route size={19} />
                  </div>

                  <p className="sr-metric-value">
                    {(routeResult.distance_m / 1000).toFixed(2)}
                    <small> km</small>
                  </p>

                  <p className="sr-metric-caption">
                    {routeResult.distance_m.toLocaleString(
                      "id-ID",
                    )}{" "}
                    meter perjalanan
                  </p>
                </div>
              </div>

              <div className="col-12 col-sm-6 col-xl-3">
                <div className="sr-metric-card">
                  <div className="sr-metric-top">
                    <span>02 / DURATION</span>
                    <Timer size={19} />
                  </div>

                  <p className="sr-metric-value sr-metric-text">
                    {formatDuration(routeResult.duration_s)}
                  </p>

                  <p className="sr-metric-caption">
                    Estimasi waktu perjalanan
                  </p>
                </div>
              </div>

              <div className="col-12 col-sm-6 col-xl-3">
                <div className="sr-metric-card">
                  <div className="sr-metric-top">
                    <span>03 / NODES</span>
                    <Network size={19} />
                  </div>

                  <p className="sr-metric-value">
                    {routeResult.nodes_explored.toLocaleString(
                      "id-ID",
                    )}
                  </p>

                  <p className="sr-metric-caption">
                    Node dieksplorasi algoritma A*
                  </p>
                </div>
              </div>

              <div className="col-12 col-sm-6 col-xl-3">
                <div className="sr-metric-card">
                  <div className="sr-metric-top">
                    <span>04 / COMPUTATION</span>
                    <Cpu size={19} />
                  </div>

                  <p className="sr-metric-value">
                    {routeResult.compute_ms}
                    <small> ms</small>
                  </p>

                  <p className="sr-metric-caption">
                    {routeResult.comparison ? (
                      <>
                        <GitCompare
                          size={13}
                          className="me-1"
                        />

                        Selisih vs{" "}
                        {routeResult.comparison.provider}:{" "}

                        <strong>
                          {routeResult.comparison.diff_percent}%
                        </strong>
                      </>
                    ) : (
                      <>
                        Engine:{" "}
                        {routeResult.engine === "astar"
                          ? "Custom A* Graph"
                          : routeResult.engine === "ors"
                            ? "OpenRouteService"
                            : "OSRM"}
                      </>
                    )}
                  </p>
                </div>
              </div>
            </div>

            {/* ALGORITHM NOTE */}

            <div className="sr-algorithm-note">
              <div className="sr-algorithm-icon">
                <Cpu size={20} />
              </div>

              <div>
                <strong>
                  Powered by A* Shortest Path
                </strong>

                <p>
                  Pencarian rute menggunakan fungsi evaluasi
                  f(n) = g(n) + h(n) untuk menentukan jalur
                  dengan estimasi biaya paling optimal.
                </p>
              </div>
            </div>

            {/* GOOGLE MAPS INFO */}

            <div className="sr-navigation-info">
              <div className="sr-navigation-info-icon">
                <MapPin size={19} />
              </div>

              <div>
                <strong>Siap memulai perjalanan?</strong>

                <p>
                  Klik tombol Arahkan ke Google Maps untuk
                  membuka petunjuk perjalanan dari lokasi awal
                  menuju {activeDestination?.name}.
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* STYLES */}

      <style jsx global>{`
        .smart-router {
          --sr-bg: #f7f9fb;
          --sr-white: #fff;
          --sr-ink: #17232e;
          --sr-muted: #82909c;
          --sr-border: #e3e9ee;
          --sr-blue: #2678bd;
          --sr-blue-light: #edf5fc;

          width: 100%;
          color: var(--sr-ink);
          font-family: Arial, Helvetica, sans-serif;
        }

        .smart-router,
        .smart-router * {
          box-sizing: border-box;
        }

        /* HEADER */

        .smart-router .sr-heading {
          padding: 12px 0 25px;
        }

        .smart-router .sr-eyebrow {
          display: flex;
          align-items: center;
          gap: 9px;
          color: #7d8994;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 3px;
          margin-bottom: 22px;
        }

        .smart-router .sr-eyebrow-line {
          width: 25px;
          height: 1px;
          background: var(--sr-blue);
        }

        .smart-router .sr-title {
          color: var(--sr-ink);
          font-size: clamp(48px, 7vw, 88px);
          font-weight: 400;
          letter-spacing: -0.085em;
          line-height: 0.99;
          margin: 0;
        }

        .smart-router .sr-title span {
          color: #a5adb6;
        }

        .smart-router .sr-description {
          max-width: 350px;
          color: #78838e;
          font-size: 13px;
          line-height: 1.9;
          margin: 0 0 5px auto;
        }

        /* CONTROL PANEL */

        .smart-router .sr-control-panel {
          height: 100%;
          padding: 25px;
          background: #fff;
          border: 1px solid var(--sr-border);
          border-radius: 4px;
        }

        .smart-router .sr-panel-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }

        .smart-router .sr-icon-box {
          width: 42px;
          height: 42px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          border-radius: 3px;
          color: var(--sr-blue);
          background: var(--sr-blue-light);
        }

        .smart-router .sr-panel-title {
          color: var(--sr-ink);
          font-size: 16px;
          font-weight: 700;
          margin: 0;
        }

        .smart-router .sr-panel-subtitle {
          color: #929da7;
          font-size: 11px;
          margin: 4px 0 0;
        }

        .smart-router .sr-reset-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 36px;
          height: 36px;
          color: #7e8b97;
          background: #f7f9fb;
          border: 1px solid var(--sr-border);
          border-radius: 3px;
          transition: 0.2s ease;
          cursor: pointer;
        }

        .smart-router .sr-reset-btn:hover {
          color: var(--sr-blue);
          background: var(--sr-blue-light);
          border-color: #cce3fa;
        }

        .smart-router .sr-panel-divider {
          height: 1px;
          background: var(--sr-border);
          margin: 23px 0;
        }

        /* DESTINATION */

        .smart-router .sr-destination {
          background: #f5f9fd;
          border-left: 3px solid var(--sr-blue);
          padding: 16px;
          margin-bottom: 23px;
        }

        .smart-router .sr-destination-label {
          display: flex;
          align-items: center;
          gap: 7px;
          color: var(--sr-blue);
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 1px;
        }

        .smart-router .sr-destination h4 {
          color: var(--sr-ink);
          font-size: 15px;
          font-weight: 700;
          margin: 10px 0 4px;
        }

        .smart-router .sr-destination p {
          color: #89949e;
          font-size: 12px;
          margin: 0;
        }

        /* FORM */

        .smart-router .sr-field {
          margin-bottom: 22px;
        }

        .smart-router .sr-label {
          display: block;
          color: #75818d;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 1.3px;
          margin-bottom: 10px;
        }

        .smart-router .sr-input {
          min-height: 45px;
          color: #263746;
          background-color: #f8fafc;
          border: 1px solid #e3e9ee;
          border-radius: 3px;
          box-shadow: none;
          font-size: 12px;
          transition: 0.2s ease;
        }

        .smart-router .sr-input:focus {
          color: var(--sr-ink);
          background: #fff;
          border-color: #82b9e8;
          box-shadow: 0 0 0 3px rgba(39, 121, 200, 0.08);
        }

        .smart-router .sr-input::placeholder {
          color: #a9b2bb;
        }

        .smart-router .sr-input option {
          color: #263746;
          background: #fff;
        }

        .smart-router .sr-gps-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          padding: 7px 10px;
          color: var(--sr-blue);
          background: #eff7ff;
          border: 1px solid #d9eafa;
          border-radius: 3px;
          font-size: 11px;
          font-weight: 600;
          white-space: nowrap;
          transition: 0.2s ease;
          cursor: pointer;
        }

        .smart-router .sr-gps-btn:hover {
          color: #155b9b;
          background: #e1f0ff;
        }

        .smart-router .sr-gps-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        /* SEARCH */

        .smart-router .sr-search-wrapper {
          position: relative;
        }

        .smart-router .sr-search-icon {
          position: absolute;
          left: 14px;
          top: 50%;
          transform: translateY(-50%);
          color: #98a5b1;
          z-index: 2;
          pointer-events: none;
        }

        .smart-router .sr-search-input {
          padding-left: 43px;
          padding-right: 42px;
        }

        .smart-router .sr-search-loader {
          position: absolute;
          right: 14px;
          top: 15px;
          color: var(--sr-blue);
        }

        .smart-router .sr-search-results {
          position: absolute;
          z-index: 1000;
          top: calc(100% + 5px);
          left: 0;
          right: 0;
          max-height: 240px;
          overflow-y: auto;
          background: #fff;
          border: 1px solid var(--sr-border);
          border-radius: 3px;
          box-shadow: 0 10px 25px rgba(20, 40, 60, 0.1);
        }

        .smart-router .sr-search-result {
          display: flex;
          align-items: flex-start;
          gap: 11px;
          width: 100%;
          padding: 13px;
          text-align: left;
          color: var(--sr-blue);
          background: #fff;
          border: 0;
          border-bottom: 1px solid #edf1f4;
          transition: background 0.2s;
          cursor: pointer;
        }

        .smart-router .sr-search-result:hover {
          background: #f5f9fd;
        }

        .smart-router .sr-search-result span {
          display: flex;
          flex-direction: column;
          min-width: 0;
        }

        .smart-router .sr-search-result strong {
          color: #253746;
          font-size: 12px;
          font-weight: 600;
        }

        .smart-router .sr-search-result small {
          color: #9ba5ae;
          font-size: 10px;
          margin-top: 4px;
        }

        /* COORDINATES */

        .smart-router .sr-coordinate-label {
          display: block;
          color: #9aa4ad;
          font-size: 11px;
          margin-bottom: 7px;
        }

        .smart-router .sr-coordinate {
          font-family: monospace;
          font-size: 12px;
          font-variant-numeric: tabular-nums;
        }

        /* MAP HINT */

        .smart-router .sr-map-hint {
          display: flex;
          align-items: flex-start;
          gap: 9px;
          color: #82909d;
          background: #f7f9fb;
          border: 1px solid #e9eef2;
          border-radius: 3px;
          padding: 12px;
          font-size: 11px;
          line-height: 1.6;
          margin-bottom: 17px;
        }

        .smart-router .sr-map-hint svg {
          color: var(--sr-blue);
          flex-shrink: 0;
        }

        /* SUBMIT BUTTON */

        .smart-router .sr-submit-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          width: 100%;
          min-height: 49px;
          padding: 12px 15px;
          color: #fff;
          background: var(--sr-blue);
          border: 1px solid var(--sr-blue);
          border-radius: 3px;
          font-size: 12px;
          font-weight: 700;
          transition: 0.2s ease;
          cursor: pointer;
        }

        .smart-router .sr-submit-btn:hover {
          color: #fff;
          background: #155f9d;
          border-color: #155f9d;
        }

        .smart-router .sr-submit-btn:disabled {
          opacity: 0.55;
          cursor: not-allowed;
        }

        /* ERROR */

        .smart-router .sr-error {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          color: #bd4141;
          background: #fff4f3;
          border: 1px solid #f1d7d5;
          border-radius: 3px;
          padding: 12px;
          font-size: 11px;
          line-height: 1.6;
          margin-top: 15px;
        }

        .smart-router .sr-error svg {
          flex-shrink: 0;
        }

        /* MAP */

        .smart-router .sr-map-card {
          overflow: hidden;
          display: flex;
          flex-direction: column;
          min-height: 100%;
          background: #fff;
          border: 1px solid var(--sr-border);
          border-radius: 4px;
        }

        .smart-router .sr-map-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 15px;
          padding: 20px 23px;
          border-bottom: 1px solid var(--sr-border);
        }

        .smart-router .sr-map-overline {
          color: #98a4ae;
          font-size: 9px;
          font-weight: 700;
          letter-spacing: 2px;
        }

        .smart-router .sr-map-header h3 {
          color: var(--sr-ink);
          font-size: 17px;
          font-weight: 700;
          margin: 5px 0 0;
        }

        .smart-router .sr-route-status {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 7px 10px;
          color: #27865c;
          background: #edf9f2;
          border: 1px solid #d8f0e1;
          border-radius: 3px;
          font-size: 10px;
          font-weight: 600;
        }

        .smart-router .sr-map-container {
          position: relative;
          flex: 1;
          min-height: 460px;
          height: 540px;
          background: #edf2f5;
        }

        .smart-router .sr-map-container > div {
          width: 100%;
          height: 100%;
        }

        .smart-router .sr-map-loading {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 14px;
          width: 100%;
          height: 100%;
          min-height: 460px;
          color: #788897;
          background: #f2f6f9;
          font-size: 12px;
        }

        /* LOADING OVERLAY */

        .smart-router .sr-map-overlay {
          position: absolute;
          inset: 0;
          z-index: 500;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          background: rgba(255, 255, 255, 0.78);
          backdrop-filter: blur(6px);
        }

        .smart-router .sr-loading-card {
          width: 100%;
          max-width: 340px;
          padding: 28px 24px;
          text-align: center;
          background: #fff;
          border: 1px solid var(--sr-border);
          border-radius: 4px;
          box-shadow: 0 10px 30px rgba(20, 50, 80, 0.08);
        }

        .smart-router .sr-loading-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 52px;
          height: 52px;
          color: var(--sr-blue);
          background: var(--sr-blue-light);
          border-radius: 3px;
          margin: 0 auto 17px;
          animation: sr-pulse 1.5s infinite;
        }

        .smart-router .sr-loading-card h4 {
          color: var(--sr-ink);
          font-size: 15px;
          font-weight: 700;
        }

        .smart-router .sr-loading-card p {
          color: #8a96a1;
          font-size: 11px;
          line-height: 1.7;
          margin: 8px 0 18px;
        }

        .smart-router .sr-loading-progress {
          width: 100%;
          height: 3px;
          overflow: hidden;
          background: #edf1f5;
        }

        .smart-router .sr-loading-progress span {
          display: block;
          width: 40%;
          height: 100%;
          background: var(--sr-blue);
          animation: sr-progress 1.4s ease-in-out infinite;
        }

        /* MAP FOOTER */

        .smart-router .sr-map-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 10px;
          padding: 14px 22px;
          background: #fff;
          border-top: 1px solid var(--sr-border);
        }

        .smart-router .sr-map-legend {
          display: flex;
          align-items: center;
          gap: 7px;
          color: #87939e;
          font-size: 10px;
        }

        .smart-router .sr-legend-dot {
          width: 8px;
          height: 8px;
          display: inline-block;
          border-radius: 50%;
          margin-left: 8px;
        }

        .smart-router .sr-legend-dot:first-child {
          margin-left: 0;
        }

        .smart-router .sr-dot-origin {
          background: #2482d0;
        }

        .smart-router .sr-dot-destination {
          background: #ef775d;
        }

        .smart-router .sr-map-footer-note {
          color: #a6afb8;
          font-size: 9px;
          font-weight: 700;
          letter-spacing: 1.5px;
        }

        /* RESULTS */

        .smart-router .sr-results {
          margin-top: 50px;
        }

        .smart-router .sr-results-heading {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 20px;
          flex-wrap: wrap;
          margin-bottom: 24px;
        }

        .smart-router .sr-results-heading .sr-eyebrow {
          margin-bottom: 12px;
        }

        .smart-router .sr-results-heading h3 {
          color: var(--sr-ink);
          font-size: clamp(32px, 4vw, 48px);
          font-weight: 400;
          letter-spacing: -0.07em;
          margin: 0;
        }

        .smart-router .sr-results-actions {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          flex-wrap: wrap;
          gap: 12px;
        }

        .smart-router .sr-result-badge {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          color: #27865c;
          background: #edf9f2;
          border: 1px solid #d8f0e1;
          border-radius: 3px;
          padding: 8px 12px;
          font-size: 10px;
          font-weight: 600;
        }

        /* GOOGLE MAPS BUTTON */

        .smart-router .sr-google-maps-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          min-height: 42px;
          padding: 11px 17px;
          color: #fff;
          background: #2678bd;
          border: 1px solid #2678bd;
          border-radius: 3px;
          font-size: 11px;
          font-weight: 700;
          text-decoration: none;
          transition: all 0.2s ease;
        }

        .smart-router .sr-google-maps-btn:hover {
          color: #fff;
          background: #155f9d;
          border-color: #155f9d;
          transform: translateY(-2px);
        }

        .smart-router .sr-google-maps-btn:active {
          transform: translateY(0);
        }

        .smart-router .sr-google-maps-btn svg {
          flex-shrink: 0;
        }

        .smart-router .sr-google-maps-btn:focus-visible {
          outline: 3px solid rgba(38, 120, 189, 0.3);
          outline-offset: 3px;
        }

        /* METRIC CARDS */

        .smart-router .sr-metric-card {
          height: 100%;
          min-height: 150px;
          padding: 21px;
          background: #fff;
          border: 1px solid var(--sr-border);
          border-radius: 3px;
          transition: border-color 0.2s ease;
        }

        .smart-router .sr-metric-card:hover {
          border-color: #a9cde9;
        }

        .smart-router .sr-metric-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          color: #91a0ac;
        }

        .smart-router .sr-metric-top span {
          font-size: 9px;
          font-weight: 700;
          letter-spacing: 1.5px;
        }

        .smart-router .sr-metric-top svg {
          color: var(--sr-blue);
        }

        .smart-router .sr-metric-value {
          color: var(--sr-ink);
          font-size: clamp(32px, 3vw, 42px);
          font-weight: 500;
          letter-spacing: -2px;
          line-height: 1.2;
          margin: 22px 0 8px;
          font-variant-numeric: tabular-nums;
        }

        .smart-router .sr-metric-value small {
          color: #9aa6b0;
          font-size: 15px;
          font-weight: 400;
          letter-spacing: 0;
        }

        .smart-router .sr-metric-text {
          font-size: 24px;
          letter-spacing: -1px;
          margin-top: 29px;
        }

        .smart-router .sr-metric-caption {
          display: flex;
          align-items: center;
          color: #96a1aa;
          font-size: 10px;
          line-height: 1.6;
          margin: 0;
        }

        .smart-router .sr-metric-caption strong {
          color: var(--sr-ink);
        }

        /* ALGORITHM NOTE */

        .smart-router .sr-algorithm-note {
          display: flex;
          align-items: flex-start;
          gap: 14px;
          padding: 19px;
          margin-top: 17px;
          background: #edf6ff;
          border: 1px solid #deedfa;
          border-left: 3px solid var(--sr-blue);
          border-radius: 3px;
        }

        .smart-router .sr-algorithm-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          flex-shrink: 0;
          color: var(--sr-blue);
          background: #fff;
          border-radius: 3px;
        }

        .smart-router .sr-algorithm-note strong {
          display: block;
          color: #244b6b;
          font-size: 12px;
          margin-bottom: 5px;
        }

        .smart-router .sr-algorithm-note p {
          color: #7e94a7;
          font-size: 11px;
          line-height: 1.7;
          margin: 0;
        }

        /* NAVIGATION INFO */

        .smart-router .sr-navigation-info {
          display: flex;
          align-items: flex-start;
          gap: 13px;
          padding: 17px;
          margin-top: 15px;
          background: #f7f9fb;
          border: 1px solid var(--sr-border);
          border-radius: 3px;
        }

        .smart-router .sr-navigation-info-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 38px;
          height: 38px;
          flex-shrink: 0;
          color: var(--sr-blue);
          background: #eaf4fc;
          border-radius: 3px;
        }

        .smart-router .sr-navigation-info strong {
          display: block;
          color: var(--sr-ink);
          font-size: 12px;
          margin-bottom: 5px;
        }

        .smart-router .sr-navigation-info p {
          color: #82909d;
          font-size: 11px;
          line-height: 1.7;
          margin: 0;
        }

        /* ANIMATIONS */

        .smart-router .sr-spin {
          animation: sr-spin 1s linear infinite;
        }

        @keyframes sr-spin {
          to {
            transform: rotate(360deg);
          }
        }

        @keyframes sr-pulse {
          50% {
            transform: scale(1.05);
            opacity: 0.7;
          }
        }

        @keyframes sr-progress {
          0% {
            transform: translateX(-120%);
          }

          100% {
            transform: translateX(280%);
          }
        }

        /* RESPONSIVE */

        @media (max-width: 1199.98px) {
          .smart-router .sr-control-panel {
            padding: 22px;
          }

          .smart-router .sr-map-container {
            height: 480px;
          }
        }

        @media (max-width: 767.98px) {
          .smart-router .sr-heading {
            padding-top: 5px;
          }

          .smart-router .sr-title {
            font-size: clamp(48px, 12vw, 68px);
          }

          .smart-router .sr-description {
            max-width: 100%;
            margin: 12px 0 0;
            font-size: 13px;
          }

          .smart-router .sr-control-panel {
            padding: 19px;
          }

          .smart-router .sr-map-container {
            height: 420px;
            min-height: 360px;
          }

          .smart-router .sr-map-header {
            padding: 17px;
          }

          .smart-router .sr-map-footer {
            padding: 13px 15px;
          }

          .smart-router .sr-results {
            margin-top: 32px;
          }

          .smart-router .sr-results-heading {
            align-items: flex-start;
          }

          .smart-router .sr-results-heading h3 {
            font-size: 36px;
          }

          .smart-router .sr-results-actions {
            width: 100%;
            justify-content: flex-start;
          }

          .smart-router .sr-google-maps-btn {
            width: 100%;
          }
        }

        @media (max-width: 420px) {
          .smart-router .sr-title {
            font-size: 47px;
          }

          .smart-router .sr-map-container {
            height: 350px;
            min-height: 350px;
          }

          .smart-router .sr-map-footer-note {
            display: none;
          }

          .smart-router .sr-metric-card {
            min-height: 135px;
          }

          .smart-router .sr-results-actions {
            align-items: stretch;
            flex-direction: column;
          }

          .smart-router .sr-result-badge {
            justify-content: center;
          }
        }

        /* ACCESSIBILITY */

        @media (prefers-reduced-motion: reduce) {
          .smart-router *,
          .smart-router *::before,
          .smart-router *::after {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>
    </section>
  );
}
