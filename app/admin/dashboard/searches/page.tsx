
"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import {
  Search,
  Loader2,
  Filter,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  CalendarDays,
  MapPin,
  Activity,
  X,
} from "lucide-react";

import type { Destination, RouteSearchLog } from "@/types";
import { parseJsonSafe } from "@/lib/security/http";

export default function AdminSearchesPage() {
  const [logs, setLogs] = useState<RouteSearchLog[]>([]);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(true);

  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [destinationId, setDestinationId] = useState("");
  const [status, setStatus] = useState("");

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [showFilters, setShowFilters] = useState(false);

  // ==========================================
  // LOAD SEARCH LOGS
  // ==========================================

  const loadLogs = useCallback(async () => {
    setLoading(true);

    try {
      const params = new URLSearchParams();

      if (fromDate) params.set("from", fromDate);
      if (toDate) params.set("to", toDate);
      if (destinationId) params.set("destinationId", destinationId);
      if (status) params.set("status", status);

      const res = await fetch(`/api/admin/searches?${params.toString()}`, {
        cache: "no-store",
      });

      const { data } = await parseJsonSafe<{
        items?: RouteSearchLog[];
      }>(res);

      setLogs(data?.items ?? []);
    } catch (error) {
      console.error("Gagal memuat log pencarian:", error);
      setLogs([]);
    } finally {
      setLoading(false);
    }
  }, [fromDate, toDate, destinationId, status]);

  // ==========================================
  // LOAD DESTINATIONS
  // ==========================================

  useEffect(() => {
    let active = true;

    async function loadDestinations() {
      try {
        const res = await fetch("/api/admin/destinations", {
          cache: "no-store",
        });

        const { data } = await parseJsonSafe<{
          items?: Destination[];
        }>(res);

        if (active) {
          setDestinations(data?.items ?? []);
        }
      } catch (error) {
        console.error("Gagal memuat destinasi:", error);
      }
    }

    void loadDestinations();

    return () => {
      active = false;
    };
  }, []);

  // ==========================================
  // FETCH LOGS
  // ==========================================

  useEffect(() => {
    void loadLogs();
  }, [loadLogs]);

  // ==========================================
  // SEARCH
  // ==========================================

  const filteredLogs = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    if (!keyword) return logs;

    return logs.filter((row) => {
      const searchableValues = [
        row.destination_name,
        row.origin_source,
        row.status,
        row.origin_lat,
        row.origin_lng,
        row.distance_m,
        row.nodes_explored,
        row.compute_ms,
        row.created_at,
      ];

      const searchableText = searchableValues
        .map((value) => String(value ?? ""))
        .join(" ")
        .toLowerCase();

      return searchableText.includes(keyword);
    });
  }, [logs, search]);

  // ==========================================
  // PAGINATION
  // ==========================================

  const totalPages = Math.max(
    1,
    Math.ceil(filteredLogs.length / perPage)
  );

  const currentPage = Math.min(page, totalPages);

  const paginatedLogs = filteredLogs.slice(
    (currentPage - 1) * perPage,
    currentPage * perPage
  );

  const startItem =
    filteredLogs.length === 0
      ? 0
      : (currentPage - 1) * perPage + 1;

  const endItem = Math.min(
    currentPage * perPage,
    filteredLogs.length
  );

  // ==========================================
  // RESET FILTERS
  // ==========================================

  const resetFilters = () => {
    setFromDate("");
    setToDate("");
    setDestinationId("");
    setStatus("");
    setSearch("");
    setPage(1);
  };

  // ==========================================
  // STATUS BADGE
  // ==========================================

  const getStatusBadge = (value: string | null | undefined): string => {
    switch (value) {
      case "success":
        return "bg-success-subtle text-success";

      case "not_found":
        return "bg-warning-subtle text-warning-emphasis";

      case "error":
        return "bg-danger-subtle text-danger";

      default:
        return "bg-secondary-subtle text-secondary";
    }
  };

  // ==========================================
  // STATUS LABEL
  // ==========================================

  const getStatusLabel = (value: string | null | undefined): string => {
    switch (value) {
      case "success":
        return "Sukses";

      case "not_found":
        return "Tidak Ditemukan";

      case "error":
        return "Error";

      default:
        return value ?? "Tidak Diketahui";
    }
  };

  // ==========================================
  // FORMAT DATE
  // ==========================================

  const formatDate = (value: string | null | undefined) => {
    if (!value) return "-";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "-";

    return date.toLocaleDateString("id-ID");
  };

  const formatTime = (value: string | null | undefined) => {
    if (!value) return "-";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "-";

    return date.toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <div className="container-fluid px-0">

      {/* HEADER */}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
        <div>
          <div className="small text-secondary mb-2">
            <span>Dashboard</span>
            <span className="mx-2">/</span>
            <span className="text-primary">Log Pencarian</span>
          </div>

          <h4 className="fw-bold text-dark mb-1">
            Log Pencarian Rute
          </h4>

          <p className="text-secondary small mb-0">
            Riwayat perhitungan rute A*, jarak, node dieksplorasi,
            dan waktu komputasi.
          </p>
        </div>

        <div className="d-flex align-items-center gap-2">
          <button
            type="button"
            className="btn btn-primary btn-sm d-flex align-items-center gap-2"
            onClick={() => setShowFilters((prev) => !prev)}
          >
            <Filter size={15} />
            Filter Data
          </button>

          <button
            type="button"
            className="btn btn-outline-secondary btn-sm d-flex align-items-center gap-2"
            onClick={() => void loadLogs()}
            disabled={loading}
          >
            <RotateCcw size={14} />
            Refresh
          </button>
        </div>
      </div>

      {/* FILTER PANEL */}
      {showFilters && (
        <div className="card border-0 shadow-sm rounded-2 mb-3">
          <div className="card-header bg-white border-bottom py-3 d-flex justify-content-between align-items-center">
            <div className="fw-semibold small">
              <Filter size={15} className="me-2 text-primary" />
              Filter Pencarian
            </div>

            <button
              type="button"
              className="btn btn-sm btn-light"
              onClick={() => setShowFilters(false)}
              aria-label="Tutup filter"
            >
              <X size={15} />
            </button>
          </div>

          <div className="card-body">
            <div className="row g-3 align-items-end">

              <div className="col-12 col-sm-6 col-lg-3">
                <label className="form-label small fw-semibold">
                  Dari Tanggal
                </label>

                <input
                  type="date"
                  className="form-control form-control-sm"
                  value={fromDate}
                  onChange={(e) => {
                    setFromDate(e.target.value);
                    setPage(1);
                  }}
                />
              </div>

              <div className="col-12 col-sm-6 col-lg-3">
                <label className="form-label small fw-semibold">
                  Sampai Tanggal
                </label>

                <input
                  type="date"
                  className="form-control form-control-sm"
                  value={toDate}
                  min={fromDate || undefined}
                  onChange={(e) => {
                    setToDate(e.target.value);
                    setPage(1);
                  }}
                />
              </div>

              <div className="col-12 col-sm-6 col-lg-3">
                <label className="form-label small fw-semibold">
                  Wisata Tujuan
                </label>

                <select
                  className="form-select form-select-sm"
                  value={destinationId}
                  onChange={(e) => {
                    setDestinationId(e.target.value);
                    setPage(1);
                  }}
                >
                  <option value="">Semua Wisata</option>

                  {destinations.map((destination) => (
                    <option
                      key={destination.id}
                      value={destination.id}
                    >
                      {destination.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-12 col-sm-6 col-lg-3">
                <label className="form-label small fw-semibold">
                  Status
                </label>

                <select
                  className="form-select form-select-sm"
                  value={status}
                  onChange={(e) => {
                    setStatus(e.target.value);
                    setPage(1);
                  }}
                >
                  <option value="">Semua Status</option>
                  <option value="success">Sukses</option>
                  <option value="not_found">Tidak Ditemukan</option>
                  <option value="error">Error</option>
                </select>
              </div>

              <div className="col-12 d-flex justify-content-end">
                <button
                  type="button"
                  className="btn btn-outline-secondary btn-sm"
                  onClick={resetFilters}
                >
                  <RotateCcw size={13} className="me-1" />
                  Reset Filter
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* TABLE CARD */}
      <div className="card border-0 shadow-sm rounded-2 overflow-hidden">

        {/* TOOLBAR */}
        <div className="card-header bg-white border-bottom py-3">
          <div className="row align-items-center g-3">

            <div className="col-12 col-md-6">
              <div className="d-flex align-items-center gap-2">
                <label className="small text-secondary text-nowrap">
                  Tampilkan
                </label>

                <select
                  className="form-select form-select-sm"
                  style={{ width: "75px" }}
                  value={perPage}
                  onChange={(e) => {
                    setPerPage(Number(e.target.value));
                    setPage(1);
                  }}
                >
                  <option value={10}>10</option>
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                  <option value={100}>100</option>
                </select>

                <span className="small text-secondary">
                  data
                </span>
              </div>
            </div>

            <div className="col-12 col-md-6">
              <div className="d-flex justify-content-md-end align-items-center gap-2">
                <label className="small text-secondary text-nowrap">
                  Pencarian:
                </label>

                <div
                  className="input-group input-group-sm"
                  style={{ maxWidth: "260px" }}
                >
                  <input
                    type="search"
                    className="form-control"
                    placeholder="Cari data..."
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setPage(1);
                    }}
                  />

                  <span className="input-group-text bg-white">
                    <Search size={14} />
                  </span>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* TABLE */}
        <div className="table-responsive">
          <table className="table table-hover table-sm align-middle mb-0">

            <thead className="table-dark">
              <tr>
                <th className="px-3 py-3 text-nowrap">#</th>
                <th className="px-3 py-3 text-nowrap">Waktu</th>
                <th className="px-3 py-3 text-nowrap">Tujuan Wisata</th>
                <th className="px-3 py-3 text-nowrap">Asal (Koordinat)</th>
                <th className="px-3 py-3 text-nowrap">Sumber</th>
                <th className="px-3 py-3 text-nowrap">Jarak</th>
                <th className="px-3 py-3 text-nowrap">Node A*</th>
                <th className="px-3 py-3 text-nowrap">Komputasi</th>
                <th className="px-3 py-3 text-nowrap text-center">Status</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={9} className="text-center py-5">
                    <Loader2
                      size={22}
                      className="text-primary animate-spin mx-auto mb-2"
                    />
                    <div className="small text-secondary">
                      Memuat data pencarian...
                    </div>
                  </td>
                </tr>
              ) : paginatedLogs.length === 0 ? (
                <tr>
                  <td colSpan={9} className="text-center py-5">
                    <Search
                      size={30}
                      className="text-secondary mb-2"
                    />

                    <div className="fw-semibold text-dark small">
                      Data tidak ditemukan
                    </div>

                    <div className="text-secondary small mt-1">
                      Belum ada riwayat pencarian yang sesuai.
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedLogs.map((row, index) => (
                  <tr key={row.id}>

                    <td className="px-3 py-3 text-secondary">
                      {(currentPage - 1) * perPage + index + 1}
                    </td>

                    <td className="px-3 py-3 text-nowrap">
                      <div className="small fw-medium text-dark">
                        {formatDate(row.created_at)}
                      </div>

                      <div className="text-secondary small">
                        {formatTime(row.created_at)}
                      </div>
                    </td>

                    <td className="px-3 py-3">
                      <div className="d-flex align-items-center gap-2">
                        <MapPin
                          size={15}
                          className="text-primary flex-shrink-0"
                        />

                        <span className="fw-semibold text-dark text-nowrap">
                          {row.destination_name ?? "-"}
                        </span>
                      </div>
                    </td>

                    <td className="px-3 py-3 text-nowrap">
                      <span className="font-monospace small">
                        {row.origin_lat ?? "-"}, {row.origin_lng ?? "-"}
                      </span>
                    </td>

                    <td className="px-3 py-3">
                      <span className="badge bg-info-subtle text-info-emphasis">
                        {row.origin_source ?? "-"}
                      </span>
                    </td>

                    <td className="px-3 py-3 text-nowrap">
                      <span className="fw-semibold text-dark">
                        {row.distance_m != null
                          ? `${(row.distance_m / 1000).toFixed(2)} km`
                          : "-"}
                      </span>
                    </td>

                    <td className="px-3 py-3">
                      {row.nodes_explored?.toLocaleString("id-ID") ?? 0}
                    </td>

                    <td className="px-3 py-3 text-nowrap">
                      {row.compute_ms != null
                        ? `${row.compute_ms} ms`
                        : "-"}
                    </td>

                    <td className="px-3 py-3 text-center">
                      <span
                        className={`badge rounded-pill px-2 py-2 ${getStatusBadge(
                          row.status
                        )}`}
                      >
                        {getStatusLabel(row.status)}
                      </span>
                    </td>

                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION */}
        <div className="card-footer bg-white border-top py-3">
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-center gap-3">

            <div className="small text-secondary">
              Menampilkan{" "}
              <strong className="text-dark">{startItem}</strong>
              {" "}sampai{" "}
              <strong className="text-dark">{endItem}</strong>
              {" "}dari{" "}
              <strong className="text-dark">
                {filteredLogs.length}
              </strong>
              {" "}data
            </div>

            <nav aria-label="Navigasi halaman">
              <ul className="pagination pagination-sm mb-0">

                <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
                  <button
                    type="button"
                    className="page-link"
                    onClick={() => setPage(1)}
                    disabled={currentPage === 1}
                    aria-label="Halaman pertama"
                  >
                    <ChevronsLeft size={14} />
                  </button>
                </li>

                <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
                  <button
                    type="button"
                    className="page-link"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    aria-label="Halaman sebelumnya"
                  >
                    <ChevronLeft size={14} />
                  </button>
                </li>

                {Array.from(
                  { length: totalPages },
                  (_, i) => i + 1
                )
                  .filter(
                    (p) =>
                      p === 1 ||
                      p === totalPages ||
                      Math.abs(p - currentPage) <= 1
                  )
                  .map((p, i, arr) => (
                    <span key={p} className="contents">
                      {i > 0 && p - arr[i - 1] > 1 && (
                        <li className="page-item disabled">
                          <span className="page-link">...</span>
                        </li>
                      )}

                      <li
                        className={`page-item ${
                          currentPage === p ? "active" : ""
                        }`}
                      >
                        <button
                          type="button"
                          className="page-link"
                          onClick={() => setPage(p)}
                        >
                          {p}
                        </button>
                      </li>
                    </span>
                  ))}

                <li className={`page-item ${currentPage === totalPages ? "disabled" : ""}`}>
                  <button
                    type="button"
                    className="page-link"
                    onClick={() =>
                      setPage((p) => Math.min(totalPages, p + 1))
                    }
                    disabled={currentPage === totalPages}
                    aria-label="Halaman berikutnya"
                  >
                    <ChevronRight size={14} />
                  </button>
                </li>

                <li className={`page-item ${currentPage === totalPages ? "disabled" : ""}`}>
                  <button
                    type="button"
                    className="page-link"
                    onClick={() => setPage(totalPages)}
                    disabled={currentPage === totalPages}
                    aria-label="Halaman terakhir"
                  >
                    <ChevronsRight size={14} />
                  </button>
                </li>

              </ul>
            </nav>

          </div>
        </div>
      </div>

      {/* BOTTOM INFORMATION */}
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-3">

        <div className="small text-secondary">
          <Activity size={13} className="me-1" />
          Sistem pencatatan algoritma A*
        </div>

        <div className="small text-secondary">
          <CalendarDays size={13} className="me-1" />
          Log Pencarian Rute
        </div>

      </div>

    </div>
  );
}
