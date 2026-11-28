import { supabase } from "@/lib/supabase/client";
import {
  MapPin,
  BookOpen,
  Route,
  TrendingUp,
  Users,
  Activity,
  Calendar,
  Star,
  CheckCircle,
  XCircle,
  BarChart3,
} from "lucide-react";

async function getStats() {
  const [
    { count: destCount },
    { count: activeDestCount },
    { count: wisataCount },
    { data: primaryDest },
  ] = await Promise.all([
    supabase.from("destinations").select("*", { count: "exact", head: true }),
    supabase
      .from("destinations")
      .select("*", { count: "exact", head: true })
      .eq("is_active", true),
    supabase
      .from("wisata_info")
      .select("*", { count: "exact", head: true })
      .catch(() => ({ count: 0 })),
    supabase
      .from("destinations")
      .select("name, latitude, longitude")
      .eq("is_primary", true)
      .limit(1)
      .maybeSingle(),
  ]);

  return {
    destCount: destCount ?? 0,
    activeDestCount: activeDestCount ?? 0,
    wisataCount: wisataCount ?? 0,
    primaryDest,
  };
}

export default async function AdminDashboardPage() {
  const stats = await getStats().catch(() => ({
    destCount: 0,
    activeDestCount: 0,
    wisataCount: 0,
    primaryDest: null,
  }));

  const statCards = [
    {
      label: "Total Destinasi",
      value: stats.destCount,
      icon: MapPin,
      color: "text-blue-400",
      bg: "bg-blue-500/10 border-blue-500/20",
      glow: "shadow-blue-500/10",
    },
    {
      label: "Destinasi Aktif",
      value: stats.activeDestCount,
      icon: CheckCircle,
      color: "text-emerald-400",
      bg: "bg-emerald-500/10 border-emerald-500/20",
      glow: "shadow-emerald-500/10",
    },
    {
      label: "Informasi Wisata",
      value: stats.wisataCount,
      icon: BookOpen,
      color: "text-amber-400",
      bg: "bg-amber-500/10 border-amber-500/20",
      glow: "shadow-amber-500/10",
    },
    {
      label: "Destinasi Utama",
      value: stats.primaryDest?.name ?? "Belum diatur",
      icon: Star,
      color: "text-purple-400",
      bg: "bg-purple-500/10 border-purple-500/20",
      glow: "shadow-purple-500/10",
      isText: true,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          <p className="mt-1 text-sm text-slate-400">
            Ringkasan statistik sistem Smart Router Finder
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/8 px-3 py-1.5 text-xs text-emerald-400">
          <Activity size={12} />
          Sistem Aktif
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className={`card-3d rounded-2xl border ${card.bg} p-5 hover:shadow-xl ${card.glow} transition-all duration-300`}
            >
              <div className="flex items-start justify-between">
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.bg} ${card.color}`}
                >
                  <Icon size={20} />
                </div>
                <TrendingUp size={14} className="text-slate-600" />
              </div>
              <div className="mt-4">
                <p className="text-xs text-slate-500 uppercase tracking-wide font-medium">
                  {card.label}
                </p>
                <p
                  className={`mt-1 font-bold text-white ${
                    card.isText ? "text-sm mt-2" : "text-3xl"
                  }`}
                >
                  {card.value}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Overview Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* System Info */}
        <div className="lg:col-span-2 rounded-2xl border border-white/8 bg-slate-900/60 p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/15 text-blue-400">
              <BarChart3 size={18} />
            </div>
            <h2 className="text-base font-semibold text-white">
              Informasi Sistem
            </h2>
          </div>

          <div className="space-y-4">
            {[
              {
                label: "Routing Engine",
                value: "OSRM (Open Source Routing Machine)",
                status: "online",
              },
              {
                label: "Geocoding API",
                value: "Nominatim · OpenStreetMap",
                status: "online",
              },
              {
                label: "Database",
                value: "Supabase PostgreSQL",
                status: "online",
              },
              {
                label: "Peta",
                value: "Leaflet · CartoDB Dark Matter",
                status: "online",
              },
              {
                label: "Destinasi Utama",
                value: stats.primaryDest
                  ? `${stats.primaryDest.name} (${stats.primaryDest.latitude?.toFixed(4)}, ${stats.primaryDest.longitude?.toFixed(4)})`
                  : "Belum dikonfigurasi",
                status: stats.primaryDest ? "online" : "warning",
              },
            ].map((item) => (
              <div
                key={item.label}
                className="flex items-center justify-between py-3 border-b border-white/5 last:border-0"
              >
                <div>
                  <p className="text-sm font-medium text-slate-300">
                    {item.label}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">{item.value}</p>
                </div>
                <div
                  className={`flex items-center gap-1.5 text-xs rounded-full px-2.5 py-1 ${
                    item.status === "online"
                      ? "bg-emerald-500/10 text-emerald-400"
                      : "bg-amber-500/10 text-amber-400"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      item.status === "online"
                        ? "bg-emerald-400"
                        : "bg-amber-400"
                    }`}
                  />
                  {item.status === "online" ? "Aktif" : "Periksa"}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="rounded-2xl border border-white/8 bg-slate-900/60 p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-500/15 text-purple-400">
              <Route size={18} />
            </div>
            <h2 className="text-base font-semibold text-white">Aksi Cepat</h2>
          </div>

          <div className="space-y-3">
            {[
              {
                href: "/admin/dashboard/destinations",
                label: "Kelola Destinasi",
                desc: "Tambah atau edit titik wisata",
                icon: MapPin,
                color: "text-blue-400 bg-blue-500/10",
              },
              {
                href: "/admin/dashboard/wisata",
                label: "Edit Informasi Wisata",
                desc: "Update konten informasi Baduy",
                icon: BookOpen,
                color: "text-amber-400 bg-amber-500/10",
              },
              {
                href: "/admin/dashboard/settings",
                label: "Pengaturan Sistem",
                desc: "Konfigurasi dan preferensi",
                icon: Activity,
                color: "text-emerald-400 bg-emerald-500/10",
              },
              {
                href: "/route",
                label: "Lihat Halaman Rute",
                desc: "Buka sistem pencarian rute",
                icon: Route,
                color: "text-purple-400 bg-purple-500/10",
                external: true,
              },
            ].map((action) => {
              const Icon = action.icon;
              return (
                <a
                  key={action.href}
                  href={action.href}
                  target={action.external ? "_blank" : undefined}
                  rel={action.external ? "noopener noreferrer" : undefined}
                  className="flex items-center gap-3 rounded-xl border border-white/5 p-3.5 hover:border-white/15 hover:bg-white/3 transition-all duration-200 group"
                >
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-lg ${action.color}`}
                  >
                    <Icon size={16} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-300 group-hover:text-white transition-colors">
                      {action.label}
                    </p>
                    <p className="text-xs text-slate-600 mt-0.5 truncate">
                      {action.desc}
                    </p>
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      </div>

      {/* Footer note */}
      <div className="flex items-center gap-2 text-xs text-slate-700">
        <Calendar size={12} />
        <span>
          Data diperbarui secara realtime · {new Date().toLocaleDateString("id-ID", { dateStyle: "long" })}
        </span>
      </div>
    </div>
  );
}
