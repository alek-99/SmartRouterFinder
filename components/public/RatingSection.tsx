"use client";

import { useState } from "react";
import { Star, Send, Loader2, CheckCircle2, AlertCircle, User } from "lucide-react";
import type { Rating } from "@/types";
import { parseJsonSafe } from "@/lib/security/http";
import TurnstileWidget from "./TurnstileWidget";

interface RatingSectionProps {
  destinationId: string;
  initialRatings: Rating[];
  initialAvg: number | null;
  initialTotal: number;
}

export default function RatingSection({
  destinationId,
  initialRatings,
  initialAvg,
  initialTotal,
}: RatingSectionProps) {
  const [ratings, setRatings] = useState<Rating[]>(initialRatings);
  const [avg, setAvg] = useState<number | null>(initialAvg);
  const [total, setTotal] = useState<number>(initialTotal);

  const [visitorName, setVisitorName] = useState("");
  const [stars, setStars] = useState(5);
  const [hoverStar, setHoverStar] = useState(0);
  const [review, setReview] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (visitorName.trim().length < 2) {
      setError("Nama minimal 2 karakter.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/ratings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          destination_id: destinationId,
          visitor_name: visitorName.trim(),
          stars,
          review: review.trim(),
          turnstileToken,
        }),
      });

      const { data } = await parseJsonSafe<{
        message?: string;
        rating?: Rating;
      }>(res);

      if (!res.ok) {
        setError(data?.message || "Gagal mengirim rating.");
        return;
      }

      if (data?.rating) {
        const nextRatings = [data.rating, ...ratings];
        setRatings(nextRatings);
        const newTotal = total + 1;
        const sum = nextRatings.reduce((acc, r) => acc + r.stars, 0);
        setTotal(newTotal);
        setAvg(Math.round((sum / nextRatings.length) * 10) / 10);
      }

      setVisitorName("");
      setReview("");
      setStars(5);
      setSuccess(data?.message || "Terima kasih atas ulasan Anda!");
    } catch {
      setError("Terjadi kesalahan saat mengirim ulasan.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="grid gap-8 lg:grid-cols-[1fr_400px]">
      {/* Ratings List */}
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-white">
              Rating & Ulasan Pengunjung
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Pengalaman wisatawan yang telah berkunjung
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-2xl border border-amber-500/25 bg-amber-500/10 px-4 py-2.5">
            <Star size={18} className="fill-amber-400 text-amber-400" />
            <span className="text-xl font-bold text-white">
              {avg ? avg.toFixed(1) : "0.0"}
            </span>
            <span className="text-xs text-slate-400">({total} ulasan)</span>
          </div>
        </div>

        {ratings.length === 0 ? (
          <div className="glass-panel rounded-2xl p-8 text-center text-sm text-slate-400">
            Belum ada ulasan. Jadilah yang pertama memberikan penilaian!
          </div>
        ) : (
          <div className="space-y-3">
            {ratings.map((item) => (
              <div
                key={item.id}
                className="glass-panel rounded-2xl p-5 space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-500/15 text-blue-300">
                      <User size={14} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">
                        {item.visitor_name || "Pengunjung"}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {new Date(item.created_at).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        size={14}
                        className={
                          s <= item.stars
                            ? "fill-amber-400 text-amber-400"
                            : "text-slate-700"
                        }
                      />
                    ))}
                  </div>
                </div>
                {item.review && (
                  <p className="text-sm text-slate-300 leading-relaxed">
                    {item.review}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Submit Rating Form */}
      <form
        onSubmit={handleSubmit}
        className="glass-panel rounded-3xl p-6 space-y-4 h-fit"
      >
        <h3 className="text-lg font-bold text-white">Beri Penilaian</h3>
        <p className="text-xs text-slate-400">
          Tanpa perlu login. Ulasan membantu wisatawan lain.
        </p>

        <div>
          <label className="block text-xs font-medium text-slate-300 mb-2">
            Rating Bintang
          </label>
          <div className="flex items-center gap-2">
            {[1, 2, 3, 4, 5].map((s) => (
              <button
                key={s}
                type="button"
                onMouseEnter={() => setHoverStar(s)}
                onMouseLeave={() => setHoverStar(0)}
                onClick={() => setStars(s)}
                className="p-1 transition-transform hover:scale-110"
                aria-label={`Beri ${s} bintang`}
              >
                <Star
                  size={24}
                  className={
                    s <= (hoverStar || stars)
                      ? "fill-amber-400 text-amber-400"
                      : "text-slate-600"
                  }
                />
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1.5">
            Nama Anda
          </label>
          <input
            value={visitorName}
            onChange={(e) => setVisitorName(e.target.value)}
            required
            placeholder="Contoh: Andi Wijaya"
            className="w-full rounded-xl border border-white/10 bg-slate-900 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-blue-500"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1.5">
            Ulasan Singkat (Opsional)
          </label>
          <textarea
            value={review}
            onChange={(e) => setReview(e.target.value)}
            rows={3}
            placeholder="Bagikan pengalaman perjalanan Anda..."
            className="w-full rounded-xl border border-white/10 bg-slate-900 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-blue-500"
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
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-3 text-sm font-semibold text-white btn-3d disabled:opacity-50"
        >
          {submitting ? (
            <Loader2 size={15} className="animate-spin" />
          ) : (
            <Send size={15} />
          )}
          Kirim Ulasan
        </button>
      </form>
    </section>
  );
}
