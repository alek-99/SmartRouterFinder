
"use client";

import { useEffect, useState, useCallback, useMemo } from "react";

import {
  Star,
  Eye,
  EyeOff,
  Trash2,
  Loader2,
  Search,
  MessageSquare,
  Filter,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  UserRound,
  MapPin,
  CalendarDays,
  MessageCircle,
} from "lucide-react";

import type { ReactNode } from "react";
import type { Rating } from "@/types";
import { parseJsonSafe } from "@/lib/security/http";

// ======================================================
// STATISTIC CARD
// ======================================================

type StatCardProps = {
  title: string;
  value: string | number;
  description: string;
  icon: ReactNode;
  color: string;
  background: string;
};

function StatCard({
  title,
  value,
  description,
  icon,
  color,
  background,
}: StatCardProps) {
  return (
    <div className="col-12 col-sm-6 col-xl-3">
      <div
        className="card border-0 shadow-sm h-100"
        style={{
          borderRadius: 5,
          border: "1px solid #e5e7eb",
          background: "#fff",
        }}
      >
        <div className="card-body p-3">

          <div className="d-flex align-items-center gap-3">

            {/* ICON */}
            <div
              className="d-flex align-items-center justify-content-center flex-shrink-0 shadow-sm"
              style={{
                width: 46,
                height: 46,
                borderRadius: 3,
                background,
                color: "#fff",
              }}
            >
              {icon}
            </div>

            {/* INFORMATION */}
            <div className="flex-grow-1 overflow-hidden">

              <div
                className="text-secondary mb-1"
                style={{
                  fontSize: 10,
                  fontWeight: 500,
                }}
              >
                {title}
              </div>

              <div
                className="fw-bold text-dark"
                style={{
                  fontSize: 19,
                  lineHeight: 1.2,
                }}
              >
                {value}
              </div>

            </div>
          </div>

          {/* FOOTER */}
          <div
            className="d-flex align-items-center gap-1 mt-3 pt-2 border-top"
            style={{
              fontSize: 10,
              color: "#8b929b",
            }}
          >
            <span style={{ color }}>●</span>
            <span>{description}</span>
          </div>

        </div>
      </div>
    </div>
  );
}

// ======================================================
// MAIN PAGE
// ======================================================

export default function AdminRatingsPage() {
  const [items, setItems] = useState<Rating[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const [currentPage, setCurrentPage] = useState(1);

  const perPage = 8;

  // ======================================================
  // LOAD RATINGS
  // ======================================================

  const loadRatings = useCallback(async () => {
    setLoading(true);

    try {
      const res = await fetch("/api/admin/ratings", {
        cache: "no-store",
      });

      const { data } = await parseJsonSafe<{
        items?: Rating[];
      }>(res);

      setItems(data?.items ?? []);
    } catch (error) {
      console.error("Gagal memuat rating:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRatings();
  }, [loadRatings]);

  // ======================================================
  // TOGGLE VISIBILITY
  // ======================================================

  async function toggleVisible(id: string, current: boolean) {
    try {
      const res = await fetch(`/api/admin/ratings/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          is_visible: !current,
        }),
      });

      if (!res.ok) {
        throw new Error("Gagal mengubah status rating");
      }

      await loadRatings();
    } catch (error) {
      console.error(error);
      alert("Gagal mengubah status rating.");
    }
  }

  // ======================================================
  // DELETE RATING
  // ======================================================

  async function deleteRating(id: string) {
    if (!confirm("Hapus rating ini secara permanen?")) return;

    try {
      const res = await fetch(`/api/admin/ratings/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        throw new Error("Gagal menghapus rating");
      }

      await loadRatings();
    } catch (error) {
      console.error(error);
      alert("Gagal menghapus rating.");
    }
  }

  // ======================================================
  // STATISTICS
  // ======================================================

  const visibleCount = items.filter(
    (item) => item.is_visible
  ).length;

  const hiddenCount = items.length - visibleCount;

  const averageRating =
    items.length > 0
      ? (
          items.reduce(
            (total, item) => total + item.stars,
            0
          ) / items.length
        ).toFixed(1)
      : "0.0";

  // ======================================================
  // SEARCH & FILTER
  // ======================================================

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const keyword = search.toLowerCase();

      const matchesSearch =
        (item.visitor_name || "Pengunjung")
          .toLowerCase()
          .includes(keyword) ||
        (item.destination_name || "")
          .toLowerCase()
          .includes(keyword) ||
        (item.review || "")
          .toLowerCase()
          .includes(keyword);

      const matchesFilter =
        filter === "all" ||
        (filter === "visible" && item.is_visible) ||
        (filter === "hidden" && !item.is_visible);

      return matchesSearch && matchesFilter;
    });
  }, [items, search, filter]);

  // ======================================================
  // PAGINATION
  // ======================================================

  const totalPages = Math.max(
    1,
    Math.ceil(filteredItems.length / perPage)
  );

  const paginatedItems = filteredItems.slice(
    (currentPage - 1) * perPage,
    currentPage * perPage
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [search, filter]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  // ======================================================
  // DATE FORMAT
  // ======================================================

  const formatDate = (date: string) => {
    return new Date(date).toLocaleString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // ======================================================
  // RENDER
  // ======================================================

  return (
    <div className="container-fluid px-0">

      {/* ================================================
          HEADER
      ================================================= */}

      <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 mb-4">

        <div>
          <div className="d-flex align-items-center gap-2 mb-2">
            <span className="text-secondary small">
              Dashboard
            </span>

            <span className="text-secondary small">
              /
            </span>

            <span className="text-primary small fw-semibold">
              Moderasi Rating
            </span>
          </div>

          <h3 className="fw-bold text-dark mb-1">
            Moderasi Rating
          </h3>

          <p className="text-secondary small mb-0">
            Kelola dan moderasi ulasan pengunjung destinasi wisata.
          </p>
        </div>

        <button
          type="button"
          onClick={loadRatings}
          disabled={loading}
          className="btn btn-primary d-inline-flex align-items-center justify-content-center gap-2 shadow-sm"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />

          Refresh Data
        </button>

      </div>

      {/* ================================================
          STATISTICS CARDS
          DESIGN: COMPACT HORIZONTAL
      ================================================= */}

      <div className="row g-3 mb-4">

        <StatCard
          title="Total Ulasan"
          value={items.length}
          description="Seluruh ulasan pengunjung"
          color="#f59e0b"
          background="#f59e0b"
          icon={<MessageSquare size={22} />}
        />

        <StatCard
          title="Rating Ditampilkan"
          value={visibleCount}
          description="Rating aktif ditampilkan"
          color="#16a34a"
          background="#16a34a"
          icon={<Eye size={22} />}
        />

        <StatCard
          title="Rating Disembunyikan"
          value={hiddenCount}
          description="Rating tidak ditampilkan"
          color="#dc2626"
          background="#dc2626"
          icon={<EyeOff size={22} />}
        />

        <StatCard
          title="Rata-rata Rating"
          value={`${averageRating} / 5`}
          description="Penilaian pengunjung"
          color="#06b6d4"
          background="#06b6d4"
          icon={<Star size={23} />}
        />

      </div>

      {/* ================================================
          TABLE CARD
      ================================================= */}

      <div className="card border-0 shadow-sm">

        {/* CARD HEADER */}

        <div className="card-header bg-white border-bottom p-3 p-md-4">

          <div className="d-flex flex-column flex-lg-row justify-content-between gap-3">

            <div>
              <h5 className="fw-bold text-dark mb-1">
                Daftar Ulasan Pengunjung
              </h5>

              <p className="text-secondary small mb-0">
                Kelola ulasan dan visibilitas rating pengunjung.
              </p>
            </div>

            <div className="d-flex flex-column flex-sm-row gap-2">

              {/* SEARCH */}

              <div className="position-relative">

                <Search
                  size={16}
                  className="position-absolute text-secondary"
                  style={{
                    left: 12,
                    top: "50%",
                    transform: "translateY(-50%)",
                  }}
                />

                <input
                  type="text"
                  className="form-control form-control-sm ps-5"
                  placeholder="Cari pengunjung..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  style={{
                    minWidth: 210,
                    height: 36,
                  }}
                />

              </div>

              {/* FILTER */}

              <div className="position-relative">

                <Filter
                  size={15}
                  className="position-absolute text-secondary"
                  style={{
                    left: 10,
                    top: "50%",
                    transform: "translateY(-50%)",
                    pointerEvents: "none",
                  }}
                />

                <select
                  className="form-select form-select-sm ps-5"
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  style={{
                    minWidth: 155,
                    height: 36,
                  }}
                >
                  <option value="all">
                    Semua Rating
                  </option>

                  <option value="visible">
                    Ditampilkan
                  </option>

                  <option value="hidden">
                    Disembunyikan
                  </option>

                </select>

              </div>

            </div>

          </div>

        </div>

        {/* ================================================
            TABLE BODY
        ================================================= */}

        <div className="card-body p-0">

          {loading ? (

            <div className="d-flex flex-column align-items-center justify-content-center py-5">

              <Loader2
                size={30}
                className="text-primary animate-spin mb-3"
              />

              <span className="text-secondary small">
                Memuat data rating...
              </span>

            </div>

          ) : paginatedItems.length === 0 ? (

            <div className="text-center py-5">

              <div
                className="rounded-circle bg-light d-flex align-items-center justify-content-center mx-auto mb-3"
                style={{
                  width: 65,
                  height: 65,
                }}
              >
                <MessageSquare
                  size={28}
                  className="text-secondary"
                />
              </div>

              <h6 className="fw-semibold text-dark">
                Tidak ada ulasan ditemukan
              </h6>

              <p className="text-secondary small mb-0">
                Belum ada data yang sesuai dengan pencarian.
              </p>

            </div>

          ) : (

            <div className="table-responsive">

              <table className="table table-hover align-middle mb-0">

                <thead className="table-dark">
                  <tr>
                    <th className="py-3 px-3" style={{ width: 55 }}>
                      #
                    </th>

                    <th className="py-3">
                      Pengunjung
                    </th>

                    <th className="py-3">
                      Destinasi
                    </th>

                    <th className="py-3">
                      Rating
                    </th>

                    <th className="py-3">
                      Ulasan
                    </th>

                    <th className="py-3">
                      Tanggal
                    </th>

                    <th className="py-3">
                      Status
                    </th>

                    <th
                      className="py-3 text-center"
                      style={{ minWidth: 115 }}
                    >
                      Aksi
                    </th>
                  </tr>
                </thead>

                <tbody>

                  {paginatedItems.map((r, index) => (

                    <tr key={r.id}>

                      {/* NUMBER */}

                      <td className="px-3 text-secondary small">
                        {(currentPage - 1) * perPage + index + 1}
                      </td>

                      {/* VISITOR */}

                      <td>
                        <div className="d-flex align-items-center gap-2">

                          <div
                            className="rounded-circle bg-primary-subtle text-primary d-flex align-items-center justify-content-center flex-shrink-0"
                            style={{
                              width: 36,
                              height: 36,
                            }}
                          >
                            <UserRound size={17} />
                          </div>

                          <div>
                            <div className="fw-semibold text-dark small">
                              {r.visitor_name || "Pengunjung"}
                            </div>

                            <div
                              className="text-secondary"
                              style={{ fontSize: 11 }}
                            >
                              Visitor
                            </div>
                          </div>

                        </div>
                      </td>

                      {/* DESTINATION */}

                      <td>
                        <div className="d-flex align-items-center gap-1 text-secondary small">

                          <MapPin
                            size={14}
                            className="text-primary flex-shrink-0"
                          />

                          <span>
                            {r.destination_name}
                          </span>

                        </div>
                      </td>

                      {/* RATING */}

                      <td>
                        <div className="d-flex align-items-center gap-1">

                          <div className="d-flex gap-0">
                            {[1, 2, 3, 4, 5].map((s) => (
                              <Star
                                key={s}
                                size={13}
                                fill={
                                  s <= r.stars
                                    ? "#f59e0b"
                                    : "none"
                                }
                                color={
                                  s <= r.stars
                                    ? "#f59e0b"
                                    : "#d1d5db"
                                }
                              />
                            ))}
                          </div>

                          <span className="fw-semibold text-dark small ms-1">
                            {r.stars}.0
                          </span>

                        </div>
                      </td>

                      {/* REVIEW */}

                      <td style={{ maxWidth: 220 }}>

                        {r.review ? (

                          <div className="d-flex gap-2 align-items-start">

                            <MessageCircle
                              size={14}
                              className="text-secondary mt-1 flex-shrink-0"
                            />

                            <span
                              className="text-secondary small"
                              style={{
                                display: "-webkit-box",
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: "vertical",
                                overflow: "hidden",
                              }}
                              title={r.review}
                            >
                              {r.review}
                            </span>

                          </div>

                        ) : (

                          <span className="text-secondary small fst-italic">
                            Tidak ada ulasan
                          </span>

                        )}

                      </td>

                      {/* DATE */}

                      <td>
                        <div className="d-flex align-items-center gap-2 text-secondary small">

                          <CalendarDays size={14} />

                          <span style={{ whiteSpace: "nowrap" }}>
                            {formatDate(r.created_at)}
                          </span>

                        </div>
                      </td>

                      {/* STATUS */}

                      <td>

                        {r.is_visible ? (

                          <span className="badge bg-success-subtle text-success rounded-pill px-3 py-2 fw-medium">
                            <Eye size={12} className="me-1" />
                            Tampil
                          </span>

                        ) : (

                          <span className="badge bg-warning-subtle text-warning rounded-pill px-3 py-2 fw-medium">
                            <EyeOff size={12} className="me-1" />
                            Disembunyikan
                          </span>

                        )}

                      </td>

                      {/* ACTION */}

                      <td>

                        <div className="d-flex justify-content-center gap-2">

                          <button
                            type="button"
                            onClick={() =>
                              toggleVisible(r.id, r.is_visible)
                            }
                            title={
                              r.is_visible
                                ? "Sembunyikan rating"
                                : "Tampilkan rating"
                            }
                            className={`btn btn-sm ${
                              r.is_visible
                                ? "btn-outline-warning"
                                : "btn-outline-success"
                            }`}
                            style={{
                              width: 33,
                              height: 33,
                              padding: 0,
                            }}
                          >

                            {r.is_visible ? (
                              <EyeOff size={15} />
                            ) : (
                              <Eye size={15} />
                            )}

                          </button>

                          <button
                            type="button"
                            onClick={() => deleteRating(r.id)}
                            title="Hapus rating"
                            className="btn btn-sm btn-outline-danger"
                            style={{
                              width: 33,
                              height: 33,
                              padding: 0,
                            }}
                          >
                            <Trash2 size={15} />
                          </button>

                        </div>

                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          )}

        </div>

        {/* ================================================
            FOOTER / PAGINATION
        ================================================= */}

        {!loading && filteredItems.length > 0 && (

          <div className="card-footer bg-white border-top p-3">

            <div className="d-flex flex-column flex-md-row align-items-center justify-content-between gap-3">

              <span className="text-secondary small">

                Menampilkan{" "}

                <strong className="text-dark">
                  {(currentPage - 1) * perPage + 1}
                </strong>

                {" - "}

                <strong className="text-dark">
                  {Math.min(
                    currentPage * perPage,
                    filteredItems.length
                  )}
                </strong>

                {" dari "}

                <strong className="text-dark">
                  {filteredItems.length}
                </strong>

                {" ulasan"}

              </span>

              <nav aria-label="Pagination">

                <ul className="pagination pagination-sm mb-0">

                  {/* PREVIOUS */}

                  <li
                    className={`page-item ${
                      currentPage === 1 ? "disabled" : ""
                    }`}
                  >
                    <button
                      type="button"
                      className="page-link"
                      onClick={() =>
                        setCurrentPage((page) =>
                          Math.max(1, page - 1)
                        )
                      }
                      disabled={currentPage === 1}
                    >
                      <ChevronLeft size={15} />
                    </button>
                  </li>

                  {/* PAGE NUMBERS */}

                  {Array.from(
                    { length: totalPages },
                    (_, i) => i + 1
                  ).map((page) => (

                    <li
                      key={page}
                      className={`page-item ${
                        currentPage === page ? "active" : ""
                      }`}
                    >
                      <button
                        type="button"
                        className="page-link"
                        onClick={() => setCurrentPage(page)}
                      >
                        {page}
                      </button>
                    </li>

                  ))}

                  {/* NEXT */}

                  <li
                    className={`page-item ${
                      currentPage === totalPages ? "disabled" : ""
                    }`}
                  >
                    <button
                      type="button"
                      className="page-link"
                      onClick={() =>
                        setCurrentPage((page) =>
                          Math.min(totalPages, page + 1)
                        )
                      }
                      disabled={currentPage === totalPages}
                    >
                      <ChevronRight size={15} />
                    </button>
                  </li>

                </ul>

              </nav>

            </div>

          </div>

        )}

      </div>

    </div>
  );
}
