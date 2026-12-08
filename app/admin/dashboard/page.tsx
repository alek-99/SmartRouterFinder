"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  MapPin,
  Search,
  Star,
  MessageSquare,
  Network,
  Loader2,
  ArrowRight,
  Activity,
} from "lucide-react";
import { parseJsonSafe } from "@/lib/security/http";

interface StatsData {
  summary: {
    totalDestinations: number;
    publishedDestinations: number;
    totalSearches: number;
    avgRating: number;
    totalRatings: number;
    unreadMessages: number;
    totalNodes: number;
    totalEdges: number;
  };
  dailyChart: Array<{ date: string; total: number; success: number }>;
  topDestinations: Array<{ name: string; count: number }>;
}

export default function AdminDashboardOverview() {
  const [stats, setStats] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/admin/stats", { cache: "no-store" });
        const { data } = await parseJsonSafe<StatsData & { message?: string }>(
          res
        );
        if (!active) return;
        if (!res.ok || !data) {
          setError(data?.message || "Gagal memuat statistik.");
        } else {
          setStats(data);
        }
      } catch {
        if (active) setError("Gagal menghubungi server.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center text-slate-400 gap-2">
        <Loader2 className="animate-spin text-blue-400" size={20} />
        Memuat statistik sistem…
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="rounded-2xl border border-red-500/25 bg-red-500/10 p-6 text-sm text-red-300">
        {error || "Statistik tidak tersedia."}
      </div>
    );
  }

  const cards = [
    {
      label: "Total Wisata",
      value: stats.summary.totalDestinations,
      sub: `${stats.summary.publishedDestinations} dipublikasikan`,
      icon: MapPin,
      color: "text-blue-400",
      border: "border-blue-500/25 bg-blue-500/10",
    },
    {
      label: "Total Pencarian Rute",
      value: stats.summary.totalSearches,
      sub: "Riwayat komputasi rute",
      icon: Search,
      color: "text-cyan-400",
      border: "border-cyan-500/25 bg-cyan-500/10",
    },
    {
      label: "Rata-Rata Rating",
      value: stats.summary.avgRating ? stats.summary.avgRating.toFixed(1) : "0.0",
      sub: `${stats.summary.totalRatings} ulasan aktif`,
      icon: Star,
      color: "text-amber-400",
      border: "border-amber-500/25 bg-amber-500/10",
    },
    {
      label: "Pesan Baru",
      value: stats.summary.unreadMessages,
      sub: "Menunggu dibaca admin",
      icon: MessageSquare,
      color: "text-emerald-400",
      border: "border-emerald-500/25 bg-emerald-500/10",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard Statistik</h1>
          <p className="text-sm text-slate-400 mt-1">
            Ringkasan performa Smart Router Finder Wisata Banten
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1.5 text-xs text-emerald-300">
          <Activity size={13} />
          Graf Jalan: {stats.summary.totalNodes.toLocaleString("id-ID")} node ·{" "}
          {stats.summary.totalEdges.toLocaleString("id-ID")} edge
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.label}
              className={`card-3d rounded-2xl border ${c.border} p-5`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-400">
                  {c.label}
                </span>
                <Icon size={18} className={c.color} />
              </div>
              <p className="mt-3 text-3xl font-bold text-white">{c.value}</p>
              <p className="mt-1 text-xs text-slate-400">{c.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Charts Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Daily Searches Area Chart */}
        <div className="glass-panel rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-white">
                Pencarian Rute Harian (14 Hari)
              </h2>
              <p className="text-xs text-slate-400">
                Total permintaan pencarian vs sukses
              </p>
            </div>
            <Link
              href="/admin/dashboard/searches"
              className="text-xs text-blue-400 hover:text-blue-300 inline-flex items-center gap-1"
            >
              Detail Log <ArrowRight size={12} />
            </Link>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.dailyChart}>
                <defs>
                  <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.5} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorSuccess" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="date" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0f172a",
                    borderColor: "rgba(255,255,255,0.1)",
                    borderRadius: "12px",
                    fontSize: "12px",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="total"
                  name="Total"
                  stroke="#3b82f6"
                  fillOpacity={1}
                  fill="url(#colorTotal)"
                />
                <Area
                  type="monotone"
                  dataKey="success"
                  name="Sukses"
                  stroke="#10b981"
                  fillOpacity={1}
                  fill="url(#colorSuccess)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Searched Destinations */}
        <div className="glass-panel rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-white">
                Wisata Paling Sering Dicari
              </h2>
              <p className="text-xs text-slate-400">
                Berdasarkan log pencarian rute pengguna
              </p>
            </div>
            <Network size={18} className="text-cyan-400" />
          </div>

          {stats.topDestinations.length === 0 ? (
            <div className="flex h-64 items-center justify-center text-sm text-slate-500">
              Belum ada data pencarian rute.
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={stats.topDestinations}
                  layout="vertical"
                  margin={{ left: 10, right: 20 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                  <XAxis type="number" stroke="#64748b" fontSize={11} allowDecimals={false} />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={130}
                    stroke="#94a3b8"
                    fontSize={11}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0f172a",
                      borderColor: "rgba(255,255,255,0.1)",
                      borderRadius: "12px",
                      fontSize: "12px",
                    }}
                  />
                  <Bar
                    dataKey="count"
                    name="Jumlah Pencarian"
                    fill="#06b6d4"
                    radius={[0, 6, 6, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {stats.summary.totalNodes === 0 && (
        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-5 text-xs text-amber-200 leading-6">
          <strong>Info Graf Jalan OSM:</strong> Tabel <code>road_nodes</code>{" "}
          dan <code>road_edges</code> masih kosong. Pencarian rute saat ini
          otomatis memakai pembanding eksternal. Jalankan{" "}
          <code>node --experimental-strip-types scripts/import-osm.ts</code>{" "}
          untuk mengimpor jaringan jalan Provinsi Banten agar algoritma A*
          berjalan penuh di graf lokal.
        </div>
      )}
    </div>
  );
}
