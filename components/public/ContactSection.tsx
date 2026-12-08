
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
  testimonials: Pick<
    VisitorMessage,
    "id" | "name" | "message" | "created_at"
  >[];
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!turnstileToken) {
      setError("Silakan selesaikan verifikasi keamanan terlebih dahulu.");
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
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
      setTurnstileToken("");

      setSuccess(data?.message || "Pesan Anda berhasil dikirim!");
    } catch {
      setError("Gagal menghubungi server. Silakan coba kembali.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="kontak" className="contact-section py-5 py-lg-6">
      <div className="container py-lg-4">

        {/* Heading */}
        <div className="text-center mb-5">
          <span className="contact-badge">
            <MessageSquareQuote size={15} />
            TESTIMONI & KONTAK
          </span>

          <h2 className="contact-heading mt-3">
            Suara Wisatawan,
            <br />
            <span>Inspirasi Perjalanan</span>
          </h2>

          <p className="contact-subheading mx-auto mt-3">
            Bagikan pengalaman, pertanyaan, maupun saran Anda
            untuk membantu perkembangan pariwisata Banten.
          </p>
        </div>

        <div className="row g-4 g-lg-5 align-items-start">

          {/* Testimonials */}
          <div className="col-lg-6">
            <div className="d-flex align-items-center justify-content-between mb-4">
              <div>
                <h4 className="fw-bold text-dark mb-1">
                  Testimoni Wisatawan
                </h4>
                <p className="text-secondary small mb-0">
                  Cerita dan pengalaman para pengunjung
                </p>
              </div>

              <div className="contact-icon">
                <MessageSquareQuote size={21} />
              </div>
            </div>

            {testimonials.length === 0 ? (
              <div className="testimonial-empty">
                <MessageSquareQuote size={30} />

                <h6 className="fw-semibold mt-3 mb-2">
                  Belum Ada Testimoni
                </h6>

                <p className="text-secondary small mb-0">
                  Jadilah orang pertama yang berbagi pengalaman
                  wisata Anda bersama kami.
                </p>
              </div>
            ) : (
              <div className="d-flex flex-column gap-3">
                {testimonials.map((t) => (
                  <div key={t.id} className="testimonial-card">
                    <div className="testimonial-quote">
                      <MessageSquareQuote size={20} />
                    </div>

                    <p className="testimonial-message">
                      "{t.message}"
                    </p>

                    <div className="testimonial-footer">
                      <div className="d-flex align-items-center gap-2">
                        <div className="testimonial-avatar">
                          {t.name.charAt(0).toUpperCase()}
                        </div>

                        <div>
                          <div className="text-dark fw-semibold small">
                            {t.name}
                          </div>
                          <div className="text-secondary testimonial-date">
                            Wisatawan
                          </div>
                        </div>
                      </div>

                      <span className="text-secondary testimonial-date">
                        {new Date(t.created_at).toLocaleDateString(
                          "id-ID",
                          {
                            month: "short",
                            year: "numeric",
                          }
                        )}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Contact Form */}
          <div className="col-lg-6">
            <div className="contact-form-card">

              <div className="mb-4">
                <span className="form-label-top">
                  HUBUNGI KAMI
                </span>

                <h4 className="fw-bold text-dark mt-2 mb-2">
                  Kirim Pesan & Masukan
                </h4>

                <p className="text-secondary small mb-0">
                  Kami senang mendengar pendapat dan pengalaman Anda.
                  Silakan isi formulir berikut.
                </p>
              </div>

              <form onSubmit={handleSubmit}>

                {/* Nama */}
                <div className="mb-3">
                  <label className="contact-label">
                    Nama Lengkap <span>*</span>
                  </label>

                  <input
                    type="text"
                    className="form-control contact-input"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Masukkan nama lengkap"
                    required
                    maxLength={100}
                  />
                </div>

                {/* Email */}
                <div className="mb-3">
                  <label className="contact-label">
                    Alamat Email
                    <small>(Opsional)</small>
                  </label>

                  <input
                    type="email"
                    className="form-control contact-input"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@email.com"
                    maxLength={254}
                  />
                </div>

                {/* Pesan */}
                <div className="mb-3">
                  <label className="contact-label">
                    Pesan Anda <span>*</span>
                  </label>

                  <textarea
                    className="form-control contact-input contact-textarea"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tuliskan pertanyaan, saran, atau pengalaman wisata Anda..."
                    rows={5}
                    required
                    maxLength={3000}
                  />

                  <div className="text-end mt-1">
                    <small className="text-secondary">
                      {message.length}/3000
                    </small>
                  </div>
                </div>

                {/* Turnstile */}
                <div className="mb-4">
                  <TurnstileWidget onToken={setTurnstileToken} />
                </div>

                {/* Error */}
                {error && (
                  <div className="alert contact-alert-error d-flex align-items-center gap-2">
                    <AlertCircle size={17} />
                    <span>{error}</span>
                  </div>
                )}

                {/* Success */}
                {success && (
                  <div className="alert contact-alert-success d-flex align-items-center gap-2">
                    <CheckCircle2 size={17} />
                    <span>{success}</span>
                  </div>
                )}

                {/* Submit */}
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn contact-submit-btn w-100"
                >
                  {submitting ? (
                    <>
                      <Loader2 size={17} className="spin-animation" />
                      Mengirim Pesan...
                    </>
                  ) : (
                    <>
                      <Send size={17} />
                      Kirim Pesan
                    </>
                  )}
                </button>

                <p className="text-center text-secondary mt-3 mb-0 contact-privacy">
                  Pesan Anda akan kami terima dan tinjau dengan baik.
                </p>
              </form>
            </div>
          </div>

        </div>
      </div>

      <style jsx global>{`
 
/* =========================================
   BANTENGO CONTACT SECTION
   MODERN EDITORIAL DESIGN
========================================= */

.contact-section {
  --contact-green: #19372d;
  --contact-green-dark: #122b22;
  --contact-gold: #c9a653;
  --contact-gold-dark: #a98635;

  --contact-text: #202923;
  --contact-muted: #737e76;
  --contact-border: #e8ebe7;
  --contact-white: #ffffff;

  position: relative;
  width: 100%;

  background: #fafbf8;
  color: var(--contact-text);

  overflow: hidden;
}

/* =========================================
   SECTION HEADER
========================================= */

.contact-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;

  padding: 7px 12px;

  background: #f5f1e6;
  border: 1px solid #e9dfc5;
  border-radius: 4px;

  color: var(--contact-gold-dark);

  font-family: Arial, Helvetica, sans-serif;
  font-size: 9px;
  font-weight: 700;

  letter-spacing: 1.8px;
}

.contact-heading {
  margin-top: 18px;

  font-family:
    "Helvetica Neue",
    Arial,
    sans-serif;

  font-size: clamp(36px, 4.5vw, 58px);
  font-weight: 300;

  line-height: 1.04;
  letter-spacing: -2.8px;

  color: #191f1b;
}

.contact-heading span {
  color: #999e99;
  font-weight: 300;
}

.contact-subheading {
  max-width: 550px;

  font-family:
    "Helvetica Neue",
    Arial,
    sans-serif;

  font-size: 13px;
  font-weight: 400;

  line-height: 1.9;

  color: #68736b;
}

/* =========================================
   TESTIMONIAL HEADER
========================================= */

.contact-section .row h4 {
  font-family:
    "Helvetica Neue",
    Arial,
    sans-serif;

  font-size: 19px;
  font-weight: 600;

  letter-spacing: -0.5px;
  color: var(--contact-green);
}

.contact-icon {
  width: 44px;
  height: 44px;

  display: flex;
  align-items: center;
  justify-content: center;

  border: 1px solid #e9dfc5;
  border-radius: 5px;

  background: #f8f5eb;
  color: var(--contact-gold-dark);

  flex-shrink: 0;
}

/* =========================================
   TESTIMONIAL CARD
========================================= */

.testimonial-card,
.testimonial-empty {
  background: #ffffff;

  border: 1px solid var(--contact-border);
  border-radius: 6px;
}

.testimonial-card {
  padding: 23px;

  transition:
    border-color 0.25s ease,
    transform 0.25s ease;
}

.testimonial-card:hover {
  border-color: rgba(201, 166, 83, 0.55);

  transform: translateY(-3px);
}

.testimonial-quote {
  margin-bottom: 14px;

  color: var(--contact-gold-dark);
}

.testimonial-message {
  margin-bottom: 20px;

  font-family:
    "Helvetica Neue",
    Arial,
    sans-serif;

  font-size: 13px;
  font-weight: 400;

  line-height: 1.9;

  color: #505b53;

  font-style: italic;

  overflow-wrap: anywhere;
}

/* =========================================
   TESTIMONIAL FOOTER
========================================= */

.testimonial-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;

  gap: 10px;

  padding-top: 14px;

  border-top: 1px solid #edf0ec;
}

.testimonial-avatar {
  width: 36px;
  height: 36px;

  display: flex;
  align-items: center;
  justify-content: center;

  flex-shrink: 0;

  border-radius: 50%;

  background: #f5f1e6;
  color: var(--contact-green);

  font-size: 13px;
  font-weight: 600;
}

.testimonial-footer .fw-semibold {
  font-size: 12px !important;
  font-weight: 600 !important;

  color: var(--contact-green) !important;
}

.testimonial-date {
  font-size: 10px;

  color: #828b84 !important;
}

/* =========================================
   EMPTY TESTIMONIAL
========================================= */

.testimonial-empty {
  padding: 45px 25px;

  text-align: center;

  color: var(--contact-gold-dark);
}

.testimonial-empty h6 {
  font-size: 15px;
  font-weight: 600;

  color: var(--contact-green);
}

.testimonial-empty p {
  max-width: 330px;
  margin-left: auto;
  margin-right: auto;

  font-size: 12px;
  line-height: 1.8;

  color: var(--contact-muted);
}

/* =========================================
   CONTACT FORM CARD
========================================= */

.contact-form-card {
  padding: 30px;

  background: #ffffff;

  border: 1px solid var(--contact-border);
  border-radius: 6px;

  box-shadow:
    0 5px 22px rgba(25, 55, 45, 0.025);
}

.form-label-top {
  display: inline-block;

  font-size: 9px;
  font-weight: 700;

  letter-spacing: 2px;

  color: var(--contact-gold-dark);
}

.contact-form-card h4 {
  font-family:
    "Helvetica Neue",
    Arial,
    sans-serif;

  font-size: 22px;
  font-weight: 600;

  letter-spacing: -0.6px;

  color: var(--contact-green) !important;
}

.contact-form-card > div > p {
  font-size: 12px;
  line-height: 1.8;

  color: var(--contact-muted) !important;
}

/* =========================================
   FORM LABEL
========================================= */

.contact-label {
  display: block;

  margin-bottom: 8px;

  font-family:
    "Helvetica Neue",
    Arial,
    sans-serif;

  font-size: 12px;
  font-weight: 600;

  color: #354139;
}

.contact-label span {
  color: var(--contact-gold-dark);
}

.contact-label small {
  margin-left: 5px;

  font-size: 10px;
  font-weight: 400;

  color: #858e87;
}

/* =========================================
   FORM INPUT
========================================= */

.contact-input {
  width: 100%;

  padding: 12px 14px;

  border: 1px solid #dfe5df;
  border-radius: 5px;

  background: #ffffff;

  font-family:
    "Helvetica Neue",
    Arial,
    sans-serif;

  font-size: 12px;
  font-weight: 400;

  color: var(--contact-text);

  box-shadow: none !important;

  transition:
    border-color 0.2s ease,
    background 0.2s ease,
    box-shadow 0.2s ease;
}

.contact-input::placeholder {
  color: #929b94;
  opacity: 1;
}

.contact-input:hover {
  border-color: #bdc8be;
}

.contact-input:focus {
  background: #ffffff;

  border-color: var(--contact-gold-dark);

  color: var(--contact-text);

  box-shadow:
    0 0 0 3px rgba(201, 166, 83, 0.11) !important;
}

.contact-textarea {
  min-height: 125px;

  resize: vertical;

  line-height: 1.8;
}

/* Character counter */

.contact-form-card .text-end small {
  font-size: 10px;
  color: #858e87 !important;
}

/* =========================================
   TURNSTILE AREA
========================================= */

.contact-form-card iframe {
  max-width: 100%;
}

/* =========================================
   SUBMIT BUTTON
========================================= */

.contact-submit-btn {
  min-height: 48px;

  display: flex;
  align-items: center;
  justify-content: center;

  gap: 9px;

  padding: 12px 18px;

  background: var(--contact-green);

  border: 1px solid var(--contact-green);
  border-radius: 5px;

  color: #ffffff;

  font-family:
    "Helvetica Neue",
    Arial,
    sans-serif;

  font-size: 12px;
  font-weight: 600;

  transition:
    background 0.25s ease,
    border-color 0.25s ease,
    transform 0.25s ease;
}

.contact-submit-btn:hover {
  background: var(--contact-gold-dark);

  border-color: var(--contact-gold-dark);

  color: #ffffff;

  transform: translateY(-2px);
}

.contact-submit-btn:active {
  transform: translateY(0);
}

.contact-submit-btn:disabled {
  background: #89948b;
  border-color: #89948b;

  color: #ffffff;

  cursor: not-allowed;

  transform: none;
}

/* =========================================
   ALERT MESSAGE
========================================= */

.contact-alert-error,
.contact-alert-success {
  display: flex;
  align-items: center;

  gap: 9px;

  padding: 12px;

  border-radius: 5px;

  font-size: 12px;
  line-height: 1.6;
}

.contact-alert-error {
  background: #fff6f4;

  border: 1px solid #f0d1c9;

  color: #a33d30;
}

.contact-alert-success {
  background: #f2f8f1;

  border: 1px solid #d4e5d1;

  color: #315d37;
}

/* =========================================
   PRIVACY TEXT
========================================= */

.contact-privacy {
  font-size: 10px;

  line-height: 1.7;

  color: #858e87 !important;
}

/* =========================================
   LOADING ANIMATION
========================================= */

.spin-animation {
  animation: contact-spin 1s linear infinite;
}

@keyframes contact-spin {
  to {
    transform: rotate(360deg);
  }
}

/* =========================================
   TABLET
========================================= */

@media (max-width: 991.98px) {

  .contact-heading {
    font-size: clamp(38px, 5vw, 52px);
    letter-spacing: -2.5px;
  }

  .contact-form-card {
    padding: 26px;
  }

}

/* =========================================
   MOBILE
========================================= */

@media (max-width: 767.98px) {

  .contact-heading {
    font-size: clamp(35px, 7vw, 46px);

    line-height: 1.08;

    letter-spacing: -2px;
  }

  .contact-subheading {
    font-size: 12px;
    line-height: 1.8;
  }

  .contact-form-card {
    padding: 24px;
  }

  .testimonial-card {
    padding: 20px;
  }

  .testimonial-message {
    font-size: 12px;
  }

}

/* =========================================
   SMALL MOBILE
========================================= */

@media (max-width: 575.98px) {

  .contact-heading {
    font-size: clamp(32px, 8vw, 42px);

    letter-spacing: -1.7px;
  }

  .contact-badge {
    font-size: 8px;
    letter-spacing: 1.4px;
  }

  .contact-form-card {
    padding: 21px 17px;
  }

  .contact-form-card h4 {
    font-size: 19px;
  }

  .testimonial-card {
    padding: 18px;
  }

  .testimonial-footer {
    align-items: flex-start;
  }

  .testimonial-date {
    white-space: nowrap;
  }

  .contact-input {
    padding: 11px 12px;
    font-size: 12px;
  }

  .contact-submit-btn {
    min-height: 46px;
  }

}

/* =========================================
   EXTRA SMALL MOBILE
========================================= */

@media (max-width: 380px) {

  .contact-heading {
    font-size: 31px;
    letter-spacing: -1.4px;
  }

  .contact-form-card {
    padding: 18px 14px;
  }

  .testimonial-card {
    padding: 16px;
  }

  .testimonial-footer {
    gap: 6px;
  }

  .testimonial-date {
    font-size: 9px;
  }

}

/* =========================================
   ACCESSIBILITY
========================================= */

@media (prefers-reduced-motion: reduce) {

  .contact-section *,
  .contact-section *::before,
  .contact-section *::after {
    transition-duration: 0.01ms !important;
    animation-duration: 0.01ms !important;
  }

}

      `}</style>
    </section>
  );
}
