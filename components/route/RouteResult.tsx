import {
  Clock,
  MapPin,
  Route,
  Star,
  TrendingUp,
  Timer,
  CheckCircle2,
} from "lucide-react";
import type { RouteAlternative } from "@/types/route";

interface RouteResultsProps {
  routes: RouteAlternative[];
  selectedRouteId?: number;
  onSelectRoute?: (id: number) => void;
}

function formatDuration(minutes: number) {
  const totalMinutes = Math.round(minutes);
  const hours = Math.floor(totalMinutes / 60);
  const remainingMinutes = totalMinutes % 60;
  if (hours === 0) return `${remainingMinutes} menit`;
  if (remainingMinutes === 0) return `${hours} jam`;
  return `${hours} jam ${remainingMinutes} menit`;
}

const ROUTE_COLORS = [
  { dot: "bg-blue-500", text: "text-blue-400", border: "border-blue-500/30", bg: "bg-blue-500/8", ring: "ring-blue-500/20" },
  { dot: "bg-amber-500", text: "text-amber-400", border: "border-amber-500/30", bg: "bg-amber-500/8", ring: "ring-amber-500/20" },
  { dot: "bg-purple-500", text: "text-purple-400", border: "border-purple-500/30", bg: "bg-purple-500/8", ring: "ring-purple-500/20" },
];

export default function RouteResults({
  routes,
  selectedRouteId,
  onSelectRoute,
}: RouteResultsProps) {
  if (routes.length === 0) return null;

  const shortest = Math.min(...routes.map((r) => r.distance_km));
  const longest = Math.max(...routes.map((r) => r.distance_km));
  const rangeKm = longest - shortest;

  return (
    <section className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">Alternatif Rute</h2>
          <p className="mt-1 text-sm text-slate-400">
            {routes.length} alternatif perjalanan ditemukan menuju Ciboleger
          </p>
        </div>
        <div className="rounded-full border border-blue-500/20 bg-blue-500/8 px-3 py-1 text-xs font-medium text-blue-400">
          <TrendingUp size={12} className="inline mr-1" />
          Diurutkan: Jarak Terpendek
        </div>
      </div>

      {/* Route Cards */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {routes.map((route, idx) => {
          const color = ROUTE_COLORS[idx] ?? ROUTE_COLORS[0];
          const isSelected =
            selectedRouteId !== undefined
              ? selectedRouteId === route.id
              : route.recommended;
          const progressPct =
            rangeKm > 0
              ? 100 - ((route.distance_km - shortest) / rangeKm) * 60
              : 100;

          return (
            <article
              key={route.id}
              onClick={() => onSelectRoute?.(route.id)}
              className={`relative overflow-hidden rounded-2xl border p-5 cursor-pointer transition-all duration-300 ${
                isSelected
                  ? `${color.border} ${color.bg} ring-1 ${color.ring} shadow-lg`
                  : "border-white/8 bg-slate-900/60 hover:border-white/15 hover:bg-slate-900/80"
              }`}
            >
              {/* Selected indicator */}
              {isSelected && (
                <div className="absolute top-3 right-3">
                  <CheckCircle2 size={18} className={color.text} />
                </div>
              )}

              {/* Recommended badge */}
              {route.recommended && (
                <div className={`inline-flex items-center gap-1.5 rounded-full ${color.bg} border ${color.border} px-2.5 py-1 text-xs font-medium ${color.text} mb-4`}>
                  <Star size={11} className="fill-current" />
                  Rekomendasi – Jarak Terpendek
                </div>
              )}

              {/* Route label */}
              <div className="flex items-center gap-2 mb-4">
                <div className={`h-3 w-3 rounded-full ${color.dot}`} />
                <h3 className="font-semibold text-white text-sm">
                  Rute Alternatif {route.id}
                </h3>
                {route.rank && (
                  <span className="ml-auto text-xs text-slate-500">
                    Peringkat #{route.rank}
                  </span>
                )}
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-white/5 bg-white/3 p-3.5">
                  <div className="flex items-center gap-1.5 text-slate-500 text-xs mb-1.5">
                    <Route size={13} />
                    Jarak
                  </div>
                  <p className="text-2xl font-bold text-white">
                    {route.distance_km.toFixed(1)}
                    <span className="text-sm font-normal text-slate-400 ml-1">
                      km
                    </span>
                  </p>
                </div>

                <div className="rounded-xl border border-white/5 bg-white/3 p-3.5">
                  <div className="flex items-center gap-1.5 text-slate-500 text-xs mb-1.5">
                    <Timer size={13} />
                    Estimasi
                  </div>
                  <p className="text-sm font-bold text-white leading-tight">
                    {formatDuration(route.duration_minutes)}
                  </p>
                </div>
              </div>

              {/* Distance progress bar */}
              <div className="mt-4">
                <div className="flex justify-between text-xs text-slate-600 mb-1">
                  <span>Efisiensi rute</span>
                  <span>{progressPct.toFixed(0)}%</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-white/5 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${
                      route.recommended
                        ? "bg-gradient-to-r from-blue-500 to-emerald-500"
                        : idx === 1
                        ? "bg-amber-500"
                        : "bg-purple-500"
                    }`}
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>

              {/* Footer note */}
              <div className="mt-4 flex items-start gap-1.5 text-xs text-slate-600">
                <MapPin size={12} className="mt-0.5 shrink-0" />
                <p>Data berdasarkan OSRM routing engine · OpenStreetMap</p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
