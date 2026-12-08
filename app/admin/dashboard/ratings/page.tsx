"use client";

import { useEffect, useState, useCallback } from "react";
import { Star, Eye, EyeOff, Trash2, Loader2 } from "lucide-react";
import type { Rating } from "@/types";
import { parseJsonSafe } from "@/lib/security/http";

export default function AdminRatingsPage() {
  const [items, setItems] = useState<Rating[]>([]);
  const [loading, setLoading] = useState(true);

  const loadRatings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/ratings", { cache: "no-store" });
      const { data } = await parseJsonSafe<{ items?: Rating[] }>(res);
      setItems(data?.items ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRatings();
  }, [loadRatings]);

  async function toggleVisible(id: string, current: boolean) {
    await fetch(`/api/admin/ratings/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_visible: !current }),
    });
    await loadRatings();
  }

  async function deleteRating(id: string) {
    if (!confirm("Hapus rating ini secara permanen?")) return;
    await fetch(`/api/admin/ratings/${id}`, { method: "DELETE" });
    await loadRatings();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Moderasi Rating</h1>
        <p className="text-sm text-slate-400 mt-1">
          Sembunyikan atau hapus ulasan pengunjung yang tidak pantas
        </p>
      </div>

      {loading ? (
        <div className="flex min-h-[240px] items-center justify-center text-slate-400 gap-2">
          <Loader2 className="animate-spin text-blue-400" size={18} />
          Memuat ulasan…
        </div>
      ) : items.length === 0 ? (
        <div className="glass-panel rounded-3xl p-12 text-center text-sm text-slate-400">
          <Star size={30} className="mx-auto text-slate-600 mb-2" />
          Belum ada rating dari pengunjung.
        </div>
      ) : (
        <div className="grid gap-4">
          {items.map((r) => (
            <div
              key={r.id}
              className={`glass-panel rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border ${
                r.is_visible ? "border-white/10" : "border-amber-500/30 opacity-75"
              }`}
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-semibold text-white text-sm">
                    {r.visitor_name || "Pengunjung"}
                  </span>
                  <span className="text-xs text-cyan-400">
                    • {r.destination_name}
                  </span>
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        size={13}
                        className={
                          s <= r.stars
                            ? "fill-amber-400 text-amber-400"
                            : "text-slate-700"
                        }
                      />
                    ))}
                  </div>
                </div>
                {r.review && (
                  <p className="text-sm text-slate-300">{r.review}</p>
                )}
                <p className="text-[11px] text-slate-500">
                  {new Date(r.created_at).toLocaleString("id-ID")}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => toggleVisible(r.id, r.is_visible)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium ${
                    r.is_visible
                      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                      : "border-amber-500/30 bg-amber-500/10 text-amber-300"
                  }`}
                >
                  {r.is_visible ? (
                    <>
                      <Eye size={13} /> Tampil
                    </>
                  ) : (
                    <>
                      <EyeOff size={13} /> Disembunyikan
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => deleteRating(r.id)}
                  className="rounded-lg border border-red-500/25 p-1.5 text-red-400 hover:bg-red-500/15"
                  title="Hapus Rating"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
