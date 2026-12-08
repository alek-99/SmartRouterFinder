"use client";

import { useEffect, useState, useCallback } from "react";
import { Search, Loader2, Filter, RotateCcw } from "lucide-react";
import type { Destination, RouteSearchLog } from "@/types";
import { parseJsonSafe } from "@/lib/security/http";

export default function AdminSearchesPage() {
  const [logs, setLogs] = useState<RouteSearchLog[]>([]);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(true);

  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [destinationId, setDestinationId] = useState("");
  const [status, setStatus] = useState("");

  const loadLogs = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (fromDate) params.set("from", fromDate);
      if (toDate) params.set("to", toDate);
      if (destinationId) params.set("destinationId", destinationId);
      if (status) params.set("status", status);

      const res = await fetch(`/api/admin/searches?${params}`, {
        cache: "no-store",
      });
      const { data } = await parseJsonSafe<{ items?: RouteSearchLog[] }>(res);
      setLogs(data?.items ?? []);
    } finally {
      setLoading(false);
    }
  }, [fromDate, toDate, destinationId, status]);

  useEffect(() => {
    (async () => {
      const res = await fetch("/api/admin/destinations", { cache: "no-store" });
      const { data } = await parseJsonSafe<{ items?: Destination[] }>(res);
      setDestinations(data?.items ?? []);
    })();
  }, []);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Log Pencarian Rute</h1>
        <p className="text-sm text-slate-400 mt-1">
          Riwayat perhitungan rute A*, jarak, node dieksplorasi, dan waktu komputasi
        </p>
      </div>

      {/* Filters */}
      <div className="glass-panel rounded-2xl p-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5 items-end">
        <div>
          <label className="block text-[11px] text-slate-400 mb-1">Dari Tanggal</label>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-slate-900 px-3 py-2 text-xs text-white"
          />
        </div>
        <div>
          <label className="block text-[11px] text-slate-400 mb-1">Sampai Tanggal</label>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-slate-900 px-3 py-2 text-xs text-white"
          />
        </div>
        <div>
          <label className="block text-[11px] text-slate-400 mb-1">Wisata Tujuan</label>
          <select
            value={destinationId}
            onChange={(e) => setDestinationId(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-slate-900 px-3 py-2 text-xs text-white"
          >
            <option value="">Semua Wisata</option>
            {destinations.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-[11px] text-slate-400 mb-1">Status</label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-slate-900 px-3 py-2 text-xs text-white"
          >
            <option value="">Semua Status</option>
            <option value="success">Sukses</option>
            <option value="not_found">Tidak Ditemukan</option>
            <option value="error">Error</option>
          </select>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={loadLogs}
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-500"
          >
            <Filter size={13} /> Filter
          </button>
          <button
            type="button"
            onClick={() => {
              setFromDate("");
              setToDate("");
              setDestinationId("");
              setStatus("");
            }}
            className="rounded-xl border border-white/10 p-2 text-slate-400 hover:text-white"
            title="Reset Filter"
          >
            <RotateCcw size={14} />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex min-h-[240px] items-center justify-center text-slate-400 gap-2">
          <Loader2 className="animate-spin text-blue-400" size={18} />
          Memuat log pencarian…
        </div>
      ) : logs.length === 0 ? (
        <div className="glass-panel rounded-3xl p-12 text-center text-sm text-slate-400">
          <Search size={30} className="mx-auto text-slate-600 mb-2" />
          Belum ada riwayat pencarian rute.
        </div>
      ) : (
        <div className="glass-panel rounded-3xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-white/10 bg-white/3 uppercase text-slate-400">
                <tr>
                  <th className="px-4 py-3.5">Waktu</th>
                  <th className="px-4 py-3.5">Tujuan Wisata</th>
                  <th className="px-4 py-3.5">Asal (3 Desimal)</th>
                  <th className="px-4 py-3.5">Sumber</th>
                  <th className="px-4 py-3.5">Jarak</th>
                  <th className="px-4 py-3.5">Node A*</th>
                  <th className="px-4 py-3.5">Komputasi</th>
                  <th className="px-4 py-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-slate-300">
                {logs.map((row) => (
                  <tr key={row.id} className="hover:bg-white/3">
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      {new Date(row.created_at).toLocaleString("id-ID", {
                        dateStyle: "short",
                        timeStyle: "short",
                      })}
                    </td>
                    <td className="px-4 py-3.5 font-medium text-white">
                      {row.destination_name}
                    </td>
                    <td className="px-4 py-3.5 font-mono">
                      {row.origin_lat ?? "-"}, {row.origin_lng ?? "-"}
                    </td>
                    <td className="px-4 py-3.5 uppercase text-cyan-300">
                      {row.origin_source || "-"}
                    </td>
                    <td className="px-4 py-3.5">
                      {row.distance_m
                        ? `${(row.distance_m / 1000).toFixed(2)} km`
                        : "-"}
                    </td>
                    <td className="px-4 py-3.5">
                      {row.nodes_explored?.toLocaleString("id-ID") ?? 0}
                    </td>
                    <td className="px-4 py-3.5">
                      {row.compute_ms !== null ? `${row.compute_ms} ms` : "-"}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                          row.status === "success"
                            ? "bg-emerald-500/15 text-emerald-300"
                            : row.status === "not_found"
                            ? "bg-amber-500/15 text-amber-300"
                            : "bg-red-500/15 text-red-300"
                        }`}
                      >
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
