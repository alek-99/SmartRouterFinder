"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Settings,
  Plus,
  Trash2,
  Save,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Tag,
} from "lucide-react";
import type { Category } from "@/types";
import { parseJsonSafe } from "@/lib/security/http";

const SETTING_FIELDS = [
  { key: "hero_title", label: "Judul Hero Landing" },
  { key: "hero_subtitle", label: "Subjudul Hero" },
  { key: "contact_email", label: "Email Kontak Resmi" },
  { key: "contact_phone", label: "Nomor Telepon" },
  { key: "whatsapp", label: "Nomor WhatsApp (628...)" },
  { key: "instagram", label: "Akun Instagram" },
  { key: "office_address", label: "Alamat Kantor / Pengelola" },
];

export default function AdminSettingsPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [newCatName, setNewCatName] = useState("");
  const [newCatSlug, setNewCatSlug] = useState("");

  const [settings, setSettings] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [catRes, setRes] = await Promise.all([
        fetch("/api/admin/categories", { cache: "no-store" }),
        fetch("/api/admin/settings", { cache: "no-store" }),
      ]);
      const catData = await parseJsonSafe<{ items?: Category[] }>(catRes);
      const setData = await parseJsonSafe<{ settings?: Record<string, string> }>(
        setRes
      );
      setCategories(catData.data?.items ?? []);
      setSettings(setData.data?.settings ?? {});
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  async function handleAddCategory(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMsg("");
    const res = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newCatName.trim(),
        slug: newCatSlug.trim().toLowerCase(),
      }),
    });
    const { data } = await parseJsonSafe<{ message?: string }>(res);
    if (!res.ok) {
      setError(data?.message || "Gagal menambah kategori.");
      return;
    }
    setNewCatName("");
    setNewCatSlug("");
    setMsg("Kategori baru ditambahkan.");
    await loadAll();
  }

  async function handleDeleteCategory(id: number) {
    if (!confirm("Hapus kategori ini?")) return;
    await fetch(`/api/admin/categories?id=${id}`, { method: "DELETE" });
    await loadAll();
  }

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setMsg("");
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const { data } = await parseJsonSafe<{ message?: string }>(res);
      if (!res.ok) {
        setError(data?.message || "Gagal menyimpan pengaturan.");
        return;
      }
      setMsg("Pengaturan situs berhasil disimpan.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[260px] items-center justify-center text-slate-400 gap-2">
        <Loader2 className="animate-spin text-blue-400" size={18} />
        Memuat pengaturan…
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">
          Kategori & Pengaturan Situs
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Kelola kategori wisata dan informasi dasar website publik
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-500/25 bg-red-500/10 p-3 text-xs text-red-300">
          <AlertCircle size={15} /> {error}
        </div>
      )}
      {msg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-3 text-xs text-emerald-300">
          <CheckCircle2 size={15} /> {msg}
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Site Settings */}
        <form
          onSubmit={handleSaveSettings}
          className="glass-panel rounded-3xl p-6 space-y-4"
        >
          <div className="flex items-center gap-2.5 pb-3 border-b border-white/10">
            <Settings size={18} className="text-blue-400" />
            <h2 className="font-bold text-white">Pengaturan Situs</h2>
          </div>

          {SETTING_FIELDS.map((f) => (
            <div key={f.key}>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                {f.label}
              </label>
              <input
                value={settings[f.key] ?? ""}
                onChange={(e) =>
                  setSettings((prev) => ({ ...prev, [f.key]: e.target.value }))
                }
                className="w-full rounded-xl border border-white/10 bg-slate-900 px-3.5 py-2.5 text-sm text-white outline-none focus:border-blue-500"
              />
            </div>
          ))}

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-3 text-sm font-semibold text-white btn-3d disabled:opacity-50"
          >
            {saving ? (
              <Loader2 size={15} className="animate-spin" />
            ) : (
              <Save size={15} />
            )}
            Simpan Pengaturan
          </button>
        </form>

        {/* Categories */}
        <div className="glass-panel rounded-3xl p-6 space-y-5 h-fit">
          <div className="flex items-center gap-2.5 pb-3 border-b border-white/10">
            <Tag size={18} className="text-cyan-400" />
            <h2 className="font-bold text-white">Kategori Wisata</h2>
          </div>

          <form onSubmit={handleAddCategory} className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
            <input
              required
              value={newCatName}
              onChange={(e) => {
                const v = e.target.value;
                setNewCatName(v);
                setNewCatSlug(
                  v
                    .toLowerCase()
                    .trim()
                    .replace(/[^a-z0-9\s-]/g, "")
                    .replace(/\s+/g, "-")
                );
              }}
              placeholder="Nama kategori"
              className="rounded-xl border border-white/10 bg-slate-900 px-3 py-2 text-xs text-white outline-none focus:border-blue-500"
            />
            <input
              required
              value={newCatSlug}
              onChange={(e) => setNewCatSlug(e.target.value)}
              placeholder="slug-kategori"
              className="rounded-xl border border-white/10 bg-slate-900 px-3 py-2 text-xs font-mono text-white outline-none focus:border-blue-500"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-500"
            >
              <Plus size={14} /> Tambah
            </button>
          </form>

          <div className="divide-y divide-white/5 border-t border-white/10">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="flex items-center justify-between py-3 text-sm"
              >
                <div>
                  <p className="font-medium text-white">{cat.name}</p>
                  <p className="text-xs font-mono text-slate-500">/{cat.slug}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteCategory(cat.id)}
                  className="rounded-lg border border-red-500/20 p-1.5 text-red-400 hover:bg-red-500/15"
                  title="Hapus Kategori"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
