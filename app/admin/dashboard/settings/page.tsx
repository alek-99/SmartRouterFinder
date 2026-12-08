
"use client";

import { useEffect, useState, useCallback, useMemo } from "react";

import {
  Settings,
  Plus,
  Trash2,
  Save,
  Loader2,
  Aperture,
  CheckCircle2,
  AlertCircle,
  Tag,
  RefreshCw,
  Globe,
  Phone,
  Share2,
  Mail,
  MapPin,
  MessageCircle,
  Hash,
} from "lucide-react";

import type { ReactNode, FormEvent } from "react";

import type { Category } from "@/types";
import { parseJsonSafe } from "@/lib/security/http";

// ======================================================
// SETTING FIELDS
// ======================================================

const SETTING_FIELDS = [
  {
    key: "hero_title",
    label: "Judul Hero Landing",
    placeholder: "Jelajahi Destinasi Wisata Terbaik",
    icon: Globe,
    group: "Website",
  },
  {
    key: "hero_subtitle",
    label: "Subjudul Hero",
    placeholder: "Temukan pengalaman wisata terbaik",
    icon: Hash,
    group: "Website",
  },
  {
    key: "contact_email",
    label: "Email Kontak Resmi",
    placeholder: "info@example.com",
    icon: Mail,
    group: "Kontak",
  },
  {
    key: "contact_phone",
    label: "Nomor Telepon",
    placeholder: "08xxxxxxxxxx",
    icon: Phone,
    group: "Kontak",
  },
  {
    key: "whatsapp",
    label: "Nomor WhatsApp (628...)",
    placeholder: "628123456789",
    icon: MessageCircle,
    group: "Kontak",
  },
  {
    key: "instagram",
    label: "Akun Instagram",
    placeholder: "@username",
    icon: Aperture,
    group: "Media Sosial",
  },
  {
    key: "office_address",
    label: "Alamat Kantor / Pengelola",
    placeholder: "Masukkan alamat kantor",
    icon: MapPin,
    group: "Kontak",
  },
];

// ======================================================
// STATISTIC CARD
// ======================================================

type StatCardProps = {
  title: string;
  value: number;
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

export default function AdminSettingsPage() {
  const [categories, setCategories] = useState<Category[]>([]);

  const [newCatName, setNewCatName] = useState("");
  const [newCatSlug, setNewCatSlug] = useState("");

  const [settings, setSettings] = useState<Record<string, string>>({});

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [adding, setAdding] = useState(false);

  const [deletingId, setDeletingId] = useState<number | null>(null);

  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  // ======================================================
  // LOAD ALL DATA
  // ======================================================

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [catRes, setRes] = await Promise.all([
        fetch("/api/admin/categories", {
          cache: "no-store",
        }),
        fetch("/api/admin/settings", {
          cache: "no-store",
        }),
      ]);

      const catData = await parseJsonSafe<{
        items?: Category[];
        message?: string;
      }>(catRes);

      const setData = await parseJsonSafe<{
        settings?: Record<string, string>;
        message?: string;
      }>(setRes);

      if (!catRes.ok) {
        throw new Error(
          catData.data?.message || "Gagal memuat kategori."
        );
      }

      if (!setRes.ok) {
        throw new Error(
          setData.data?.message || "Gagal memuat pengaturan."
        );
      }

      setCategories(catData.data?.items ?? []);
      setSettings(setData.data?.settings ?? {});

    } catch (err) {
      console.error(err);

      setError(
        err instanceof Error
          ? err.message
          : "Gagal memuat data pengaturan."
      );

    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  // ======================================================
  // STATISTICS
  // ======================================================

  const configuredCount = useMemo(
    () =>
      SETTING_FIELDS.filter(
        (field) => (settings[field.key] ?? "").trim() !== ""
      ).length,
    [settings]
  );

  const contactCount = useMemo(
    () =>
      ["contact_email", "contact_phone", "whatsapp", "office_address"]
        .filter((key) => (settings[key] ?? "").trim() !== "")
        .length,
    [settings]
  );

  const socialCount = useMemo(
    () =>
      ["instagram"].filter(
        (key) => (settings[key] ?? "").trim() !== ""
      ).length,
    [settings]
  );

  // ======================================================
  // AUTO GENERATE SLUG
  // ======================================================

  function generateSlug(value: string) {
    return value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");
  }

  // ======================================================
  // ADD CATEGORY
  // ======================================================

  async function handleAddCategory(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError("");
    setMsg("");

    if (!newCatName.trim() || !newCatSlug.trim()) {
      setError("Nama dan slug kategori wajib diisi.");
      return;
    }

    setAdding(true);

    try {
      const res = await fetch("/api/admin/categories", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: newCatName.trim(),
          slug: newCatSlug.trim().toLowerCase(),
        }),
      });

      const { data } = await parseJsonSafe<{
        message?: string;
      }>(res);

      if (!res.ok) {
        throw new Error(
          data?.message || "Gagal menambah kategori."
        );
      }

      setNewCatName("");
      setNewCatSlug("");

      setMsg("Kategori baru berhasil ditambahkan.");

      await loadAll();

    } catch (err) {
      console.error(err);

      setError(
        err instanceof Error
          ? err.message
          : "Gagal menambah kategori."
      );

    } finally {
      setAdding(false);
    }
  }

  // ======================================================
  // DELETE CATEGORY
  // ======================================================

  async function handleDeleteCategory(id: number) {
    if (!confirm("Hapus kategori ini secara permanen?")) {
      return;
    }

    setError("");
    setMsg("");
    setDeletingId(id);

    try {
      const res = await fetch(
        `/api/admin/categories?id=${id}`,
        {
          method: "DELETE",
        }
      );

      const { data } = await parseJsonSafe<{
        message?: string;
      }>(res);

      if (!res.ok) {
        throw new Error(
          data?.message || "Gagal menghapus kategori."
        );
      }

      setMsg("Kategori berhasil dihapus.");

      await loadAll();

    } catch (err) {
      console.error(err);

      setError(
        err instanceof Error
          ? err.message
          : "Gagal menghapus kategori."
      );

    } finally {
      setDeletingId(null);
    }
  }

  // ======================================================
  // SAVE SETTINGS
  // ======================================================

  async function handleSaveSettings(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setSaving(true);
    setError("");
    setMsg("");

    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(settings),
      });

      const { data } = await parseJsonSafe<{
        message?: string;
      }>(res);

      if (!res.ok) {
        throw new Error(
          data?.message || "Gagal menyimpan pengaturan."
        );
      }

      setMsg("Pengaturan situs berhasil disimpan.");

    } catch (err) {
      console.error(err);

      setError(
        err instanceof Error
          ? err.message
          : "Gagal menyimpan pengaturan."
      );

    } finally {
      setSaving(false);
    }
  }

  // ======================================================
  // LOADING
  // ======================================================

  if (loading) {
    return (
      <div className="container-fluid px-0">

        <div className="d-flex flex-column align-items-center justify-content-center py-5">

          <Loader2
            size={30}
            className="text-primary animate-spin mb-3"
          />

          <span className="text-secondary small">
            Memuat pengaturan situs...
          </span>

        </div>

      </div>
    );
  }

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
              Pengaturan Situs
            </span>

          </div>

          <h3 className="fw-bold text-dark mb-1">
            Kategori & Pengaturan Situs
          </h3>

          <p className="text-secondary small mb-0">
            Kelola kategori wisata dan informasi dasar website publik.
          </p>

        </div>

        <button
          type="button"
          onClick={loadAll}
          disabled={loading || saving || adding || deletingId !== null}
          className="btn btn-primary d-inline-flex align-items-center justify-content-center gap-2 shadow-sm"
        >

          <RefreshCw size={16} />

          Refresh Data

        </button>

      </div>

      {/* ================================================
          ALERT
      ================================================= */}

      {error && (
        <div className="alert alert-danger d-flex align-items-center gap-2 py-3 small mb-3">

          <AlertCircle size={17} className="flex-shrink-0" />

          <span>{error}</span>

        </div>
      )}

      {msg && (
        <div className="alert alert-success d-flex align-items-center gap-2 py-3 small mb-3">

          <CheckCircle2 size={17} className="flex-shrink-0" />

          <span>{msg}</span>

        </div>
      )}

      {/* ================================================
          STATISTICS
      ================================================= */}

      <div className="row g-3 mb-4">

        <StatCard
          title="Kategori Wisata"
          value={categories.length}
          description="Total kategori terdaftar"
          color="#f59e0b"
          background="#f59e0b"
          icon={<Tag size={22} />}
        />

        <StatCard
          title="Pengaturan Terisi"
          value={configuredCount}
          description={`Dari ${SETTING_FIELDS.length} field pengaturan`}
          color="#16a34a"
          background="#16a34a"
          icon={<Settings size={22} />}
        />

        <StatCard
          title="Informasi Kontak"
          value={contactCount}
          description="Kontak dan alamat terisi"
          color="#dc2626"
          background="#dc2626"
          icon={<Phone size={22} />}
        />

        <StatCard
          title="Media Sosial"
          value={socialCount}
          description="Akun media sosial terisi"
          color="#06b6d4"
          background="#06b6d4"
          icon={<Share2 size={22} />}
        />

      </div>

      {/* ================================================
          MAIN CONTENT
      ================================================= */}

      <div className="row g-4">

        {/* ================================================
            SITE SETTINGS
        ================================================= */}

        <div className="col-12 col-xl-7">

          <form
            onSubmit={handleSaveSettings}
            className="card border-0 shadow-sm h-100"
          >

            {/* CARD HEADER */}

            <div className="card-header bg-white border-bottom p-3 p-md-4">

              <div className="d-flex align-items-center gap-3">

                <div
                  className="d-flex align-items-center justify-content-center rounded-3 bg-primary-subtle text-primary"
                  style={{
                    width: 42,
                    height: 42,
                  }}
                >
                  <Settings size={21} />
                </div>

                <div>

                  <h5 className="fw-bold text-dark mb-1">
                    Pengaturan Situs
                  </h5>

                  <p className="text-secondary small mb-0">
                    Atur informasi yang ditampilkan pada website publik.
                  </p>

                </div>

              </div>

            </div>

            {/* CARD BODY */}

            <div className="card-body p-3 p-md-4">

              {["Website", "Kontak", "Media Sosial"].map((group) => {

                const fields = SETTING_FIELDS.filter(
                  (field) => field.group === group
                );

                if (fields.length === 0) return null;

                return (
                  <div key={group} className="mb-4">

                    <h6 className="text-secondary fw-bold small text-uppercase mb-3">
                      {group}
                    </h6>

                    <div className="row g-3">

                      {fields.map((field) => {

                        const Icon = field.icon;

                        return (
                          <div
                            key={field.key}
                            className="col-12"
                          >

                            <label
                              htmlFor={field.key}
                              className="form-label text-dark fw-semibold small"
                            >
                              {field.label}
                            </label>

                            <div className="input-group">

                              <span className="input-group-text bg-light">
                                <Icon
                                  size={16}
                                  className="text-secondary"
                                />
                              </span>

                              <input
                                id={field.key}
                                type="text"
                                className="form-control"
                                value={settings[field.key] ?? ""}
                                onChange={(e) =>
                                  setSettings((prev) => ({
                                    ...prev,
                                    [field.key]: e.target.value,
                                  }))
                                }
                                placeholder={field.placeholder}
                              />

                            </div>

                          </div>
                        );

                      })}

                    </div>

                  </div>
                );

              })}

            </div>

            {/* CARD FOOTER */}

            <div className="card-footer bg-white border-top p-3 p-md-4">

              <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3">

                <span className="text-secondary small">
                  Pastikan informasi situs sudah benar.
                </span>

                <button
                  type="submit"
                  disabled={saving}
                  className="btn btn-primary d-inline-flex align-items-center justify-content-center gap-2 px-4"
                >

                  {saving ? (
                    <Loader2
                      size={16}
                      className="animate-spin"
                    />
                  ) : (
                    <Save size={16} />
                  )}

                  {saving
                    ? "Menyimpan..."
                    : "Simpan Pengaturan"}

                </button>

              </div>

            </div>

          </form>

        </div>

        {/* ================================================
            CATEGORIES
        ================================================= */}

        <div className="col-12 col-xl-5">

          <div className="card border-0 shadow-sm h-100">

            {/* CARD HEADER */}

            <div className="card-header bg-white border-bottom p-3 p-md-4">

              <div className="d-flex align-items-center gap-3">

                <div
                  className="d-flex align-items-center justify-content-center rounded-3 bg-info-subtle text-info"
                  style={{
                    width: 42,
                    height: 42,
                  }}
                >
                  <Tag size={21} />
                </div>

                <div>

                  <h5 className="fw-bold text-dark mb-1">
                    Kategori Wisata
                  </h5>

                  <p className="text-secondary small mb-0">
                    Kelola kategori destinasi wisata.
                  </p>

                </div>

              </div>

            </div>

            {/* CARD BODY */}

            <div className="card-body p-3 p-md-4">

              {/* ADD CATEGORY FORM */}

              <form
                onSubmit={handleAddCategory}
                className="mb-4"
              >

                <label className="form-label text-dark fw-semibold small">
                  Tambah Kategori Baru
                </label>

                <div className="d-flex flex-column gap-2">

                  <input
                    required
                    type="text"
                    value={newCatName}
                    onChange={(e) => {
                      const value = e.target.value;

                      setNewCatName(value);
                      setNewCatSlug(generateSlug(value));
                    }}
                    placeholder="Nama kategori wisata"
                    className="form-control form-control-sm"
                  />

                  <div className="input-group input-group-sm">

                    <span className="input-group-text bg-light">
                      <Hash size={14} />
                    </span>

                    <input
                      required
                      type="text"
                      value={newCatSlug}
                      onChange={(e) =>
                        setNewCatSlug(
                          e.target.value
                            .toLowerCase()
                            .replace(/\s+/g, "-")
                        )
                      }
                      placeholder="slug-kategori"
                      className="form-control font-monospace"
                    />

                  </div>

                  <button
                    type="submit"
                    disabled={adding}
                    className="btn btn-primary btn-sm d-flex align-items-center justify-content-center gap-2"
                  >

                    {adding ? (
                      <Loader2
                        size={15}
                        className="animate-spin"
                      />
                    ) : (
                      <Plus size={15} />
                    )}

                    {adding
                      ? "Menambahkan..."
                      : "Tambah Kategori"}

                  </button>

                </div>

              </form>

              <hr className="border-secondary-subtle" />

              {/* CATEGORY LIST HEADER */}

              <div className="d-flex align-items-center justify-content-between mb-3">

                <h6 className="fw-bold text-dark mb-0">
                  Daftar Kategori
                </h6>

                <span className="badge bg-primary-subtle text-primary rounded-pill px-3 py-2">
                  {categories.length} Kategori
                </span>

              </div>

              {/* CATEGORY LIST */}

              {categories.length === 0 ? (

                <div className="text-center py-5">

                  <Tag
                    size={28}
                    className="text-secondary mb-2"
                  />

                  <h6 className="text-dark fw-semibold">
                    Belum Ada Kategori
                  </h6>

                  <p className="text-secondary small mb-0">
                    Tambahkan kategori wisata pertama Anda.
                  </p>

                </div>

              ) : (

                <div className="d-flex flex-column">

                  {categories.map((cat) => (

                    <div
                      key={cat.id}
                      className="d-flex align-items-center justify-content-between gap-3 py-3 border-bottom"
                    >

                      <div className="d-flex align-items-center gap-3 min-w-0">

                        <div
                          className="rounded-3 bg-light text-primary d-flex align-items-center justify-content-center flex-shrink-0"
                          style={{
                            width: 38,
                            height: 38,
                          }}
                        >
                          <Tag size={17} />
                        </div>

                        <div className="min-w-0">

                          <div className="fw-semibold text-dark small text-break">
                            {cat.name}
                          </div>

                          <div
                            className="text-secondary font-monospace"
                            style={{
                              fontSize: 11,
                              overflowWrap: "anywhere",
                            }}
                          >
                            /{cat.slug}
                          </div>

                        </div>

                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          handleDeleteCategory(cat.id)
                        }
                        disabled={deletingId === cat.id}
                        className="btn btn-sm btn-outline-danger d-flex align-items-center justify-content-center flex-shrink-0"
                        style={{
                          width: 34,
                          height: 34,
                        }}
                        title="Hapus Kategori"
                      >

                        {deletingId === cat.id ? (
                          <Loader2
                            size={14}
                            className="animate-spin"
                          />
                        ) : (
                          <Trash2 size={14} />
                        )}

                      </button>

                    </div>

                  ))}

                </div>

              )}

            </div>

            {/* CARD FOOTER */}

            <div className="card-footer bg-white border-top p-3">

              <div className="d-flex align-items-center gap-2 text-secondary small">

                <CheckCircle2
                  size={14}
                  className="text-success"
                />

                Kategori tersimpan di database.

              </div>

            </div>

          </div>

        </div>

      </div>

    </div>
  );
}
