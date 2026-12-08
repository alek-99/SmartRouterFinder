
"use client";

import { useRef } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  MapPin,
  MoveUpRight,
} from "lucide-react";
import type { Destination } from "@/types";
import "@/app/hero-showcase.css"
interface Props {
  destinations: Destination[];
}

export default function HeroDestinationShowcase({
  destinations,
}: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const items = destinations
    .filter((destination) => destination.cover_url)
    .slice(0, 8);

  const scroll = (direction: "left" | "right") => {
    scrollRef.current?.scrollBy({
      left: direction === "right" ? 320 : -320,
      behavior: "smooth",
    });
  };

  return (
    <section className="hero-showcase">
      <div className="hero-showcase-heading">
        <div>
          <span className="hero-showcase-eyebrow">
            EXPLORE BANTEN
          </span>

          <h2>
            Places worth
            <br />
            <span>remembering.</span>
          </h2>
        </div>

        <div className="hero-showcase-controls">
          <button
            type="button"
            onClick={() => scroll("left")}
            aria-label="Geser ke kiri"
          >
            <ArrowLeft size={19} />
          </button>

          <button
            type="button"
            onClick={() => scroll("right")}
            aria-label="Geser ke kanan"
          >
            <ArrowRight size={19} />
          </button>
        </div>
      </div>

      <div
        className="hero-showcase-track"
        ref={scrollRef}
      >
        {items.map((destination, index) => (
          <Link
            href={`/wisata/${destination.slug}`}
            key={destination.id}
            className={`hero-showcase-card ${
              index % 3 === 0
                ? "card-left"
                : index % 3 === 1
                  ? "card-center"
                  : "card-right"
            }`}
          >
            <div className="hero-showcase-card-inner">

              {/* FRONT */}
              <div className="hero-showcase-front">
                <img
                  src={destination.cover_url!}
                  alt={destination.name}
                  loading={index < 2 ? "eager" : "lazy"}
                />

                <div className="hero-showcase-overlay" />

                <span className="hero-showcase-number">
                  {String(index + 1).padStart(2, "0")}
                </span>

                <div className="hero-showcase-content">
                  {destination.category?.name && (
                    <span className="hero-showcase-category">
                      {destination.category.name}
                    </span>
                  )}

                  <h3>{destination.name}</h3>

                  <div className="hero-showcase-location">
                    <MapPin size={13} />
                    <span>
                      {destination.city || "Banten"}
                    </span>
                  </div>
                </div>

                <div className="hero-showcase-arrow">
                  <MoveUpRight size={18} />
                </div>
              </div>

              {/* BACK */}
              <div className="hero-showcase-back">
                <span className="hero-showcase-back-number">
                  DESTINATION {String(index + 1).padStart(2, "0")}
                </span>

                <div className="hero-showcase-back-content">
                  <span className="hero-showcase-category">
                    {destination.category?.name || "WISATA BANTEN"}
                  </span>

                  <h3>{destination.name}</h3>

                  <div className="hero-showcase-location">
                    <MapPin size={14} />
                    <span>
                      {destination.city || "Banten"}
                    </span>
                  </div>

                  <span className="hero-showcase-discover">
                    EXPLORE DESTINATION
                    <MoveUpRight size={16} />
                  </span>
                </div>
              </div>

            </div>
          </Link>
        ))}

        {items.length === 0 && (
          <div className="hero-showcase-empty">
            Destinasi wisata belum tersedia.
          </div>
        )}
      </div>

      <div className="hero-showcase-footer">
        <span>
          {String(items.length).padStart(2, "0")} DESTINATIONS
        </span>

        <span>
          HOVER TO EXPLORE
          <ArrowRight size={14} />
        </span>
      </div>
    </section>
  );
}
