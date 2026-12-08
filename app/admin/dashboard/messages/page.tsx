
"use client";

import { useEffect, useState, useCallback, useMemo } from "react";

import {
  MessageSquare,
  Check,
  CheckCircle2,
  Quote,
  Trash2,
  Loader2,
  Save,
  RefreshCw,
  Eye,
  EyeOff,
  Mail,
  UserRound,
  CalendarDays,
  Send,
} from "lucide-react";

import type { ReactNode } from "react";
import type { VisitorMessage } from "@/types";
import { parseJsonSafe } from "@/lib/security/http";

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

export default function AdminMessagesPage() {
  const [items, setItems] = useState<VisitorMessage[]>([]);
  const [loading, setLoading] = useState(true);

  const [notes, setNotes] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);

  // ======================================================
  // LOAD MESSAGES
  // ======================================================

  const loadMessages = useCallback(async () => {
    setLoading(true);

    try {
      const res = await fetch("/api/admin/messages", {
        cache: "no-store",
      });

      const { data } = await parseJsonSafe<{
        items?: VisitorMessage[];
      }>(res);

      const rows = data?.items ?? [];

      setItems(rows);

      const noteMap: Record<string, string> = {};

      for (const r of rows) {
        noteMap[r.id] = r.admin_note ?? "";
      }

      setNotes(noteMap);

    } catch (error) {
      console.error("Gagal memuat pesan:", error);
      alert("Gagal memuat pesan pengunjung.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  // ======================================================
  // STATISTICS
  // ======================================================

  const totalMessages = items.length;

  const readMessages = useMemo(
    () => items.filter((item) => item.is_read).length,
    [items]
  );

  const unreadMessages = totalMessages - readMessages;

  const testimonialCount = useMemo(
    () => items.filter((item) => item.show_as_testimonial).length,
    [items]
  );

  // ======================================================
  // PATCH MESSAGE
  // ======================================================

  async function patchMessage(
    id: string,
    payload: Partial<
      Pick<
        VisitorMessage,
        "is_read" | "show_as_testimonial" | "admin_note"
      >
    >
  ) {
    setSavingId(id);

    try {
      const res = await fetch("/api/admin/messages", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id,
          ...payload,
        }),
      });

      if (!res.ok) {
        throw new Error("Gagal memperbarui pesan");
      }

      await loadMessages();

    } catch (error) {
      console.error(error);
      alert("Gagal memperbarui pesan.");
    } finally {
      setSavingId(null);
    }
  }

  // ======================================================
  // DELETE MESSAGE
  // ======================================================

  async function deleteMessage(id: string) {
    if (!confirm("Hapus pesan ini secara permanen?")) return;

    try {
      const res = await fetch(
        `/api/admin/messages?id=${encodeURIComponent(id)}`,
        {
          method: "DELETE",
        }
      );

      if (!res.ok) {
        throw new Error("Gagal menghapus pesan");
      }

      await loadMessages();

    } catch (error) {
      console.error(error);
      alert("Gagal menghapus pesan.");
    }
  }

  // ======================================================
  // DATE FORMAT
  // ======================================================

  function formatDate(date: string) {
    return new Date(date).toLocaleString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  // ======================================================
  // MAIN RENDER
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
              Pesan & Testimoni
            </span>

          </div>

          <h3 className="fw-bold text-dark mb-1">
            Kelola Pesan & Testimoni
          </h3>

          <p className="text-secondary small mb-0">
            Kelola pesan pengunjung dan tampilkan pesan
            pilihan sebagai testimoni di landing page.
          </p>

        </div>

        <button
          type="button"
          onClick={loadMessages}
          disabled={loading}
          className="btn btn-primary d-inline-flex align-items-center justify-content-center gap-2 shadow-sm"
        >

          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />

          Refresh Data

        </button>

      </div>

      {/* ================================================
          STATISTICS CARDS
      ================================================= */}

      <div className="row g-3 mb-4">

        <StatCard
          title="Total Pesan"
          value={totalMessages}
          description="Seluruh pesan pengunjung"
          color="#f59e0b"
          background="#f59e0b"
          icon={<MessageSquare size={22} />}
        />

        <StatCard
          title="Sudah Dibaca"
          value={readMessages}
          description="Pesan telah dibaca admin"
          color="#16a34a"
          background="#16a34a"
          icon={<CheckCircle2 size={22} />}
        />

        <StatCard
          title="Belum Dibaca"
          value={unreadMessages}
          description="Pesan menunggu dibaca"
          color="#dc2626"
          background="#dc2626"
          icon={<Mail size={22} />}
        />

        <StatCard
          title="Testimoni Aktif"
          value={testimonialCount}
          description="Ditampilkan di landing page"
          color="#06b6d4"
          background="#06b6d4"
          icon={<Quote size={23} />}
        />

      </div>

      {/* ================================================
          MESSAGE LIST CARD
      ================================================= */}

      <div className="card border-0 shadow-sm">

        {/* CARD HEADER */}

        <div className="card-header bg-white border-bottom p-3 p-md-4">

          <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">

            <div>

              <h5 className="fw-bold text-dark mb-1">
                Daftar Pesan Pengunjung
              </h5>

              <p className="text-secondary small mb-0">
                Baca pesan, kelola catatan admin, dan
                pilih pesan untuk dijadikan testimoni.
              </p>

            </div>

            <div className="d-flex flex-wrap gap-2">

              <span className="badge bg-primary-subtle text-primary rounded-pill px-3 py-2">
                <MessageSquare size={12} className="me-1" />
                {totalMessages} Pesan
              </span>

              <span className="badge bg-danger-subtle text-danger rounded-pill px-3 py-2">
                <Mail size={12} className="me-1" />
                {unreadMessages} Baru
              </span>

            </div>

          </div>

        </div>

        {/* ================================================
            CARD BODY
        ================================================= */}

        <div className="card-body p-3 p-md-4">

          {loading ? (

            <div className="d-flex flex-column align-items-center justify-content-center py-5">

              <Loader2
                size={30}
                className="text-primary animate-spin mb-3"
              />

              <span className="text-secondary small">
                Memuat pesan pengunjung...
              </span>

            </div>

          ) : items.length === 0 ? (

            <div className="text-center py-5">

              <div
                className="rounded-circle bg-light d-flex align-items-center justify-content-center mx-auto mb-3"
                style={{
                  width: 70,
                  height: 70,
                }}
              >
                <MessageSquare
                  size={30}
                  className="text-secondary"
                />
              </div>

              <h6 className="fw-semibold text-dark">
                Belum Ada Pesan Masuk
              </h6>

              <p className="text-secondary small mb-0">
                Pesan pengunjung yang dikirim melalui website
                akan muncul di sini.
              </p>

            </div>

          ) : (

            <div className="d-flex flex-column gap-3">

              {items.map((msg) => (

                <div
                  key={msg.id}
                  className="card border shadow-none"
                  style={{
                    borderRadius: 10,
                    borderColor: !msg.is_read
                      ? "#93c5fd"
                      : "#e5e7eb",
                    background: "#fff",
                  }}
                >

                  <div className="card-body p-3 p-md-4">

                    {/* ====================================
                        MESSAGE HEADER
                    ==================================== */}

                    <div className="d-flex flex-column flex-xl-row align-items-xl-start justify-content-between gap-3 mb-3">

                      {/* VISITOR INFORMATION */}

                      <div className="d-flex align-items-start gap-3">

                        <div
                          className="rounded-circle bg-primary-subtle text-primary d-flex align-items-center justify-content-center flex-shrink-0"
                          style={{
                            width: 44,
                            height: 44,
                          }}
                        >
                          <UserRound size={21} />
                        </div>

                        <div className="min-w-0">

                          <div className="d-flex flex-wrap align-items-center gap-2 mb-1">

                            <h6 className="fw-bold text-dark mb-0">
                              {msg.name}
                            </h6>

                            {!msg.is_read && (
                              <span className="badge bg-primary-subtle text-primary rounded-pill px-2 py-1">
                                Baru
                              </span>
                            )}

                            {msg.is_read && (
                              <span className="badge bg-success-subtle text-success rounded-pill px-2 py-1">
                                Dibaca
                              </span>
                            )}

                            {msg.show_as_testimonial && (
                              <span className="badge bg-info-subtle text-info rounded-pill px-2 py-1">
                                <Quote size={11} className="me-1" />
                                Testimoni Aktif
                              </span>
                            )}

                          </div>

                          <div className="d-flex flex-wrap align-items-center gap-2 text-secondary">

                            <span style={{ fontSize: 12 }}>
                              {msg.email || "Tanpa email"}
                            </span>

                            <span>·</span>

                            <span
                              className="d-inline-flex align-items-center gap-1"
                              style={{ fontSize: 12 }}
                            >
                              <CalendarDays size={12} />
                              {formatDate(msg.created_at)}
                            </span>

                          </div>

                        </div>

                      </div>

                      {/* ACTION BUTTONS */}

                      <div className="d-flex flex-wrap gap-2">

                        {/* READ STATUS */}

                        <button
                          type="button"
                          disabled={savingId === msg.id}
                          onClick={() =>
                            patchMessage(msg.id, {
                              is_read: !msg.is_read,
                            })
                          }
                          className={`btn btn-sm d-inline-flex align-items-center gap-1 ${
                            msg.is_read
                              ? "btn-outline-secondary"
                              : "btn-outline-primary"
                          }`}
                        >

                          {savingId === msg.id ? (
                            <Loader2
                              size={13}
                              className="animate-spin"
                            />
                          ) : (
                            <Check size={13} />
                          )}

                          {msg.is_read
                            ? "Tandai Belum Dibaca"
                            : "Tandai Dibaca"}

                        </button>

                        {/* TESTIMONIAL */}

                        <button
                          type="button"
                          disabled={savingId === msg.id}
                          onClick={() =>
                            patchMessage(msg.id, {
                              show_as_testimonial:
                                !msg.show_as_testimonial,
                            })
                          }
                          className={`btn btn-sm d-inline-flex align-items-center gap-1 ${
                            msg.show_as_testimonial
                              ? "btn-outline-success"
                              : "btn-outline-info"
                          }`}
                        >

                          <Quote size={13} />

                          {msg.show_as_testimonial
                            ? "Sembunyikan Testimoni"
                            : "Jadikan Testimoni"}

                        </button>

                        {/* DELETE */}

                        <button
                          type="button"
                          onClick={() => deleteMessage(msg.id)}
                          className="btn btn-sm btn-outline-danger d-inline-flex align-items-center justify-content-center"
                          title="Hapus Pesan"
                        >
                          <Trash2 size={14} />
                        </button>

                      </div>

                    </div>

                    {/* ====================================
                        MESSAGE CONTENT
                    ==================================== */}

                    <div
                      className="rounded-3 p-3 mb-3"
                      style={{
                        background: "#f8fafc",
                        border: "1px solid #e5e7eb",
                      }}
                    >

                      <div className="d-flex align-items-center gap-2 mb-2">

                        <MessageSquare
                          size={15}
                          className="text-primary"
                        />

                        <span className="text-secondary fw-semibold"
                          style={{ fontSize: 11 }}
                        >
                          ISI PESAN
                        </span>

                      </div>

                      <p
                        className="text-dark small mb-0"
                        style={{
                          lineHeight: 1.8,
                          whiteSpace: "pre-wrap",
                          overflowWrap: "anywhere",
                        }}
                      >
                        {msg.message}
                      </p>

                    </div>

                    {/* ====================================
                        ADMIN NOTE
                    ==================================== */}

                    <div>

                      <label
                        className="form-label text-dark fw-semibold d-flex align-items-center gap-2 mb-2"
                        style={{ fontSize: 12 }}
                      >
                        <Quote
                          size={14}
                          className="text-primary"
                        />

                        Catatan Admin / Balasan Internal
                      </label>

                      <div className="d-flex flex-column flex-sm-row gap-2">

                        <input
                          type="text"
                          value={notes[msg.id] ?? ""}
                          onChange={(e) =>
                            setNotes((prev) => ({
                              ...prev,
                              [msg.id]: e.target.value,
                            }))
                          }
                          placeholder="Tulis catatan admin..."
                          className="form-control form-control-sm"
                          style={{
                            minHeight: 38,
                          }}
                        />

                        <button
                          type="button"
                          disabled={savingId === msg.id}
                          onClick={() =>
                            patchMessage(msg.id, {
                              admin_note: notes[msg.id] ?? "",
                            })
                          }
                          className="btn btn-sm btn-primary d-inline-flex align-items-center justify-content-center gap-2 flex-shrink-0"
                          style={{
                            minHeight: 38,
                          }}
                        >

                          {savingId === msg.id ? (
                            <Loader2
                              size={14}
                              className="animate-spin"
                            />
                          ) : (
                            <Save size={14} />
                          )}

                          Simpan Catatan

                        </button>

                      </div>

                    </div>

                  </div>

                </div>

              ))}

            </div>

          )}

        </div>

        {/* ================================================
            CARD FOOTER
        ================================================= */}

        {!loading && items.length > 0 && (

          <div className="card-footer bg-white border-top p-3">

            <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-2">

              <span className="text-secondary small">
                Menampilkan{" "}
                <strong className="text-dark">
                  {items.length}
                </strong>
                {" "}pesan pengunjung
              </span>

              <span className="text-secondary small d-flex align-items-center gap-1">
                <CheckCircle2
                  size={13}
                  className="text-success"
                />
                Data pesan berhasil dimuat
              </span>

            </div>

          </div>

        )}

      </div>

    </div>
  );
}
