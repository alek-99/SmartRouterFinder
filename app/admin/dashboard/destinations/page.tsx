"use client";

import { useEffect, useState, useCallback } from "react";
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
} from "lucide-react";
import type { Category, Destination } from "@/types";
import { parseJsonSafe } from "@/lib/security/http";

const LocationPickerMap = dynamic(
  () => import("@/components/maps/LocationPickerMap"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full items-center justify-center bg-slate-900 text-xs text-slate-400">
        Memuat peta pemilih koordinat…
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

  // Modal Form State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [destRes, catRes] = await Promise.all([
        fetch("/api/admin/destinations", { cache: "no-store" }),
        fetch("/api/admin/categories", { cache: "no-store" }),
      ]);
      const destParsed = await parseJsonSafe<{ items?: Destination[]; message?: string }>(destRes);
      const catParsed = await parseJsonSafe<{ items?: Category[] }>(catRes);

      if (!destRes.ok) {
        setError(destParsed.data?.message || "Gagal memuat destinasi.");
      } else {
        setItems(destParsed.data?.items ?? []);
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

  function openCreate() {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      category_id: categories[0] ? String(categories[0].id) : "",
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
      category_id: item.category_id ? String(item.category_id) : "",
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

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const { data } = await parseJsonSafe<{ url?: string; message?: string }>(res);
      if (!res.ok || !data?.url) {
        setError(data?.message || "Gagal mengunggah foto.");
      } else {
        setForm((prev) => ({ ...prev, cover_url: data.url! }));
      }
    } catch {
      setError("Gagal mengunggah foto.");
    } finally {
      setUploading(false);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    const payload = {
      name: form.name.trim(),
      slug: form.slug.trim() || toSlug(form.name),
      description: form.description.trim() || null,
      category_id: form.category_id ? Number(form.category_id) : null,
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
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const { data } = await parseJsonSafe<{ message?: string }>(res);
      if (!res.ok) {
        setError(data?.message || "Gagal menyimpan data destinasi.");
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

  async function handleDelete(id: string, name: string) {
    if (!confirm(`Hapus destinasi "${name}"?`)) return;
    setError("");
    setSuccess("");
    try {
      const res = await fetch(`/api/admin/destinations/${id}`, {
        method: "DELETE",
      });
      const { data } = await parseJsonSafe<{ message?: string }>(res);
      if (!res.ok) {
        setError(data?.message || "Gagal menghapus destinasi.");
        return;
      }
      setSuccess(`Destinasi "${name}" dihapus.`);
      await loadData();
    } catch {
      setError("Gagal menghapus destinasi.");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Kelola Destinasi Wisata
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            CRUD titik destinasi wisata Banten beserta peta pemilih koordinat
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-2.5 text-sm font-semibold text-white btn-3d"
        >
          <Plus size={16} />
          Tambah Wisata
        </button>
      </div>

      {error && !modalOpen && (
        <div className="flex items-center gap-2 rounded-xl border border-red-500/25 bg-red-500/10 p-3.5 text-xs text-red-300">
          <AlertCircle size={15} /> {error}
        </div>
      )}
      {success && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-3.5 text-xs text-emerald-300">
          <CheckCircle2 size={15} /> {success}
        </div>
      )}

      {loading ? (
        <div className="flex min-h-[260px] items-center justify-center text-slate-400 gap-2">
          <Loader2 className="animate-spin text-blue-400" size={18} />
          Memuat data destinasi…
        </div>
      ) : items.length === 0 ? (
        <div className="glass-panel rounded-3xl p-12 text-center text-sm text-slate-400">
          Belum ada destinasi wisata. Klik &ldquo;Tambah Wisata&rdquo; untuk
          memulai.
        </div>
      ) : (
        <div className="glass-panel rounded-3xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-white/10 bg-white/3 text-xs uppercase text-slate-400">
                <tr>
                  <th className="px-5 py-3.5">Wisata</th>
                  <th className="px-5 py-3.5">Kategori</th>
                  <th className="px-5 py-3.5">Kab/Kota</th>
                  <th className="px-5 py-3.5">Koordinat</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {items.map((item) => (
                  <tr key={item.id} className="hover:bg-white/3">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-11 w-14 rounded-lg overflow-hidden bg-slate-800 shrink-0">
                          {item.cover_url ? (
                            <img
                              src={item.cover_url}
                              alt={item.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-slate-600">
                              <MapPin size={14} />
                            </div>
                          )}
                        </div>
                        <div>
                          <p className="font-semibold text-white">{item.name}</p>
                          <p className="text-xs text-slate-500">/{item.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-xs text-cyan-300">
                      {item.category?.name || "-"}
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-300">
                      {item.city || "-"}
                    </td>
                    <td className="px-5 py-4 text-xs font-mono text-slate-400">
                      {item.latitude.toFixed(4)}, {item.longitude.toFixed(4)}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium ${
                          item.is_published
                            ? "bg-emerald-500/15 text-emerald-300"
                            : "bg-slate-700/60 text-slate-400"
                        }`}
                      >
                        {item.is_published ? (
                          <>
                            <Eye size={11} /> Publik
                          </>
                        ) : (
                          <>
                            <EyeOff size={11} /> Draf
                          </>
                        )}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(item)}
                          className="rounded-lg border border-white/10 p-2 text-slate-300 hover:bg-white/10 hover:text-white"
                          title="Edit"
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item.id, item.name)}
                          className="rounded-lg border border-red-500/20 p-2 text-red-400 hover:bg-red-500/15"
                          title="Hapus"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal Create / Edit */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-white/15 bg-slate-900 p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h2 className="text-lg font-bold text-white">
                {editingId ? "Edit Destinasi Wisata" : "Tambah Destinasi Baru"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            {error && (
              <div className="rounded-xl border border-red-500/25 bg-red-500/10 p-3 text-xs text-red-300">
                {error}
              </div>
            )}

            <form onSubmit={handleSave} className="grid gap-6 lg:grid-cols-2">
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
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
                        slug: editingId ? prev.slug : toSlug(val),
                      }));
                    }}
                    className="w-full rounded-xl border border-white/10 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-blue-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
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
                      className="w-full rounded-xl border border-white/10 bg-slate-950 px-3.5 py-2.5 text-sm text-white font-mono outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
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
                      className="w-full rounded-xl border border-white/10 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-blue-500"
                    >
                      <option value="">Tanpa Kategori</option>
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Kabupaten / Kota
                    </label>
                    <input
                      value={form.city}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, city: e.target.value }))
                      }
                      placeholder="Kabupaten Lebak"
                      className="w-full rounded-xl border border-white/10 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Jam Buka
                    </label>
                    <input
                      value={form.open_hours}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          open_hours: e.target.value,
                        }))
                      }
                      placeholder="07:00 - 17:00 WIB"
                      className="w-full rounded-xl border border-white/10 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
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
                    className="w-full rounded-xl border border-white/10 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Alamat Lengkap
                  </label>
                  <input
                    value={form.address}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, address: e.target.value }))
                    }
                    className="w-full rounded-xl border border-white/10 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Deskripsi
                  </label>
                  <textarea
                    rows={4}
                    value={form.description}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        description: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-white/10 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Right Column: Map Picker + Photo Upload */}
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Pilih Koordinat di Peta (Klik Peta) *
                  </label>
                  <div className="h-56 overflow-hidden rounded-2xl border border-white/10">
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

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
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
                      className="w-full rounded-xl border border-white/10 bg-slate-950 px-3.5 py-2 text-xs font-mono text-white outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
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
                      className="w-full rounded-xl border border-white/10 bg-slate-950 px-3.5 py-2 text-xs font-mono text-white outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Foto Sampul (URL atau Upload Supabase Storage)
                  </label>
                  <div className="flex gap-2">
                    <input
                      value={form.cover_url}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          cover_url: e.target.value,
                        }))
                      }
                      placeholder="https://..."
                      className="flex-1 rounded-xl border border-white/10 bg-slate-950 px-3 py-2 text-xs text-white outline-none focus:border-blue-500"
                    />
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-blue-500/30 bg-blue-500/15 px-3 py-2 text-xs font-medium text-blue-300 hover:bg-blue-500/25">
                      {uploading ? (
                        <Loader2 size={13} className="animate-spin" />
                      ) : (
                        <Upload size={13} />
                      )}
                      Upload
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleFileUpload}
                      />
                    </label>
                  </div>
                </div>

                <label className="flex items-center gap-2.5 text-sm text-slate-300 pt-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_published}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        is_published: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 rounded accent-blue-600"
                  />
                  Publikasikan destinasi di halaman publik
                </label>

                <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="rounded-xl border border-white/10 px-4 py-2.5 text-sm text-slate-300 hover:bg-white/5"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-2.5 text-sm font-semibold text-white btn-3d disabled:opacity-50"
                  >
                    {saving && <Loader2 size={14} className="animate-spin" />}
                    {editingId ? "Simpan Perubahan" : "Simpan Destinasi"}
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
