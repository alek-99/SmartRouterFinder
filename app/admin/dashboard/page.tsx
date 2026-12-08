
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
  ArrowUpRight,
  Activity,
  TrendingUp,
  CheckCircle2,
  Globe2,
  CalendarDays,
  BarChart3,
  Users,
  Route,
  Database,
  Compass,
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

  dailyChart: Array<{
    date: string;
    total: number;
    success: number;
  }>;

  topDestinations: Array<{
    name: string;
    count: number;
  }>;
}

const numberFormat = (value: number) =>
  value.toLocaleString("id-ID");

export default function AdminDashboardOverview() {
  const [stats, setStats] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function fetchStats() {
      try {
        const res = await fetch("/api/admin/stats", {
          cache: "no-store",
        });

        const { data } = await parseJsonSafe<
          StatsData & { message?: string }
        >(res);

        if (!active) return;

        if (!res.ok || !data) {
          setError(data?.message || "Gagal memuat statistik.");
        } else {
          setStats(data);
        }
      } catch {
        if (active) {
          setError("Gagal menghubungi server.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchStats();

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center gap-3 text-sm text-slate-500">
        <Loader2 className="animate-spin text-sky-500" size={22} />
        Memuat statistik dashboard...
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="border border-red-200 bg-red-50 p-5 text-sm text-red-600">
        {error || "Statistik tidak tersedia."}
      </div>
    );
  }

  const summary = stats.summary;

  // ADMINLTE INFO BOXES
  const cards = [
    {
      label: "Total Wisata",
      value: numberFormat(summary.totalDestinations),
      description: `${numberFormat(summary.publishedDestinations)} dipublikasikan`,
      icon: MapPin,
      color: "bg-[#17a2b8]",
      footer: "More info",
      href: "/admin/destinations",
    },
    {
      label: "Pencarian Rute",
      value: numberFormat(summary.totalSearches),
      description: "Total komputasi rute",
      icon: Search,
      color: "bg-[#28a745]",
      footer: "More info",
      href: "/admin/dashboard/searches",
    },
    {
      label: "Rata-rata Rating",
      value: summary.avgRating
        ? summary.avgRating.toFixed(1)
        : "0.0",
      description: `${numberFormat(summary.totalRatings)} ulasan aktif`,
      icon: Star,
      color: "bg-[#ffc107]",
      footer: "More info",
      href: "/admin/ratings",
      dark: true,
    },
    {
      label: "Pesan Baru",
      value: numberFormat(summary.unreadMessages),
      description: "Menunggu dibaca admin",
      icon: MessageSquare,
      color: "bg-[#dc3545]",
      footer: "More info",
      href: "/admin/messages",
    },
  ];

  return (
    <div className="min-h-full space-y-5 bg-[#f4f6f9] pb-8">

      {/* ================= HEADER ================= */}

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#dee2e6] bg-white px-4 py-4 md:px-6">

        <div>
          <h1 className="text-[22px] font-normal text-[#343a40]">
            Dashboard
          </h1>

          <p className="mt-1 text-xs text-[#6c757d]">
            Ringkasan aktivitas dan performa Bantengo
          </p>
        </div>

        <div className="flex items-center gap-2 text-[11px] text-[#6c757d]">
          <Link
            href="/admin"
            className="text-[#007bff] hover:underline"
          >
            Home
          </Link>

          <span>/</span>

          <span>Dashboard v1</span>
        </div>

      </div>

      <div className="space-y-5 px-3 md:px-5">

        {/* ================= STATISTIC BOXES ================= */}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">

          {cards.map((card) => {
            const Icon = card.icon;

            return (
              <div
                key={card.label}
                className={`group relative overflow-hidden ${card.color} ${
                  card.dark ? "text-[#343a40]" : "text-white"
                }`}
              >

                <div className="relative min-h-[112px] p-4">

                  <div className="relative z-10">

                    <h2 className="text-[29px] font-bold leading-none">
                      {card.value}
                    </h2>

                    <p className="mt-2 text-[13px] font-normal">
                      {card.label}
                    </p>

                    <p className="mt-1 text-[10px] opacity-80">
                      {card.description}
                    </p>

                  </div>

                  <Icon
                    size={66}
                    strokeWidth={1.5}
                    className={`absolute right-4 top-3 opacity-[0.16] transition-transform duration-300 group-hover:scale-110 ${
                      card.dark ? "text-black" : "text-white"
                    }`}
                  />

                </div>

                <Link
                  href={card.href}
                  className={`flex items-center justify-center gap-1 py-1.5 text-[10px] font-medium transition ${
                    card.dark
                      ? "bg-black/10 hover:bg-black/20"
                      : "bg-black/10 hover:bg-black/20"
                  }`}
                >
                  {card.footer}
                  <ArrowUpRight size={12} />
                </Link>

              </div>
            );
          })}

        </div>

        {/* ================= MAIN CHART SECTION ================= */}

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">

          {/* SALES / SEARCH CHART */}

          <div className="overflow-hidden border border-[#dee2e6] bg-white xl:col-span-7">

            {/* PANEL HEADER */}

            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#dee2e6] px-4 py-3">

              <div className="flex items-center gap-2">
                <BarChart3 size={15} className="text-[#343a40]" />

                <h2 className="text-[13px] font-medium text-[#343a40]">
                  Statistik Pencarian
                </h2>
              </div>

              <div className="flex items-center gap-1">

                <span className="bg-[#007bff] px-3 py-1.5 text-[10px] font-semibold text-white">
                  Area
                </span>

                <span className="bg-[#f4f6f9] px-3 py-1.5 text-[10px] text-[#6c757d]">
                  Overview
                </span>

              </div>

            </div>

            {/* CHART */}

            <div className="p-3 md:p-4">

              <div className="mb-4 flex flex-wrap items-center gap-5">

                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 bg-[#3c8dbc]" />

                  <span className="text-[10px] text-[#6c757d]">
                    Total Pencarian
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 bg-[#20c997]" />

                  <span className="text-[10px] text-[#6c757d]">
                    Rute Berhasil
                  </span>
                </div>

              </div>

              <div className="h-[280px] w-full">

                <ResponsiveContainer width="100%" height="100%">

                  <AreaChart
                    data={stats.dailyChart}
                    margin={{
                      top: 10,
                      right: 8,
                      left: -22,
                      bottom: 0,
                    }}
                  >

                    <defs>

                      <linearGradient
                        id="totalArea"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor="#3c8dbc"
                          stopOpacity={0.55}
                        />

                        <stop
                          offset="100%"
                          stopColor="#3c8dbc"
                          stopOpacity={0.08}
                        />
                      </linearGradient>

                      <linearGradient
                        id="successArea"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor="#20c997"
                          stopOpacity={0.3}
                        />

                        <stop
                          offset="100%"
                          stopColor="#20c997"
                          stopOpacity={0.02}
                        />
                      </linearGradient>

                    </defs>

                    <CartesianGrid
                      stroke="#e9ecef"
                      strokeDasharray="3 4"
                      vertical={false}
                    />

                    <XAxis
                      dataKey="date"
                      axisLine={false}
                      tickLine={false}
                      tick={{
                        fill: "#6c757d",
                        fontSize: 10,
                      }}
                      dy={8}
                    />

                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{
                        fill: "#6c757d",
                        fontSize: 10,
                      }}
                      allowDecimals={false}
                    />

                    <Tooltip
                      contentStyle={{
                        background: "#fff",
                        border: "1px solid #dee2e6",
                        borderRadius: "2px",
                        fontSize: "11px",
                        boxShadow: "0 2px 8px rgba(0,0,0,.08)",
                      }}
                    />

                    <Area
                      type="monotone"
                      dataKey="total"
                      name="Total Pencarian"
                      stroke="#3c8dbc"
                      strokeWidth={2}
                      fill="url(#totalArea)"
                      activeDot={{ r: 5 }}
                    />

                    <Area
                      type="monotone"
                      dataKey="success"
                      name="Rute Berhasil"
                      stroke="#20c997"
                      strokeWidth={2}
                      fill="url(#successArea)"
                      activeDot={{ r: 4 }}
                    />

                  </AreaChart>

                </ResponsiveContainer>

              </div>

            </div>

            {/* PANEL FOOTER */}

            <div className="flex items-center justify-between border-t border-[#dee2e6] px-4 py-3">

              <span className="text-[10px] text-[#6c757d]">
                Aktivitas pencarian harian
              </span>

              <Link
                href="/admin/dashboard/searches"
                className="flex items-center gap-1 text-[10px] font-medium text-[#007bff] hover:underline"
              >
                Lihat detail
                <ArrowUpRight size={12} />
              </Link>

            </div>

          </div>

          {/* NETWORK VISUALIZATION */}

          <div className="overflow-hidden border border-[#007bff] bg-[#1685e8] text-white xl:col-span-5">

            <div className="flex items-center justify-between border-b border-white/15 px-4 py-3">

              <div className="flex items-center gap-2">
                <MapPin size={15} />

                <h2 className="text-[13px] font-semibold">
                  Network Monitor
                </h2>
              </div>

              <span className="flex items-center gap-1.5 text-[9px]">
                <span className="h-2 w-2 animate-pulse rounded-full bg-green-300" />
                OSM Network
              </span>

            </div>

            {/* NETWORK GRAPH */}

            <div className="relative flex h-[280px] items-center justify-center overflow-hidden px-3">

              <div className="absolute inset-0 opacity-10"
                style={{
                  backgroundImage:
                    "linear-gradient(rgba(255,255,255,.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.5) 1px, transparent 1px)",
                  backgroundSize: "28px 28px",
                }}
              />

              {summary.totalNodes > 0 ? (

                <svg
                  viewBox="0 0 500 260"
                  className="relative z-10 h-full w-full"
                  fill="none"
                >

                  <path
                    d="M65 140 L130 90 L190 120 L245 55 L310 90 L375 45 L440 105"
                    stroke="white"
                    strokeWidth="2"
                    strokeDasharray="5 5"
                    opacity=".7"
                  />

                  <path
                    d="M65 140 L120 205 L190 120 L270 200 L310 90 L390 175 L440 105"
                    stroke="white"
                    strokeWidth="2"
                    strokeDasharray="5 5"
                    opacity=".7"
                  />

                  <path
                    d="M130 90 L120 205 M245 55 L270 200 M375 45 L390 175"
                    stroke="white"
                    strokeWidth="1.5"
                    opacity=".4"
                  />

                  {[
                    [65, 140],
                    [130, 90],
                    [190, 120],
                    [245, 55],
                    [310, 90],
                    [375, 45],
                    [440, 105],
                    [120, 205],
                    [270, 200],
                    [390, 175],
                  ].map(([x, y], i) => (
                    <g key={i}>
                      <circle
                        cx={x}
                        cy={y}
                        r="12"
                        fill="white"
                        opacity=".12"
                      />
                      <circle
                        cx={x}
                        cy={y}
                        r="5"
                        fill="white"
                      />
                    </g>
                  ))}

                  <circle
                    cx="245"
                    cy="55"
                    r="18"
                    stroke="#b8f7d5"
                    strokeWidth="2"
                    opacity=".8"
                  />

                </svg>

              ) : (

                <div className="relative z-10 text-center">

                  <Network
                    size={55}
                    strokeWidth={1}
                    className="mx-auto mb-3 opacity-60"
                  />

                  <p className="text-sm font-semibold">
                    Network Belum Tersedia
                  </p>

                  <p className="mt-1 text-[10px] text-white/70">
                    Belum ada data jaringan jalan OSM.
                  </p>

                </div>

              )}

              <div className="absolute bottom-3 left-3 rounded bg-black/15 px-2 py-1 text-[9px] text-white/80">
                {numberFormat(summary.totalNodes)} Nodes Connected
              </div>

            </div>

            {/* NETWORK STATISTICS */}

            <div className="grid grid-cols-3 border-t border-white/20">

              <div className="px-2 py-3 text-center">
                <Users
                  size={20}
                  className="mx-auto mb-1 opacity-80"
                />

                <p className="text-lg font-bold">
                  {numberFormat(summary.totalNodes)}
                </p>

                <p className="text-[9px] text-white/70">
                  Nodes
                </p>
              </div>

              <div className="border-x border-white/20 px-2 py-3 text-center">
                <Route
                  size={20}
                  className="mx-auto mb-1 opacity-80"
                />

                <p className="text-lg font-bold">
                  {numberFormat(summary.totalEdges)}
                </p>

                <p className="text-[9px] text-white/70">
                  Edges
                </p>
              </div>

              <div className="px-2 py-3 text-center">
                <Compass
                  size={20}
                  className="mx-auto mb-1 opacity-80"
                />

                <p className="text-lg font-bold">
                  {numberFormat(summary.totalSearches)}
                </p>

                <p className="text-[9px] text-white/70">
                  Searches
                </p>
              </div>

            </div>

          </div>

        </div>

        {/* ================= BOTTOM SECTION ================= */}

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">

          {/* OSM STATUS */}

          <div className="overflow-hidden border border-[#dee2e6] bg-white">

            <div className="flex items-center justify-between border-b border-[#dee2e6] px-4 py-3">

              <div className="flex items-center gap-2">
                <Database size={15} className="text-[#343a40]" />

                <h2 className="text-[13px] font-medium text-[#343a40]">
                  Infrastruktur OpenStreetMap
                </h2>
              </div>

              <span
                className={`flex items-center gap-1 rounded px-2 py-1 text-[9px] font-semibold ${
                  summary.totalNodes > 0
                    ? "bg-[#d4edda] text-[#155724]"
                    : "bg-[#fff3cd] text-[#856404]"
                }`}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-current" />

                {summary.totalNodes > 0
                  ? "Active"
                  : "Not Available"}
              </span>

            </div>

            <div className="grid grid-cols-2 gap-3 p-4">

              <div className="border-l-[3px] border-[#17a2b8] bg-[#f4f6f9] p-4">
                <p className="text-[10px] text-[#6c757d]">
                  Total Nodes
                </p>

                <p className="mt-1 text-2xl font-bold text-[#343a40]">
                  {numberFormat(summary.totalNodes)}
                </p>
              </div>

              <div className="border-l-[3px] border-[#28a745] bg-[#f4f6f9] p-4">
                <p className="text-[10px] text-[#6c757d]">
                  Total Edges
                </p>

                <p className="mt-1 text-2xl font-bold text-[#343a40]">
                  {numberFormat(summary.totalEdges)}
                </p>
              </div>

            </div>

            <div className="border-t border-[#dee2e6] px-4 py-3">

              <div className="flex items-center justify-between gap-3">

                <span className="text-[10px] text-[#6c757d]">
                  Infrastruktur graf jalan lokal
                </span>

                <span className="flex items-center gap-1 text-[10px] text-[#28a745]">
                  <CheckCircle2 size={12} />
                  A* Routing
                </span>

              </div>

            </div>

          </div>

          {/* TOP DESTINATIONS */}

          <div className="overflow-hidden border border-[#dee2e6] bg-white">

            <div className="flex items-center justify-between border-b border-[#dee2e6] px-4 py-3">

              <div className="flex items-center gap-2">
                <TrendingUp size={15} className="text-[#343a40]" />

                <h2 className="text-[13px] font-medium text-[#343a40]">
                  Destinasi Terpopuler
                </h2>
              </div>

              <span className="bg-[#17a2b8] px-2 py-1 text-[9px] text-white">
                Top Destinations
              </span>

            </div>

            <div className="p-4">

              {stats.topDestinations.length === 0 ? (

                <div className="flex h-[170px] flex-col items-center justify-center text-center">

                  <Globe2
                    size={35}
                    className="text-[#adb5bd]"
                  />

                  <p className="mt-2 text-xs font-semibold text-[#495057]">
                    Belum Ada Data
                  </p>

                  <p className="mt-1 text-[10px] text-[#6c757d]">
                    Belum ada pencarian destinasi.
                  </p>

                </div>

              ) : (

                <div className="h-[190px] w-full">

                  <ResponsiveContainer width="100%" height="100%">

                    <BarChart
                      data={stats.topDestinations}
                      margin={{
                        top: 5,
                        right: 5,
                        left: -20,
                        bottom: 25,
                      }}
                      barCategoryGap="35%"
                    >

                      <CartesianGrid
                        stroke="#e9ecef"
                        strokeDasharray="3 4"
                        vertical={false}
                      />

                      <XAxis
                        dataKey="name"
                        axisLine={false}
                        tickLine={false}
                        tick={{
                          fill: "#6c757d",
                          fontSize: 9,
                        }}
                        interval={0}
                        angle={-20}
                        textAnchor="end"
                        height={45}
                      />

                      <YAxis
                        axisLine={false}
                        tickLine={false}
                        tick={{
                          fill: "#6c757d",
                          fontSize: 10,
                        }}
                        allowDecimals={false}
                      />

                      <Tooltip
                        contentStyle={{
                          background: "#fff",
                          border: "1px solid #dee2e6",
                          borderRadius: "2px",
                          fontSize: "10px",
                        }}
                      />

                      <Bar
                        dataKey="count"
                        name="Jumlah Pencarian"
                        fill="#17a2b8"
                        radius={[2, 2, 0, 0]}
                        maxBarSize={35}
                      />

                    </BarChart>

                  </ResponsiveContainer>

                </div>

              )}

            </div>

            <div className="flex items-center justify-between border-t border-[#dee2e6] px-4 py-3">

              <span className="text-[10px] text-[#6c757d]">
                Berdasarkan pencarian rute
              </span>

              <span className="flex items-center gap-1 text-[10px] font-medium text-[#17a2b8]">
                <TrendingUp size={12} />
                Popularitas
              </span>

            </div>

          </div>

        </div>

        {/* ================= SYSTEM WARNING ================= */}

        {summary.totalNodes === 0 && (

          <div className="border border-[#ffeeba] bg-[#fff3cd] p-4">

            <div className="flex items-start gap-3">

              <Network
                size={20}
                className="mt-1 shrink-0 text-[#856404]"
              />

              <div className="min-w-0">

                <h3 className="text-[13px] font-semibold text-[#856404]">
                  Graf Jalan OSM Belum Tersedia
                </h3>

                <p className="mt-1 text-[11px] leading-5 text-[#856404]">
                  Tabel road_nodes dan road_edges masih kosong.
                  Pencarian rute saat ini otomatis memakai
                  pembanding eksternal.
                </p>

                <code className="mt-3 inline-block max-w-full break-all bg-white px-3 py-2 text-[10px] text-[#495057]">
                  node --experimental-strip-types scripts/import-osm.ts
                </code>

                <p className="mt-2 text-[10px] text-[#856404]">
                  Jalankan perintah tersebut untuk mengimpor
                  jaringan jalan Provinsi Banten.
                </p>

              </div>

            </div>

          </div>

        )}

        {/* ================= FOOTER ================= */}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#dee2e6] pt-4">

          <p className="text-[10px] text-[#6c757d]">
            © {new Date().getFullYear()} Bantengo Administration
          </p>

          <p className="flex items-center gap-1.5 text-[10px] text-[#6c757d]">
            <CalendarDays size={12} />
            Smart Router Finder Wisata Banten
          </p>

        </div>

      </div>

    </div>
  );
}
