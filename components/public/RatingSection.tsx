
"use client";

import { useState } from "react";
import {
  Star,
  Send,
  Loader2,
  CheckCircle2,
  AlertCircle,
  User,
  MessageSquare,
} from "lucide-react";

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
  const [total, setTotal] = useState(initialTotal);

  const [visitorName, setVisitorName] = useState("");
  const [stars, setStars] = useState(5);
  const [hoverStar, setHoverStar] = useState(0);
  const [review, setReview] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (visitorName.trim().length < 2) {
      setError("Nama minimal 2 karakter.");
      return;
    }

    if (!turnstileToken) {
      setError("Silakan selesaikan verifikasi terlebih dahulu.");
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch("/api/ratings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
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
        const newTotal = total + 1;
        const sum = nextRatings.reduce(
          (acc, item) => acc + item.stars,
          0
        );

        setRatings(nextRatings);
        setTotal(newTotal);
        setAvg(
          Math.round((sum / nextRatings.length) * 10) / 10
        );
      }

      setVisitorName("");
      setReview("");
      setStars(5);
      setHoverStar(0);
      setTurnstileToken("");

      setSuccess(
        data?.message || "Terima kasih atas ulasan Anda!"
      );
    } catch {
      setError("Terjadi kesalahan saat mengirim ulasan.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="rating-section py-4 py-lg-5">
      <div className="container-fluid px-0">
        <div className="row g-4 g-xl-5">

          {/* DAFTAR ULASAN */}
          <div className="col-lg-7">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
              <div>
                <span className="rating-eyebrow">
                  TESTIMONI PENGUNJUNG
                </span>

                <h2 className="rating-title mt-2 mb-1">
                  Rating & Ulasan
                </h2>

                <p className="text-secondary mb-0 small">
                  Pengalaman wisatawan yang telah berkunjung.
                </p>
              </div>

              {/* SUMMARY */}
              <div className="rating-summary">
                <div className="d-flex align-items-center gap-2">
                  <Star
                    size={25}
                    fill="currentColor"
                    className="text-warning"
                  />

                  <span className="rating-average">
                    {avg !== null ? avg.toFixed(1) : "0.0"}
                  </span>
                </div>

                <div className="small text-secondary mt-1">
                  dari {total} ulasan
                </div>
              </div>
            </div>

            {/* RATING LIST */}
            {ratings.length === 0 ? (
              <div className="rating-empty text-center p-5">
                <div className="rating-empty-icon mx-auto mb-3">
                  <MessageSquare size={25} />
                </div>

                <h6 className="fw-bold mb-2">
                  Belum Ada Ulasan
                </h6>

                <p className="text-secondary small mb-0">
                  Jadilah pengunjung pertama yang memberikan
                  penilaian untuk destinasi ini.
                </p>
              </div>
            ) : (
              <div className="d-flex flex-column gap-3">
                {ratings.map((item) => (
                  <article
                    key={item.id}
                    className="rating-item"
                  >
                    <div className="d-flex justify-content-between align-items-start gap-3">
                      <div className="d-flex align-items-center gap-3">
                        <div className="rating-avatar">
                          <User size={19} />
                        </div>

                        <div>
                          <h6 className="fw-semibold mb-1">
                            {item.visitor_name || "Pengunjung"}
                          </h6>

                          <span className="small text-secondary">
                            {new Date(
                              item.created_at
                            ).toLocaleDateString("id-ID", {
                              day: "numeric",
                              month: "long",
                              year: "numeric",
                            })}
                          </span>
                        </div>
                      </div>

                      <div className="rating-stars d-flex gap-1">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            size={15}
                            fill={
                              s <= item.stars
                                ? "currentColor"
                                : "none"
                            }
                            className={
                              s <= item.stars
                                ? "text-warning"
                                : "text-body-tertiary"
                            }
                          />
                        ))}
                      </div>
                    </div>

                    {item.review && (
                      <p className="rating-review mb-0 mt-3">
                        {item.review}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            )}
          </div>

          {/* FORM ULASAN */}
          <div className="col-lg-5">
            <div className="rating-form-card">
              <div className="mb-4">
                <span className="rating-eyebrow">
                  BAGIKAN PENGALAMAN
                </span>

                <h4 className="fw-bold mt-2 mb-2">
                  Beri Penilaian Anda
                </h4>

                <p className="text-secondary small mb-0">
                  Ceritakan pengalaman Anda dan bantu wisatawan
                  lain menemukan destinasi terbaik.
                </p>
              </div>

              <form onSubmit={handleSubmit}>
                {/* STAR INPUT */}
                <div className="mb-4">
                  <label className="form-label fw-semibold small">
                    Rating Bintang
                  </label>

                  <div className="d-flex align-items-center gap-2">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onMouseEnter={() => setHoverStar(s)}
                        onMouseLeave={() => setHoverStar(0)}
                        onFocus={() => setHoverStar(s)}
                        onBlur={() => setHoverStar(0)}
                        onClick={() => setStars(s)}
                        className="rating-star-button"
                        aria-label={`Beri ${s} bintang`}
                        aria-pressed={stars === s}
                      >
                        <Star
                          size={29}
                          fill={
                            s <= (hoverStar || stars)
                              ? "currentColor"
                              : "none"
                          }
                          className={
                            s <= (hoverStar || stars)
                              ? "text-warning"
                              : "text-body-tertiary"
                          }
                        />
                      </button>
                    ))}

                    <span className="small text-secondary ms-2">
                      {stars}/5
                    </span>
                  </div>
                </div>

                {/* NAME */}
                <div className="mb-3">
                  <label className="form-label fw-semibold small">
                    Nama Anda
                  </label>

                  <input
                    type="text"
                    value={visitorName}
                    onChange={(e) =>
                      setVisitorName(e.target.value)
                    }
                    required
                    minLength={2}
                    maxLength={100}
                    placeholder="Masukkan nama Anda"
                    className="form-control rating-input"
                  />
                </div>

                {/* REVIEW */}
                <div className="mb-4">
                  <label className="form-label fw-semibold small">
                    Ulasan Anda
                    <span className="text-secondary fw-normal ms-1">
                      (Opsional)
                    </span>
                  </label>

                  <textarea
                    value={review}
                    onChange={(e) =>
                      setReview(e.target.value)
                    }
                    rows={4}
                    maxLength={2000}
                    placeholder="Bagikan pengalaman perjalanan Anda..."
                    className="form-control rating-input"
                  />
                </div>

                {/* TURNSTILE */}
                <div className="mb-3">
                  <TurnstileWidget
                    onToken={setTurnstileToken}
                  />
                </div>

                {/* ERROR */}
                {error && (
                  <div className="alert alert-danger d-flex align-items-start gap-2 small py-2">
                    <AlertCircle size={17} className="flex-shrink-0 mt-1" />
                    <span>{error}</span>
                  </div>
                )}

                {/* SUCCESS */}
                {success && (
                  <div className="alert alert-success d-flex align-items-start gap-2 small py-2">
                    <CheckCircle2
                      size={17}
                      className="flex-shrink-0 mt-1"
                    />
                    <span>{success}</span>
                  </div>
                )}

                {/* SUBMIT */}
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn btn-primary rating-submit w-100 d-flex align-items-center justify-content-center gap-2"
                >
                  {submitting ? (
                    <>
                      <Loader2
                        size={17}
                        className="spin-animation"
                      />
                      Mengirim...
                    </>
                  ) : (
                    <>
                      <Send size={16} />
                      Kirim Ulasan
                    </>
                  )}
                </button>

                <p className="text-center text-secondary small mt-3 mb-0">
                  <i className="bi bi-shield-check me-1" />
                  Tidak perlu login untuk memberikan ulasan.
                </p>
              </form>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .rating-section {
          color: #172b4d;
        }

        .rating-eyebrow {
          color: #2878c7;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1.5px;
        }

        .rating-title {
          font-size: clamp(1.5rem, 3vw, 2rem);
          font-weight: 800;
          letter-spacing: -0.7px;
          color: #172b4d;
        }

        .rating-summary {
          background: #fff;
          border: 1px solid #e8edf3;
          border-radius: 14px;
          padding: 13px 18px;
          min-width: 130px;
        }

        .rating-average {
          font-size: 27px;
          line-height: 1;
          font-weight: 800;
          color: #172b4d;
        }

        .rating-item {
          background: #fff;
          border: 1px solid #e9edf2;
          border-radius: 15px;
          padding: 20px;
          transition: border-color 0.2s, transform 0.2s;
        }

        .rating-item:hover {
          border-color: #cbdced;
          transform: translateY(-2px);
        }

        .rating-avatar {
          width: 43px;
          height: 43px;
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          color: #2878c7;
          background: #edf5fd;
        }

        .rating-review {
          color: #526174;
          font-size: 13px;
          line-height: 1.8;
          white-space: pre-wrap;
          overflow-wrap: anywhere;
        }

        .rating-empty {
          background: #fff;
          border: 1px dashed #dce4ed;
          border-radius: 16px;
        }

        .rating-empty-icon {
          width: 55px;
          height: 55px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 16px;
          background: #edf5fd;
          color: #2878c7;
        }

        .rating-form-card {
          background: #fff;
          border: 1px solid #e8edf3;
          border-radius: 20px;
          padding: 26px;
          box-shadow: 0 8px 30px rgba(25, 50, 80, 0.045);
        }

        .rating-input {
          border: 1px solid #e1e7ef;
          border-radius: 10px;
          padding: 11px 13px;
          font-size: 13px;
          background: #fff;
          color: #26364a;
          box-shadow: none !important;
        }

        .rating-input:focus {
          border-color: #3986ce;
          box-shadow: 0 0 0 3px rgba(57, 134, 206, 0.1) !important;
        }

        .rating-input::placeholder {
          color: #a1acba;
        }

        .rating-star-button {
          border: 0;
          background: transparent;
          padding: 2px;
          cursor: pointer;
          transition: transform 0.2s;
        }

        .rating-star-button:hover {
          transform: scale(1.15);
        }

        .rating-submit {
          padding: 12px;
          border-radius: 10px;
          font-size: 13px;
          font-weight: 700;
          background: #2878c7;
          border-color: #2878c7;
          transition: all 0.2s;
        }

        .rating-submit:hover {
          background: #1d65ab;
          border-color: #1d65ab;
          transform: translateY(-1px);
        }

        .rating-submit:disabled {
          opacity: 0.65;
          transform: none;
        }

        .spin-animation {
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }

        @media (max-width: 575.98px) {
          .rating-form-card {
            padding: 20px;
            border-radius: 16px;
          }

          .rating-item {
            padding: 16px;
          }

          .rating-summary {
            width: 100%;
          }
        }
      `}</style>
    </section>
  );
}
