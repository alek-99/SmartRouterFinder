import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import {
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  Clock,
  Compass,
  Images,
  MapPin,
  Navigation,
  Star,
  Ticket,
} from "lucide-react";

import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";
import RatingSection from "@/components/public/RatingSection";
import SmartRouterWidget from "@/components/route/SmartRouterWidget";
import { getDestinationBySlug, getSiteSettings } from "@/lib/data/public";
import "@/app/wisata.css";
import { publicEnv } from "@/lib/env";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const { destination } = await getDestinationBySlug(slug);

  if (!destination) {
    return { title: "Wisata Tidak Ditemukan" };
  }

  const title = `${destination.name} – Wisata Banten`;
  const description =
    destination.description?.replace(/\s+/g, " ").trim().slice(0, 155) ||
    `Temukan informasi dan rute menuju ${destination.name}, ${destination.city || "Banten"}.`;
  const url = `${publicEnv.appUrl.replace(/\/$/, "")}/wisata/${destination.slug}`;
  const image = destination.cover_url || "/image-tag.png";

  return {
    title,
    description,
    alternates: {
      canonical: `/wisata/${destination.slug}`,
    },
    openGraph: {
      type: "article",
      title,
      description,
      url,
      images: [{ url: image, alt: `Foto ${destination.name}` }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

async function DestinationDetailContent({
  paramsPromise,
}: {
  paramsPromise: Promise<{ slug: string }>;
}) {
  await connection();

  const { slug } = await paramsPromise;
  const [{ destination, images, ratings }, settings] = await Promise.all([
    getDestinationBySlug(slug),
    getSiteSettings(),
  ]);

  if (!destination) {
    notFound();
  }

  const destinationUrl = `${publicEnv.appUrl.replace(/\/$/, "")}/wisata/${destination.slug}`;
  const destinationSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "TouristAttraction",
        name: destination.name,
        description:
          destination.description ||
          `Destinasi wisata di ${destination.city || "Provinsi Banten"}.`,
        url: destinationUrl,
        image: destination.cover_url || undefined,
        address: {
          "@type": "PostalAddress",
          streetAddress: destination.address || undefined,
          addressLocality: destination.city || undefined,
          addressRegion: "Banten",
          addressCountry: "ID",
        },
        geo: {
          "@type": "GeoCoordinates",
          latitude: destination.latitude,
          longitude: destination.longitude,
        },
        ...(destination.total_ratings && destination.avg_stars
          ? {
              aggregateRating: {
                "@type": "AggregateRating",
                ratingValue: destination.avg_stars,
                ratingCount: destination.total_ratings,
                bestRating: 5,
                worstRating: 1,
              },
            }
          : {}),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Beranda",
            item: publicEnv.appUrl.replace(/\/$/, ""),
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Wisata Banten",
            item: `${publicEnv.appUrl.replace(/\/$/, "")}/wisata`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: destination.name,
            item: destinationUrl,
          },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(destinationSchema).replace(/</g, "\\u003c"),
        }}
      />
      <main className="destination-page flex-grow-1">
        <div className="container destination-container">
          {/* Breadcrumb */}
          <nav className="destination-breadcrumb" aria-label="Breadcrumb">
            <Link href="/wisata" className="destination-back-link">
              <ArrowLeft size={16} />
              <span>Kembali ke Katalog Wisata</span>
            </Link>
            <span className="destination-breadcrumb-label">
              DESTINASI WISATA / DETAIL
            </span>
          </nav>

          {/* Hero Section */}
          <section className="destination-hero">
            <div className="row g-4 g-xl-5 align-items-start">
              {/* Left Column: Cover Image & Gallery */}
              <div className="col-lg-7">
                <div className="destination-cover">
                  {destination.cover_url ? (
                    <Image
                      src={destination.cover_url}
                      alt={destination.name}
                      fill
                      priority
                      sizes="(max-width: 991px) 100vw, 58vw"
                      className="destination-cover-image"
                      unoptimized
                    />
                  ) : (
                    <div className="destination-no-image">
                      <Images size={42} />
                      <span>Tidak ada foto sampul</span>
                    </div>
                  )}

                  <div className="destination-cover-overlay" />

                  {destination.category && (
                    <span className="destination-category">
                      {destination.category.name}
                    </span>
                  )}

                  <div className="destination-cover-caption">
                    <span>DISCOVER BANTEN</span>
                    <h1>{destination.name}</h1>
                    <p>
                      <MapPin size={15} />
                      {destination.city || "Provinsi Banten"}
                    </p>
                  </div>
                </div>

                {/* Photo Gallery */}
                {images.length > 0 && (
                  <div className="destination-gallery">
                    <div className="destination-section-label">
                      <div>
                        <span className="destination-overline">
                          PHOTO COLLECTION
                        </span>
                        <h3>Gallery.</h3>
                      </div>
                      <span className="destination-photo-count">
                        {images.length} FOTO
                      </span>
                    </div>

                    <div className="row g-2 g-md-3">
                      {images.map((img) => (
                        <div key={img.id} className="col-4 col-sm-3">
                          <div className="destination-gallery-item">
                            <Image
                              src={img.image_url}
                              alt={img.caption || destination.name}
                              fill
                              sizes="(max-width: 575px) 33vw, 180px"
                              className="destination-gallery-image"
                              unoptimized
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Right Column: Destination Info */}
              <div className="col-lg-5">
                <div className="destination-info">
                  <div className="destination-meta">
                    <span>
                      <MapPin size={15} />
                      {destination.city || "Banten"}
                    </span>
                    <span className="destination-rating">
                      <Star size={15} fill="currentColor" />
                      {destination.avg_stars
                        ? destination.avg_stars.toFixed(1)
                        : "N/A"}
                      <small>({destination.total_ratings || 0} ulasan)</small>
                    </span>
                  </div>

                  <div className="destination-info-heading">
                    <span className="destination-overline">
                      DESTINATION OVERVIEW
                    </span>
                    <h2>{destination.name}</h2>
                    {destination.category && (
                      <span className="destination-category-text">
                        {destination.category.name}
                      </span>
                    )}
                  </div>

                  <p className="destination-description">
                    {destination.description ||
                      "Destinasi wisata unggulan di Provinsi Banten."}
                  </p>

                  {/* Operational & Ticket Cards */}
                  <div className="destination-info-grid">
                    <div className="destination-info-card">
                      <div className="destination-info-icon blue">
                        <Clock size={19} />
                      </div>
                      <div>
                        <span>JAM OPERASIONAL</span>
                        <strong>
                          {destination.open_hours || "Setiap hari"}
                        </strong>
                      </div>
                    </div>

                    <div className="destination-info-card">
                      <div className="destination-info-icon orange">
                        <Ticket size={19} />
                      </div>
                      <div>
                        <span>HARGA TIKET</span>
                        <strong>
                          {destination.ticket_price || "Menyesuaikan lokasi"}
                        </strong>
                      </div>
                    </div>
                  </div>

                  {/* Address & Coordinates */}
                  {destination.address && (
                    <div className="destination-address">
                      <div className="destination-address-heading">
                        <Navigation size={16} />
                        <strong>Lokasi Destinasi</strong>
                      </div>
                      <p>{destination.address}</p>
                      <div className="destination-coordinates">
                        <span>LAT {destination.latitude.toFixed(5)}</span>
                        <span>LNG {destination.longitude.toFixed(5)}</span>
                      </div>
                    </div>
                  )}

                  {/* Route CTA */}
                  <a href="#cari-rute" className="destination-route-link">
                    <span>
                      <Compass size={18} />
                      Temukan Rute Perjalanan
                    </span>
                    <ArrowUpRight size={19} />
                  </a>

                  <div className="destination-info-footer">
                    <CalendarDays size={14} />
                    <span>Rencanakan perjalanan wisata Anda di Banten</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Smart Router Section */}
          <section id="cari-rute" className="destination-router-section">
            

            <SmartRouterWidget
              destinations={[destination]}
              fixedDestinationId={destination.id}
            />
          </section>

          {/* Ratings Section */}
          <section className="destination-rating-section">
            <div className="destination-section-heading">
              <div>
                <span className="destination-overline">TRAVELER REVIEWS</span>
                <h2>
                  Visitor <span>stories.</span>
                </h2>
              </div>
              <p>
                Bagikan pengalaman dan ulasan Anda untuk membantu wisatawan lain
                mengenal destinasi ini.
              </p>
            </div>

            <RatingSection
              destinationId={destination.id}
              initialRatings={ratings}
              initialAvg={destination.avg_stars ?? null}
              initialTotal={destination.total_ratings ?? 0}
            />
          </section>
        </div>
      </main>

      <Footer settings={settings} />
    </>
  );
}

export default function DestinationDetailPage({ params }: PageProps) {
  return (
    <div className="destination-layout d-flex flex-column min-vh-100">
      <Navbar />

      <Suspense
        fallback={
          <main className="destination-loading flex-grow-1 d-flex align-items-center justify-content-center">
            <div className="text-center">
              <div className="spinner-border text-primary mb-3" role="status" />
              <p>Memuat detail destinasi...</p>
            </div>
          </main>
        }
      >
        <DestinationDetailContent paramsPromise={params} />
      </Suspense>
    </div>
  );
}