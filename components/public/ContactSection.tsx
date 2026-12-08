"use client";

import { useState } from "react";
import {
  MessageSquareQuote,
  Send,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import type { VisitorMessage } from "@/types";
import { parseJsonSafe } from "@/lib/security/http";
import TurnstileWidget from "./TurnstileWidget";

export default function ContactSection({
  testimonials,
}: {
  testimonials: Pick<VisitorMessage, "id" | "name" | "message" | "created_at">[];
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");

    setSubmitting(true);
    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          message: message.trim(),
          turnstileToken,
        }),
      });
      const { data } = await parseJsonSafe<{ message?: string }>(res);
      if (!res.ok) {
        setError(data?.message || "Gagal mengirim pesan.");
        return;
      }

      setName("");
      setEmail("");
      setMessage("");
      setSuccess(data?.message || "Pesan Anda berhasil dikirim!");
    } catch {
      setError("Gagal menghubungi server.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="kontak" className="scroll-mt-20 py-24 bg-slate-950">
      <div className="mx-auto max-w-7xl px-5">
        <div className="grid gap-12 lg:grid-cols-2 items-start">
          {/* Testimonials */}
          <div className="space-y-6">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1.5 text-xs font-medium text-emerald-300">
                <MessageSquareQuote size={13} />
                Testimoni Wisatawan
              </span>
              <h2 className="mt-4 text-3xl font-bold text-white">
                Apa kata pengunjung tentang{" "}
                <span className="gradient-text">Smart Router Banten</span>
              </h2>
            </div>

            <div className="grid gap-4">
              {testimonials.length === 0 ? (
                <div className="glass-panel rounded-2xl p-6 text-sm text-slate-400">
                  Belum ada testimoni yang ditampilkan. Kirim masukan Anda di
                  formulir di samping!
                </div>
              ) : (
                testimonials.map((t) => (
                  <div
                    key={t.id}
                    className="card-3d glass-panel rounded-2xl p-5 space-y-3"
                  >
                    <p className="text-sm text-slate-300 leading-6 italic">
                      &ldquo;{t.message}&rdquo;
                    </p>
                    <div className="flex items-center justify-between text-xs text-slate-400 border-t border-white/5 pt-3">
                      <span className="font-semibold text-white">{t.name}</span>
                      <span>
                        {new Date(t.created_at).toLocaleDateString("id-ID", {
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Contact / Visitor Message Form */}
          <form
            onSubmit={handleSubmit}
            className="glass-panel rounded-3xl p-7 space-y-5 shadow-2xl"
          >
            <div>
              <h3 className="text-xl font-bold text-white">
                Kirim Pesan & Masukan
              </h3>
              <p className="mt-1 text-sm text-slate-400">
                Punya pertanyaan atau saran wisata Banten? Hubungi tim kami.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Nama Lengkap *
                </label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  placeholder="Nama Anda"
                  className="w-full rounded-xl border border-white/10 bg-slate-900 px-3.5 py-3 text-sm text-white placeholder-slate-500 outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Email (Opsional)
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="email@contoh.com"
                  className="w-full rounded-xl border border-white/10 bg-slate-900 px-3.5 py-3 text-sm text-white placeholder-slate-500 outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Pesan *
              </label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
                rows={4}
                placeholder="Tulis pesan, saran destinasi, atau testimoni perjalanan Anda..."
                className="w-full rounded-xl border border-white/10 bg-slate-900 px-3.5 py-3 text-sm text-white placeholder-slate-500 outline-none focus:border-blue-500"
              />
            </div>

            <TurnstileWidget onToken={setTurnstileToken} />

            {error && (
              <div className="flex items-center gap-2 rounded-xl border border-red-500/25 bg-red-500/10 p-3 text-xs text-red-300">
                <AlertCircle size={14} className="shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-3 text-xs text-emerald-300">
                <CheckCircle2 size={14} className="shrink-0" />
                <span>{success}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-3.5 text-sm font-semibold text-white btn-3d disabled:opacity-50"
            >
              {submitting ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Send size={16} />
              )}
              Kirim Pesan
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
