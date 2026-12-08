"use client";

import { useEffect, useState, useCallback } from "react";
import {
  MessageSquare,
  Check,
  Quote,
  Trash2,
  Loader2,
  Save,
} from "lucide-react";
import type { VisitorMessage } from "@/types";
import { parseJsonSafe } from "@/lib/security/http";

export default function AdminMessagesPage() {
  const [items, setItems] = useState<VisitorMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);

  const loadMessages = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/messages", { cache: "no-store" });
      const { data } = await parseJsonSafe<{ items?: VisitorMessage[] }>(res);
      const rows = data?.items ?? [];
      setItems(rows);
      const noteMap: Record<string, string> = {};
      for (const r of rows) noteMap[r.id] = r.admin_note ?? "";
      setNotes(noteMap);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  async function patchMessage(
    id: string,
    payload: Partial<Pick<VisitorMessage, "is_read" | "show_as_testimonial" | "admin_note">>
  ) {
    setSavingId(id);
    try {
      await fetch("/api/admin/messages", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...payload }),
      });
      await loadMessages();
    } finally {
      setSavingId(null);
    }
  }

  async function deleteMessage(id: string) {
    if (!confirm("Hapus pesan ini?")) return;
    await fetch(`/api/admin/messages?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    await loadMessages();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">
          Kelola Pesan & Testimoni
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Baca pesan pengunjung, tandai dibaca, catat balasan admin, dan pilih
          untuk ditampilkan sebagai testimoni di landing page.
        </p>
      </div>

      {loading ? (
        <div className="flex min-h-[240px] items-center justify-center text-slate-400 gap-2">
          <Loader2 className="animate-spin text-blue-400" size={18} />
          Memuat pesan pengunjung…
        </div>
      ) : items.length === 0 ? (
        <div className="glass-panel rounded-3xl p-12 text-center text-sm text-slate-400">
          <MessageSquare size={30} className="mx-auto text-slate-600 mb-2" />
          Belum ada pesan masuk.
        </div>
      ) : (
        <div className="grid gap-4">
          {items.map((msg) => (
            <div
              key={msg.id}
              className={`glass-panel rounded-2xl p-5 space-y-4 border ${
                msg.is_read ? "border-white/10" : "border-blue-500/40"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2.5">
                    <h3 className="font-semibold text-white">{msg.name}</h3>
                    {!msg.is_read && (
                      <span className="rounded-full bg-blue-500/20 px-2.5 py-0.5 text-[10px] font-semibold text-blue-300">
                        Baru
                      </span>
                    )}
                    {msg.show_as_testimonial && (
                      <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                        Testimoni Aktif
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {msg.email || "Tanpa email"} ·{" "}
                    {new Date(msg.created_at).toLocaleString("id-ID")}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={savingId === msg.id}
                    onClick={() =>
                      patchMessage(msg.id, { is_read: !msg.is_read })
                    }
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                      msg.is_read
                        ? "border-white/10 text-slate-400 hover:text-white"
                        : "border-blue-500/30 bg-blue-500/15 text-blue-300"
                    }`}
                  >
                    <Check size={13} />
                    {msg.is_read ? "Tandai Belum Dibaca" : "Tandai Dibaca"}
                  </button>

                  <button
                    type="button"
                    disabled={savingId === msg.id}
                    onClick={() =>
                      patchMessage(msg.id, {
                        show_as_testimonial: !msg.show_as_testimonial,
                      })
                    }
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                      msg.show_as_testimonial
                        ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-300"
                        : "border-white/10 text-slate-300 hover:bg-white/5"
                    }`}
                  >
                    <Quote size={13} />
                    {msg.show_as_testimonial
                      ? "Sembunyikan Testimoni"
                      : "Jadikan Testimoni"}
                  </button>

                  <button
                    type="button"
                    onClick={() => deleteMessage(msg.id)}
                    className="rounded-lg border border-red-500/25 p-1.5 text-red-400 hover:bg-red-500/15"
                    title="Hapus Pesan"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <p className="text-sm text-slate-200 leading-relaxed bg-slate-900/60 rounded-xl p-4 border border-white/5">
                {msg.message}
              </p>

              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  value={notes[msg.id] ?? ""}
                  onChange={(e) =>
                    setNotes((prev) => ({ ...prev, [msg.id]: e.target.value }))
                  }
                  placeholder="Catatan admin / balasan internal..."
                  className="flex-1 rounded-xl border border-white/10 bg-slate-900 px-3.5 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-blue-500"
                />
                <button
                  type="button"
                  disabled={savingId === msg.id}
                  onClick={() =>
                    patchMessage(msg.id, { admin_note: notes[msg.id] ?? "" })
                  }
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-white hover:bg-white/10"
                >
                  <Save size={13} />
                  Simpan Catatan
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
