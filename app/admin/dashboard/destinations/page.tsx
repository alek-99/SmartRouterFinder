
"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import dynamic from "next/dynamic";

import {
  MapPin,
  Plus,
  Pencil,
  Trash2,
  Loader2,
  Upload,
  CheckCircle2,
  AlertCircle,
  X,
  Eye,
  EyeOff,
  Search,
  Image as ImageIcon,
  MapPinned,
  Clock,
  Tag,
  RefreshCw,
  ExternalLink,
  Layers,
  Building2,
  Percent,
} from "lucide-react";

import type { Category, Destination } from "@/types";
import { parseJsonSafe } from "@/lib/security/http";

const LocationPickerMap = dynamic(
  () => import("@/components/maps/LocationPickerMap"),
  {
    ssr: false,
    loading: () => (
      <div className="d-flex h-100 align-items-center justify-content-center bg-light text-secondary small">
        <Loader2 size={17} className="me-2 animate-spin" />
        Memuat peta koordinat...
      </div>
    ),
  }
);

function toSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

const EMPTY_FORM = {
  name: "",
  slug: "",
  description: "",
  category_id: "",
  city: "",
  address: "",
  latitude: "-6.59394",
  longitude: "106.22579",
  open_hours: "",
  ticket_price: "",
  cover_url: "",
  is_published: true,
};

export default function AdminDestinationsPage() {
  const [items, setItems] = useState<Destination[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");

  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);

  // =====================================
  // LOAD DATA
  // =====================================

  const loadData = useCallback(async () => {
    setLoading(true);

    try {
      const [destRes, catRes] = await Promise.all([
        fetch("/api/admin/destinations", {
          cache: "no-store",
        }),
        fetch("/api/admin/categories", {
          cache: "no-store",
        }),
      ]);

      const destParsed = await parseJsonSafe<{
        items?: Destination[];
        message?: string;
      }>(destRes);

      const catParsed = await parseJsonSafe<{
        items?: Category[];
      }>(catRes);

      if (!destRes.ok) {
        setError(
          destParsed.data?.message || "Gagal memuat destinasi."
        );
      } else {
        setItems(destParsed.data?.items ?? []);
        setError("");
      }

      setCategories(catParsed.data?.items ?? []);
    } catch {
      setError("Gagal terhubung ke server.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // =====================================
  // CREATE & EDIT
  // =====================================

  function openCreate() {
    setEditingId(null);

    setForm({
      ...EMPTY_FORM,
      category_id: categories[0]
        ? String(categories[0].id)
        : "",
    });

    setError("");
    setModalOpen(true);
  }

  function openEdit(item: Destination) {
    setEditingId(item.id);

    setForm({
      name: item.name,
      slug: item.slug,
      description: item.description ?? "",
      category_id: item.category_id
        ? String(item.category_id)
        : "",
      city: item.city ?? "",
      address: item.address ?? "",
      latitude: String(item.latitude),
      longitude: String(item.longitude),
      open_hours: item.open_hours ?? "",
      ticket_price: item.ticket_price ?? "",
      cover_url: item.cover_url ?? "",
      is_published: item.is_published,
    });

    setError("");
    setModalOpen(true);
  }

  // =====================================
  // IMAGE UPLOAD
  // =====================================

  async function handleFileUpload(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];

    if (!file) return;

    setUploading(true);
    setError("");

    try {
      const fd = new FormData();
      fd.append("file", file);

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: fd,
      });

      const { data } = await parseJsonSafe<{
        url?: string;
        message?: string;
      }>(res);

      if (!res.ok || !data?.url) {
        setError(
          data?.message || "Gagal mengunggah foto."
        );
      } else {
        setForm((prev) => ({
          ...prev,
          cover_url: data.url!,
        }));
      }
    } catch {
      setError("Gagal mengunggah foto.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  // =====================================
  // SAVE DATA
  // =====================================

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();

    setSaving(true);
    setError("");
    setSuccess("");

    const payload = {
      name: form.name.trim(),
      slug: form.slug.trim() || toSlug(form.name),
      description: form.description.trim() || null,
      category_id: form.category_id
        ? Number(form.category_id)
        : null,
      city: form.city.trim() || null,
      address: form.address.trim() || null,
      latitude: Number(form.latitude),
      longitude: Number(form.longitude),
      open_hours: form.open_hours.trim() || null,
      ticket_price: form.ticket_price.trim() || null,
      cover_url: form.cover_url.trim() || null,
      is_published: form.is_published,
    };

    try {
      const url = editingId
        ? `/api/admin/destinations/${editingId}`
        : "/api/admin/destinations";

      const method = editingId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const { data } = await parseJsonSafe<{
        message?: string;
      }>(res);

      if (!res.ok) {
        setError(
          data?.message || "Gagal menyimpan data destinasi."
        );
        return;
      }

      setModalOpen(false);

      setSuccess(
        editingId
          ? "Destinasi berhasil diperbarui."
          : "Destinasi baru berhasil ditambahkan."
      );

      await loadData();
    } catch {
      setError("Gagal menyimpan data.");
    } finally {
      setSaving(false);
    }
  }

  // =====================================
  // DELETE DATA
  // =====================================

  async function handleDelete(id: string, name: string) {
    if (!confirm(`Hapus destinasi "${name}"?`)) return;

    setError("");
    setSuccess("");

    try {
      const res = await fetch(
        `/api/admin/destinations/${id}`,
        {
          method: "DELETE",
        }
      );

      const { data } = await parseJsonSafe<{
        message?: string;
      }>(res);

      if (!res.ok) {
        setError(
          data?.message || "Gagal menghapus destinasi."
        );
        return;
      }

      setSuccess(`Destinasi "${name}" berhasil dihapus.`);

      await loadData();
    } catch {
      setError("Gagal menghapus destinasi.");
    }
  }

  // =====================================
  // STATISTICS
  // =====================================

  const publishedCount = items.filter(
    (item) => item.is_published
  ).length;

  const draftCount = items.length - publishedCount;

  const uniqueCities = new Set(
    items
      .map((item) => item.city?.trim().toLowerCase())
      .filter(Boolean)
  ).size;

  const publicationPercentage =
    items.length > 0
      ? Math.round((publishedCount / items.length) * 100)
      : 0;

  const statistics = [
    {
      title: "Total Destinasi",
      value: items.length.toLocaleString("id-ID"),
      description: "Seluruh destinasi wisata",
      icon: MapPin,
      gradient: "linear-gradient(135deg, #9dcc43 0%, #78b832 100%)",
    },
    {
      title: "Dipublikasikan",
      value: publishedCount.toLocaleString("id-ID"),
      description: "Tampil di halaman publik",
      icon: Eye,
      gradient: "linear-gradient(135deg, #a78bdb 0%, #7952b3 100%)",
    },
    {
      title: "Draft",
      value: draftCount.toLocaleString("id-ID"),
      description: "Belum dipublikasikan",
      icon: EyeOff,
      gradient: "linear-gradient(135deg, #ffbd68 0%, #f59e0b 100%)",
    },
    {
      title: "Kategori",
      value: categories.length.toLocaleString("id-ID"),
      description: "Kategori wisata tersedia",
      icon: Layers,
      gradient: "linear-gradient(135deg, #e98289 0%, #bd4d59 100%)",
    },
    {
      title: "Kabupaten / Kota",
      value: uniqueCities.toLocaleString("id-ID"),
      description: "Wilayah destinasi wisata",
      icon: Building2,
      gradient: "linear-gradient(135deg, #ffc52f 0%, #f59e0b 100%)",
    },
    {
      title: "Tingkat Publikasi",
      value: `${publicationPercentage}%`,
      description: "Persentase destinasi publik",
      icon: Percent,
      gradient: "linear-gradient(135deg, #7298e7 0%, #4267bd 100%)",
    },
  ];

  // =====================================
  // FILTER & PAGINATION
  // =====================================

  const filteredItems = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    return items.filter((item) => {
      const matchesSearch =
        item.name.toLowerCase().includes(keyword) ||
        (item.city ?? "").toLowerCase().includes(keyword) ||
        (item.category?.name ?? "").toLowerCase().includes(keyword);

      const matchesStatus =
        filterStatus === "all" ||
        (filterStatus === "published" && item.is_published) ||
        (filterStatus === "draft" && !item.is_published);

      return matchesSearch && matchesStatus;
    });
  }, [items, search, filterStatus]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredItems.length / perPage)
  );

  const currentPage = Math.min(page, totalPages);

  const paginatedItems = filteredItems.slice(
    (currentPage - 1) * perPage,
    currentPage * perPage
  );

  const startItem =
    filteredItems.length === 0
      ? 0
      : (currentPage - 1) * perPage + 1;

  const endItem = Math.min(
    currentPage * perPage,
    filteredItems.length
  );

  function resetFilters() {
    setSearch("");
    setFilterStatus("all");
    setPage(1);
  }

  // =====================================
  // PAGE
  // =====================================

  return (
    <div className="container-fluid px-0 pb-4">

      {/* PAGE HEADER */}

      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">

        <div>
          <div className="small text-secondary mb-2">
            <span>Bantengo</span>
            <span className="mx-2">/</span>
            <span>Manajemen Konten</span>
            <span className="mx-2">/</span>
            <span className="text-primary">
              Destinasi Wisata
            </span>
          </div>

          <h4 className="fw-bold text-dark mb-1">
            Kelola Destinasi Wisata
          </h4>

          <p className="text-secondary small mb-0">
            Kelola informasi, lokasi, dan publikasi wisata Banten.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="btn btn-primary btn-sm px-3 py-2 d-inline-flex align-items-center gap-2 shadow-sm"
        >
          <Plus size={16} />
          Tambah Wisata
        </button>

      </div>

      {/* NOTIFICATIONS */}

      {error && !modalOpen && (
        <div className="alert alert-danger d-flex align-items-center gap-2 small py-3 mb-3">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="alert alert-success d-flex justify-content-between align-items-center small py-3 mb-3">
          <span className="d-flex align-items-center gap-2">
            <CheckCircle2 size={16} />
            {success}
          </span>

          <button
            type="button"
            className="btn btn-sm p-0 text-success"
            onClick={() => setSuccess("")}
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* =====================================
          COLORFUL STATISTICS CARDS
      ===================================== */}

      <div className="row g-3 mb-4">

        {statistics.map((stat, index) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="col-12 col-sm-6 col-xl-4"
            >
              <div
                className="position-relative overflow-hidden rounded-2 h-100"
                style={{
                  background: stat.gradient,
                  minHeight: "112px",
                  boxShadow: "0 3px 8px rgba(0,0,0,0.13)",
                  transition: "transform 0.2s ease, box-shadow 0.2s ease",
                }}
              >

                {/* DECORATIVE CIRCLE */}

                <div
                  className="position-absolute rounded-circle"
                  style={{
                    width: 130,
                    height: 130,
                    right: -40,
                    top: -65,
                    background: "rgba(255,255,255,0.09)",
                  }}
                />

                <div
                  className="position-absolute rounded-circle"
                  style={{
                    width: 90,
                    height: 90,
                    right: 35,
                    bottom: -65,
                    background: "rgba(255,255,255,0.07)",
                  }}
                />

                <div className="position-relative p-3 h-100 d-flex flex-column justify-content-between">

                  {/* TOP SECTION */}

                  <div className="d-flex justify-content-between align-items-center">

                    <div
                      className="d-flex align-items-center justify-content-center rounded-3"
                      style={{
                        width: 47,
                        height: 47,
                        background: "rgba(255,255,255,0.20)",
                        color: "#fff",
                        flexShrink: 0,
                      }}
                    >
                      <Icon size={27} strokeWidth={1.8} />
                    </div>

                    <div className="text-end text-white">

                      <div
                        className="small opacity-75"
                        style={{ fontSize: 11 }}
                      >
                        Total
                      </div>

                      <div
                        className="fw-bold lh-1 mt-1"
                        style={{
                          fontSize: "clamp(25px, 3vw, 32px)",
                          letterSpacing: "-1px",
                          fontVariantNumeric: "tabular-nums",
                        }}
                      >
                        {stat.value}
                      </div>

                    </div>

                  </div>

                  {/* BOTTOM SECTION */}

                  <div className="d-flex justify-content-between align-items-center mt-3">

                    <span
                      className="text-white fw-medium"
                      style={{
                        fontSize: 12,
                        letterSpacing: "0.1px",
                      }}
                    >
                      {stat.title}
                    </span>

                    <span
                      className="text-white d-inline-flex align-items-center gap-1"
                      style={{
                        fontSize: 10,
                        opacity: 0.85,
                      }}
                    >
                      <Eye size={11} />
                      {stat.description}
                    </span>

                  </div>

                </div>

              </div>
            </div>
          );
        })}

      </div>

      {/* =====================================
          DESTINATION TABLE
      ===================================== */}

      <div className="card border-0 shadow-sm overflow-hidden">

        {/* CARD HEADER */}

        <div className="card-header bg-white border-bottom py-3 px-3 px-md-4">

          <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">

            <div>
              <h6 className="fw-bold text-dark mb-1">
                Daftar Destinasi
              </h6>

              <p className="small text-secondary mb-0">
                Kelola semua destinasi wisata yang tersimpan.
              </p>
            </div>

            <button
              type="button"
              onClick={loadData}
              disabled={loading}
              className="btn btn-outline-secondary btn-sm d-inline-flex align-items-center gap-2"
            >
              <RefreshCw
                size={14}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>

          </div>

        </div>

        {/* TOOLBAR */}

        <div className="bg-light border-bottom p-3">

          <div className="row g-2 align-items-center">

            <div className="col-12 col-md-7">

              <div className="input-group input-group-sm">

                <span className="input-group-text bg-white">
                  <Search size={14} />
                </span>

                <input
                  type="search"
                  className="form-control"
                  placeholder="Cari nama wisata, kategori, atau kabupaten..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                />

                {search && (
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => {
                      setSearch("");
                      setPage(1);
                    }}
                  >
                    <X size={14} />
                  </button>
                )}

              </div>

            </div>

            <div className="col-12 col-md-3">

              <select
                className="form-select form-select-sm"
                value={filterStatus}
                onChange={(e) => {
                  setFilterStatus(e.target.value);
                  setPage(1);
                }}
              >
                <option value="all">Semua Status</option>
                <option value="published">Dipublikasikan</option>
                <option value="draft">Draft</option>
              </select>

            </div>

            <div className="col-12 col-md-2">

              <button
                type="button"
                onClick={resetFilters}
                className="btn btn-outline-secondary btn-sm w-100 d-flex justify-content-center align-items-center gap-2"
              >
                <RefreshCw size={13} />
                Reset
              </button>

            </div>

          </div>

        </div>

        {/* TABLE */}

        {loading ? (

          <div className="d-flex flex-column align-items-center justify-content-center py-5">
            <Loader2
              size={25}
              className="text-primary animate-spin mb-2"
            />
            <span className="small text-secondary">
              Memuat data destinasi...
            </span>
          </div>

        ) : filteredItems.length === 0 ? (

          <div className="text-center py-5 px-3">

            <div className="d-inline-flex align-items-center justify-content-center rounded-circle bg-light text-secondary p-4 mb-3">
              <MapPinned size={30} />
            </div>

            <h6 className="fw-bold text-dark">
              {items.length === 0
                ? "Belum Ada Destinasi"
                : "Destinasi Tidak Ditemukan"}
            </h6>

            <p className="small text-secondary mb-3">
              {items.length === 0
                ? "Mulai tambahkan destinasi wisata untuk ditampilkan di halaman publik."
                : "Coba gunakan kata kunci atau filter status yang berbeda."}
            </p>

            {items.length === 0 && (
              <button
                type="button"
                onClick={openCreate}
                className="btn btn-primary btn-sm"
              >
                <Plus size={14} className="me-1" />
                Tambah Destinasi
              </button>
            )}

          </div>

        ) : (

          <div className="table-responsive">

            <table className="table table-hover table-sm align-middle mb-0">

              <thead className="table-dark">
                <tr>
                  <th className="px-3 py-3 text-nowrap">
                    Destinasi Wisata
                  </th>

                  <th className="px-3 py-3 text-nowrap">
                    Kategori
                  </th>

                  <th className="px-3 py-3 text-nowrap">
                    Kabupaten / Kota
                  </th>

                  <th className="px-3 py-3 text-nowrap">
                    Koordinat
                  </th>

                  <th className="px-3 py-3 text-nowrap">
                    Status
                  </th>

                  <th className="px-3 py-3 text-center text-nowrap">
                    Aksi
                  </th>
                </tr>
              </thead>

              <tbody>

                {paginatedItems.map((item) => (

                  <tr key={item.id}>

                    <td className="px-3 py-3">
                      <div className="d-flex align-items-center gap-3">

                        <div
                          className="rounded border bg-light overflow-hidden flex-shrink-0"
                          style={{
                            width: 58,
                            height: 45,
                          }}
                        >
                          {item.cover_url ? (
                            <img
                              src={item.cover_url}
                              alt={item.name}
                              className="w-100 h-100"
                              style={{ objectFit: "cover" }}
                            />
                          ) : (
                            <div className="w-100 h-100 d-flex align-items-center justify-content-center text-secondary">
                              <ImageIcon size={19} />
                            </div>
                          )}
                        </div>

                        <div style={{ minWidth: 130 }}>
                          <div className="fw-semibold text-dark small">
                            {item.name}
                          </div>

                          <div className="text-secondary mt-1" style={{ fontSize: 10 }}>
                            /{item.slug}
                          </div>
                        </div>

                      </div>
                    </td>

                    <td className="px-3 py-3">
                      <span className="badge bg-primary-subtle text-primary fw-medium">
                        <Tag size={10} className="me-1" />
                        {item.category?.name || "-"}
                      </span>
                    </td>

                    <td className="px-3 py-3">
                      <span className="small text-secondary text-nowrap">
                        <MapPin size={12} className="me-1" />
                        {item.city || "-"}
                      </span>
                    </td>

                    <td className="px-3 py-3">
                      <span className="font-monospace text-secondary text-nowrap" style={{ fontSize: 10 }}>
                        {item.latitude.toFixed(4)},{" "}
                        {item.longitude.toFixed(4)}
                      </span>
                    </td>

                    <td className="px-3 py-3">
                      {item.is_published ? (
                        <span className="badge rounded-pill bg-success-subtle text-success">
                          <span className="me-1">●</span>
                          Publik
                        </span>
                      ) : (
                        <span className="badge rounded-pill bg-warning-subtle text-warning-emphasis">
                          <span className="me-1">●</span>
                          Draft
                        </span>
                      )}
                    </td>

                    <td className="px-3 py-3 text-center">
                      <div className="d-inline-flex align-items-center gap-1">

                        <button
                          type="button"
                          onClick={() => openEdit(item)}
                          title="Edit destinasi"
                          className="btn btn-sm btn-outline-primary"
                        >
                          <Pencil size={13} />
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            handleDelete(item.id, item.name)
                          }
                          title="Hapus destinasi"
                          className="btn btn-sm btn-outline-danger"
                        >
                          <Trash2 size={13} />
                        </button>

                      </div>
                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

        {/* TABLE FOOTER */}

        {!loading && filteredItems.length > 0 && (
          <div className="card-footer bg-white border-top py-3">

            <div className="d-flex flex-column flex-md-row justify-content-between align-items-center gap-3">

              <div className="small text-secondary">
                Menampilkan{" "}
                <strong className="text-dark">{startItem}</strong>
                {" "}sampai{" "}
                <strong className="text-dark">{endItem}</strong>
                {" "}dari{" "}
                <strong className="text-dark">
                  {filteredItems.length}
                </strong>
                {" "}destinasi
              </div>

              <div className="d-flex align-items-center gap-3">

                <div className="d-flex align-items-center gap-2">
                  <label className="small text-secondary text-nowrap">
                    Tampilkan
                  </label>

                  <select
                    className="form-select form-select-sm"
                    style={{ width: 72 }}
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

                </div>

                <nav aria-label="Pagination destinasi">
                  <ul className="pagination pagination-sm mb-0">

                    <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
                      <button
                        className="page-link"
                        disabled={currentPage === 1}
                        onClick={() => setPage(1)}
                      >
                        «
                      </button>
                    </li>

                    <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
                      <button
                        className="page-link"
                        disabled={currentPage === 1}
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                      >
                        ‹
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

                          <li className={`page-item ${currentPage === p ? "active" : ""}`}>
                            <button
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
                        className="page-link"
                        disabled={currentPage === totalPages}
                        onClick={() =>
                          setPage((p) => Math.min(totalPages, p + 1))
                        }
                      >
                        ›
                      </button>
                    </li>

                    <li className={`page-item ${currentPage === totalPages ? "disabled" : ""}`}>
                      <button
                        className="page-link"
                        disabled={currentPage === totalPages}
                        onClick={() => setPage(totalPages)}
                      >
                        »
                      </button>
                    </li>

                  </ul>
                </nav>

              </div>

            </div>

          </div>
        )}

      </div>

      {/* PAGE FOOTER */}

      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-3 pt-3 border-top">

        <span className="small text-secondary">
          Bantengo Destination Management
        </span>

        <span className="small text-secondary">
          Smart Router Finder Wisata Banten
        </span>

      </div>

      {/* =====================================
          CREATE / EDIT MODAL
      ===================================== */}

      {modalOpen && (

        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-2 p-md-4"
          style={{
            zIndex: 1055,
            background: "rgba(20, 35, 60, 0.55)",
            backdropFilter: "blur(3px)",
          }}
          onMouseDown={(e) => {
            if (
              e.target === e.currentTarget &&
              !saving
            ) {
              setModalOpen(false);
            }
          }}
        >

          <div
            className="bg-white rounded-3 shadow-lg overflow-hidden d-flex flex-column w-100"
            style={{
              maxWidth: 1050,
              maxHeight: "94vh",
            }}
          >

            {/* MODAL HEADER */}

            <div className="d-flex align-items-center justify-content-between border-bottom px-3 px-md-4 py-3 flex-shrink-0">

              <div className="d-flex align-items-center gap-3">

                <div className="rounded-3 bg-primary-subtle text-primary p-2">
                  {editingId ? (
                    <Pencil size={19} />
                  ) : (
                    <Plus size={20} />
                  )}
                </div>

                <div>
                  <h5 className="fw-bold text-dark mb-1">
                    {editingId
                      ? "Edit Destinasi Wisata"
                      : "Tambah Destinasi Baru"}
                  </h5>

                  <p className="small text-secondary mb-0">
                    Lengkapi informasi destinasi wisata Banten.
                  </p>
                </div>

              </div>

              <button
                type="button"
                onClick={() => setModalOpen(false)}
                disabled={saving}
                className="btn btn-light btn-sm"
              >
                <X size={18} />
              </button>

            </div>

            {/* MODAL ERROR */}

            {error && (
              <div className="alert alert-danger mx-3 mx-md-4 mt-3 mb-0 small d-flex align-items-center gap-2">
                <AlertCircle size={15} />
                {error}
              </div>
            )}

            {/* FORM */}

            <form
              onSubmit={handleSave}
              className="d-flex flex-column overflow-hidden flex-grow-1"
            >

              <div className="overflow-y-auto p-3 p-md-4">

                <div className="row g-4">

                  {/* LEFT COLUMN */}

                  <div className="col-12 col-lg-6">

                    <div className="mb-3 pb-2 border-bottom">
                      <h6 className="fw-bold text-dark mb-1">
                        Informasi Destinasi
                      </h6>

                      <small className="text-secondary">
                        Informasi utama tempat wisata.
                      </small>
                    </div>

                    <div className="mb-3">
                      <label className="form-label small fw-semibold">
                        Nama Wisata *
                      </label>

                      <input
                        required
                        value={form.name}
                        onChange={(e) => {
                          const val = e.target.value;

                          setForm((prev) => ({
                            ...prev,
                            name: val,
                            slug: editingId
                              ? prev.slug
                              : toSlug(val),
                          }));
                        }}
                        placeholder="Contoh: Pantai Tanjung Lesung"
                        className="form-control form-control-sm"
                      />
                    </div>

                    <div className="row g-3 mb-3">

                      <div className="col-12 col-md-6">
                        <label className="form-label small fw-semibold">
                          Slug URL *
                        </label>

                        <input
                          required
                          value={form.slug}
                          onChange={(e) =>
                            setForm((prev) => ({
                              ...prev,
                              slug: toSlug(e.target.value),
                            }))
                          }
                          placeholder="pantai-tanjung-lesung"
                          className="form-control form-control-sm font-monospace"
                        />
                      </div>

                      <div className="col-12 col-md-6">
                        <label className="form-label small fw-semibold">
                          Kategori
                        </label>

                        <select
                          value={form.category_id}
                          onChange={(e) =>
                            setForm((prev) => ({
                              ...prev,
                              category_id: e.target.value,
                            }))
                          }
                          className="form-select form-select-sm"
                        >
                          <option value="">
                            Tanpa Kategori
                          </option>

                          {categories.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      </div>

                    </div>

                    <div className="row g-3 mb-3">

                      <div className="col-12 col-md-6">
                        <label className="form-label small fw-semibold">
                          Kabupaten / Kota
                        </label>

                        <input
                          value={form.city}
                          onChange={(e) =>
                            setForm((prev) => ({
                              ...prev,
                              city: e.target.value,
                            }))
                          }
                          placeholder="Kabupaten Pandeglang"
                          className="form-control form-control-sm"
                        />
                      </div>

                      <div className="col-12 col-md-6">
                        <label className="form-label small fw-semibold">
                          Jam Operasional
                        </label>

                        <div className="input-group input-group-sm">
                          <span className="input-group-text bg-white">
                            <Clock size={14} />
                          </span>

                          <input
                            value={form.open_hours}
                            onChange={(e) =>
                              setForm((prev) => ({
                                ...prev,
                                open_hours: e.target.value,
                              }))
                            }
                            placeholder="07:00 - 17:00 WIB"
                            className="form-control"
                          />
                        </div>
                      </div>

                    </div>

                    <div className="mb-3">
                      <label className="form-label small fw-semibold">
                        Harga Tiket
                      </label>

                      <input
                        value={form.ticket_price}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            ticket_price: e.target.value,
                          }))
                        }
                        placeholder="Rp 20.000"
                        className="form-control form-control-sm"
                      />
                    </div>

                    <div className="mb-3">
                      <label className="form-label small fw-semibold">
                        Alamat Lengkap
                      </label>

                      <input
                        value={form.address}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            address: e.target.value,
                          }))
                        }
                        placeholder="Masukkan alamat lengkap destinasi"
                        className="form-control form-control-sm"
                      />
                    </div>

                    <div className="mb-3">
                      <label className="form-label small fw-semibold">
                        Deskripsi Wisata
                      </label>

                      <textarea
                        rows={5}
                        value={form.description}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            description: e.target.value,
                          }))
                        }
                        placeholder="Ceritakan informasi dan daya tarik destinasi wisata..."
                        className="form-control form-control-sm"
                      />
                    </div>

                  </div>

                  {/* RIGHT COLUMN */}

                  <div className="col-12 col-lg-6">

                    <div className="mb-3 pb-2 border-bottom">
                      <h6 className="fw-bold text-dark mb-1">
                        Lokasi & Media
                      </h6>

                      <small className="text-secondary">
                        Atur titik koordinat dan foto destinasi.
                      </small>
                    </div>

                    {/* MAP */}

                    <div className="mb-3">

                      <label className="form-label small fw-semibold">
                        Lokasi Destinasi
                      </label>

                      <p className="small text-secondary mb-2">
                        Klik peta untuk menentukan titik koordinat wisata.
                      </p>

                      <div
                        className="rounded-3 overflow-hidden border bg-light"
                        style={{ height: 230 }}
                      >
                        <LocationPickerMap
                          latitude={Number(form.latitude)}
                          longitude={Number(form.longitude)}
                          onChange={(lat, lng) =>
                            setForm((prev) => ({
                              ...prev,
                              latitude: String(lat),
                              longitude: String(lng),
                            }))
                          }
                        />
                      </div>

                    </div>

                    {/* COORDINATES */}

                    <div className="row g-3 mb-4">

                      <div className="col-6">
                        <label className="form-label small fw-semibold">
                          Latitude *
                        </label>

                        <input
                          type="number"
                          step="any"
                          required
                          value={form.latitude}
                          onChange={(e) =>
                            setForm((prev) => ({
                              ...prev,
                              latitude: e.target.value,
                            }))
                          }
                          className="form-control form-control-sm font-monospace"
                        />
                      </div>

                      <div className="col-6">
                        <label className="form-label small fw-semibold">
                          Longitude *
                        </label>

                        <input
                          type="number"
                          step="any"
                          required
                          value={form.longitude}
                          onChange={(e) =>
                            setForm((prev) => ({
                              ...prev,
                              longitude: e.target.value,
                            }))
                          }
                          className="form-control form-control-sm font-monospace"
                        />
                      </div>

                    </div>

                    {/* IMAGE UPLOAD */}

                    <div className="mb-4">

                      <label className="form-label small fw-semibold d-flex align-items-center gap-2">
                        <ImageIcon size={14} className="text-primary" />
                        Foto Sampul Destinasi
                      </label>

                      <div className="input-group input-group-sm">

                        <input
                          value={form.cover_url}
                          onChange={(e) =>
                            setForm((prev) => ({
                              ...prev,
                              cover_url: e.target.value,
                            }))
                          }
                          placeholder="https://..."
                          className="form-control"
                        />

                        <label className={`btn btn-primary d-inline-flex align-items-center gap-2 ${uploading ? "disabled" : ""}`}>

                          {uploading ? (
                            <Loader2 size={14} className="animate-spin" />
                          ) : (
                            <Upload size={14} />
                          )}

                          {uploading ? "Upload..." : "Upload"}

                          <input
                            type="file"
                            accept="image/*"
                            disabled={uploading}
                            className="d-none"
                            onChange={handleFileUpload}
                          />

                        </label>

                      </div>

                      {/* IMAGE PREVIEW */}

                      {form.cover_url && (
                        <div
                          className="position-relative mt-3 rounded-3 overflow-hidden border bg-light"
                          style={{ height: 150 }}
                        >

                          <img
                            src={form.cover_url}
                            alt="Preview foto destinasi"
                            className="w-100 h-100"
                            style={{ objectFit: "cover" }}
                          />

                          <span className="position-absolute bottom-0 start-0 m-2 badge bg-dark bg-opacity-75">
                            Preview Foto
                          </span>

                          <a
                            href={form.cover_url}
                            target="_blank"
                            rel="noreferrer"
                            className="position-absolute top-0 end-0 m-2 btn btn-sm btn-light shadow-sm"
                            title="Buka foto"
                          >
                            <ExternalLink size={13} />
                          </a>

                        </div>
                      )}

                    </div>

                    {/* PUBLISH STATUS */}

                    <div className="border rounded-3 bg-light p-3">

                      <label className="d-flex justify-content-between align-items-center gap-3">

                        <div className="d-flex align-items-center gap-3">

                          <div className={`rounded-3 p-2 ${
                            form.is_published
                              ? "bg-success-subtle text-success"
                              : "bg-warning-subtle text-warning"
                          }`}>
                            {form.is_published ? (
                              <Eye size={19} />
                            ) : (
                              <EyeOff size={19} />
                            )}
                          </div>

                          <div>
                            <div className="small fw-bold text-dark">
                              Publikasi Destinasi
                            </div>

                            <div className="small text-secondary mt-1">
                              {form.is_published
                                ? "Destinasi akan tampil di halaman publik."
                                : "Destinasi disimpan sebagai draft."}
                            </div>
                          </div>

                        </div>

                        <input
                          type="checkbox"
                          checked={form.is_published}
                          onChange={(e) =>
                            setForm((prev) => ({
                              ...prev,
                              is_published: e.target.checked,
                            }))
                          }
                          className="form-check-input flex-shrink-0"
                          style={{
                            width: 19,
                            height: 19,
                            cursor: "pointer",
                          }}
                        />

                      </label>

                    </div>

                  </div>

                </div>

              </div>

              {/* MODAL FOOTER */}

              <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 border-top bg-white px-3 px-md-4 py-3 flex-shrink-0">

                <small className="text-secondary d-none d-md-block">
                  Pastikan informasi dan koordinat sudah benar.
                </small>

                <div className="d-flex gap-2 ms-auto">

                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => setModalOpen(false)}
                    className="btn btn-outline-secondary btn-sm px-3"
                  >
                    Batal
                  </button>

                  <button
                    type="submit"
                    disabled={saving || uploading}
                    className="btn btn-primary btn-sm px-3 d-inline-flex align-items-center gap-2"
                  >
                    {saving ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      <CheckCircle2 size={14} />
                    )}

                    {saving
                      ? "Menyimpan..."
                      : editingId
                        ? "Simpan Perubahan"
                        : "Simpan Destinasi"}
                  </button>

                </div>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>
  );
}
