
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
import "@/app/DestinationCatalog.css";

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
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedCity, setSelectedCity] = useState("all");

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
        const hay = `
          ${d.name}
          ${d.city ?? ""}
          ${d.description ?? ""}
          ${d.address ?? ""}
        `.toLowerCase();

        if (!hay.includes(q)) return false;
      }

      return true;
    });
  }, [
    initialDestinations,
    search,
    selectedCategory,
    selectedCity,
  ]);

  const visibleList = compact
    ? filtered.slice(0, 6)
    : filtered;
  const Heading = compact ? "h2" : "h1";

  return (
    <section className="destination-section">

      {/* HEADER */}
      <div className="destination-heading mb-5">
        <div className="destination-eyebrow mb-3">
          EXPLORE BANTEN
        </div>

        <Heading className="destination-title">
          Destinasi Wisata <br />
          <span>Banten</span>
        </Heading>

        <p className="destination-subtitle">
          Temukan berbagai destinasi wisata terbaik di Provinsi
          Banten. Jelajahi keindahan alam, budaya, dan pengalaman
          menarik di setiap perjalanan.
        </p>
      </div>

      {/* SEARCH AND FILTER */}
      <div className="destination-filter mb-5">

        <div className="row g-3 align-items-center">

          <div className="col-lg-8">
            <div className="destination-search">
              <Search size={18} />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari destinasi wisata..."
                aria-label="Cari destinasi wisata"
              />

              {search && (
                <button
                  type="button"
                  className="destination-clear"
                  onClick={() => setSearch("")}
                  aria-label="Hapus pencarian"
                >
                  &times;
                </button>
              )}
            </div>
          </div>

          <div className="col-lg-4">
            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              aria-label="Filter Kabupaten/Kota"
              className="form-select destination-select"
            >
              <option value="all">Semua Kabupaten / Kota</option>

              {cities.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
          </div>

        </div>

        {/* CATEGORY FILTER */}
        <div className="destination-categories mt-4">

          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={`destination-category ${
              selectedCategory === "all" ? "active" : ""
            }`}
          >
            Semua Kategori
          </button>

          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.slug)}
              className={`destination-category ${
                selectedCategory === cat.slug ? "active" : ""
              }`}
            >
              {cat.name}
            </button>
          ))}

        </div>

      </div>

      {/* RESULT HEADER */}
      <div className="destination-result-header d-flex justify-content-between align-items-center mb-4">
        <div>
          <span className="destination-result-label">
            DESTINATIONS
          </span>

          <h3 className="destination-result-title">
            Places to discover
          </h3>
        </div>

        <span className="destination-result-count">
          {filtered.length} Destinasi
        </span>
      </div>

      {/* EMPTY STATE */}
      {visibleList.length === 0 ? (

        <div className="destination-empty">
          <Compass size={42} strokeWidth={1.2} />

          <h4>Wisata tidak ditemukan</h4>

          <p>
            Coba ubah kata kunci pencarian atau filter
            kategori dan kabupaten.
          </p>

          <button
            type="button"
            className="btn btn-outline-dark btn-sm px-4"
            onClick={() => {
              setSearch("");
              setSelectedCategory("all");
              setSelectedCity("all");
            }}
          >
            Reset Filter
          </button>
        </div>

      ) : (

        <div className="row g-4">

          {visibleList.map((dest, idx) => (

            <div
              className="col-md-6 col-lg-4"
              key={dest.id}
            >
              <motion.article
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{
                  duration: 0.4,
                  delay: Math.min(idx * 0.05, 0.25),
                }}
                className="destination-card h-100"
              >

                {/* IMAGE */}
                <Link
                  href={`/wisata/${dest.slug}`}
                  className="destination-image"
                >
                  {dest.cover_url ? (
                    <img
                      src={dest.cover_url}
                      alt={dest.name}
                      loading="lazy"
                    />
                  ) : (
                    <div className="destination-no-image">
                      <Compass size={42} strokeWidth={1.2} />
                    </div>
                  )}

                  {dest.category && (
                    <span className="destination-image-category">
                      {dest.category.name}
                    </span>
                  )}

                  <div className="destination-rating">
                    <Star
                      size={13}
                      fill="currentColor"
                    />

                    <span>
                      {dest.avg_stars
                        ? dest.avg_stars.toFixed(1)
                        : "Baru"}
                    </span>

                    {dest.total_ratings ? (
                      <small>
                        ({dest.total_ratings})
                      </small>
                    ) : null}
                  </div>
                </Link>

                {/* CONTENT */}
                <div className="destination-card-body">

                  <div className="destination-location">
                    <MapPin size={14} />

                    <span>
                      {dest.city || "Provinsi Banten"}
                    </span>
                  </div>

                  <h4 className="destination-name">
                    {dest.name}
                  </h4>

                  <p className="destination-description">
                    {dest.description ||
                      "Destinasi wisata unggulan di Provinsi Banten."}
                  </p>

                  {/* INFORMATION */}
                  <div className="destination-information">

                    {dest.open_hours && (
                      <div>
                        <Clock size={14} />
                        <span>{dest.open_hours}</span>
                      </div>
                    )}

                    {dest.ticket_price && (
                      <div>
                        <Ticket size={14} />
                        <span>{dest.ticket_price}</span>
                      </div>
                    )}

                  </div>

                  {/* DETAIL BUTTON */}
                  <Link
                    href={`/wisata/${dest.slug}`}
                    className="destination-link"
                  >
                    <span>Explore Destination</span>

                    <ArrowRight size={16} />
                  </Link>

                </div>

              </motion.article>
            </div>

          ))}

        </div>
      )}

      {/* VIEW ALL */}
      {compact && filtered.length > 6 && (
        <div className="text-center mt-5">
          <Link
            href="/wisata"
            className="destination-view-all"
          >
            View All Destinations

            <ArrowRight size={16} />
          </Link>
        </div>
      )}

    </section>
  );
}
