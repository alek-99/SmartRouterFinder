"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Search,
  MapPin,
  Star,
  ArrowRight,
  Clock,
  Ticket,
  Compass,
} from "lucide-react";
import type { Category, Destination } from "@/types";

interface DestinationCatalogProps {
  initialDestinations: Destination[];
  categories: Category[];
  initialSearch?: string;
  compact?: boolean;
}

export default function DestinationCatalog({
  initialDestinations,
  categories,
  initialSearch = "",
  compact = false,
}: DestinationCatalogProps) {
  const [search, setSearch] = useState(initialSearch);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedCity, setSelectedCity] = useState<string>("all");

  const cities = useMemo(() => {
    const set = new Set<string>();
    for (const d of initialDestinations) {
      if (d.city) set.add(d.city);
    }
    return Array.from(set).sort();
  }, [initialDestinations]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return initialDestinations.filter((d) => {
      if (
        selectedCategory !== "all" &&
        d.category?.slug !== selectedCategory &&
        String(d.category_id) !== selectedCategory
      ) {
        return false;
      }
      if (selectedCity !== "all" && d.city !== selectedCity) {
        return false;
      }
      if (q) {
        const hay = `${d.name} ${d.city ?? ""} ${d.description ?? ""} ${d.address ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [initialDestinations, search, selectedCategory, selectedCity]);

  const visibleList = compact ? filtered.slice(0, 6) : filtered;

  return (
    <div className="space-y-8">
      {/* Filter & Search Bar */}
      <div className="glass-panel rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="grid gap-3 md:grid-cols-[1fr_220px]">
          <div className="relative">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama destinasi wisata Banten (mis: Baduy, Anyer, Sawarna)..."
              className="w-full rounded-xl border border-white/10 bg-slate-900 pl-10 pr-4 py-3 text-sm text-white placeholder-slate-500 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <select
            value={selectedCity}
            onChange={(e) => setSelectedCity(e.target.value)}
            aria-label="Filter Kabupaten/Kota"
            className="rounded-xl border border-white/10 bg-slate-900 px-3.5 py-3 text-sm text-white outline-none focus:border-blue-500"
          >
            <option value="all">Semua Kab / Kota</option>
            {cities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={`rounded-full px-4 py-1.5 text-xs font-medium transition-all ${
              selectedCategory === "all"
                ? "bg-blue-600 text-white shadow-lg shadow-blue-500/30"
                : "border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
            }`}
          >
            Semua Kategori
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.slug)}
              className={`rounded-full px-4 py-1.5 text-xs font-medium transition-all ${
                selectedCategory === cat.slug
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-500/30"
                  : "border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Empty State */}
      {visibleList.length === 0 ? (
        <div className="rounded-3xl border border-white/10 bg-slate-900/50 p-12 text-center">
          <Compass size={36} className="mx-auto text-slate-600 mb-3" />
          <p className="text-base font-semibold text-white">
            Wisata tidak ditemukan
          </p>
          <p className="mt-1 text-sm text-slate-400">
            Coba ubah kata kunci pencarian atau filter kategori/kabupaten.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visibleList.map((dest, idx) => (
            <motion.article
              key={dest.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.35, delay: Math.min(idx * 0.05, 0.25) }}
              className="card-3d group flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-slate-900/75"
            >
              {/* Cover Image */}
              <div className="relative h-52 w-full overflow-hidden bg-slate-800">
                {dest.cover_url ? (
                  <img
                    src={dest.cover_url}
                    alt={dest.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-blue-900/40 to-slate-900">
                    <Compass size={40} className="text-blue-400/50" />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent" />

                {/* Category badge */}
                {dest.category && (
                  <span className="absolute left-4 top-4 rounded-full border border-white/20 bg-slate-950/70 px-3 py-1 text-[11px] font-medium text-cyan-300 backdrop-blur">
                    {dest.category.name}
                  </span>
                )}

                {/* Rating badge */}
                <div className="absolute right-4 top-4 flex items-center gap-1 rounded-full border border-amber-400/30 bg-slate-950/75 px-2.5 py-1 text-xs font-semibold text-amber-300 backdrop-blur">
                  <Star size={12} className="fill-amber-400 text-amber-400" />
                  <span>
                    {dest.avg_stars ? dest.avg_stars.toFixed(1) : "Baru"}
                  </span>
                  {dest.total_ratings ? (
                    <span className="text-[10px] text-slate-400">
                      ({dest.total_ratings})
                    </span>
                  ) : null}
                </div>
              </div>

              {/* Card Body */}
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center gap-1.5 text-xs text-blue-400">
                  <MapPin size={13} />
                  <span>{dest.city || "Provinsi Banten"}</span>
                </div>

                <h3 className="mt-2 text-lg font-bold text-white group-hover:text-blue-300 transition-colors line-clamp-1">
                  {dest.name}
                </h3>

                <p className="mt-2 text-sm text-slate-400 leading-6 line-clamp-2 flex-1">
                  {dest.description ||
                    "Destinasi wisata unggulan di Provinsi Banten."}
                </p>

                <div className="mt-4 flex flex-wrap gap-3 text-[11px] text-slate-400 border-t border-white/8 pt-3.5">
                  {dest.open_hours && (
                    <span className="flex items-center gap-1">
                      <Clock size={12} className="text-emerald-400" />
                      {dest.open_hours}
                    </span>
                  )}
                  {dest.ticket_price && (
                    <span className="flex items-center gap-1 truncate max-w-[180px]">
                      <Ticket size={12} className="text-amber-400 shrink-0" />
                      {dest.ticket_price}
                    </span>
                  )}
                </div>

                <Link
                  href={`/wisata/${dest.slug}`}
                  className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600/90 to-cyan-600/90 px-4 py-2.5 text-xs font-semibold text-white hover:from-blue-500 hover:to-cyan-500 transition-all"
                >
                  Detail & Cari Rute A*
                  <ArrowRight size={14} />
                </Link>
              </div>
            </motion.article>
          ))}
        </div>
      )}

      {compact && filtered.length > 6 && (
        <div className="text-center pt-2">
          <Link
            href="/wisata"
            className="inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-white/5 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10 transition-colors"
          >
            Lihat Semua Wisata Banten ({filtered.length})
            <ArrowRight size={16} />
          </Link>
        </div>
      )}
    </div>
  );
}
