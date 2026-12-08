
import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { publicEnv } from "@/lib/env";

import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import HeroDestinationShowcase from "@/components/public/HeroDestinationShowcase";
import DestinationCatalog from "@/components/public/DestinationCatalog";
import ContactSection from "@/components/public/ContactSection";

import {
  getPublicCategories,
  getPublicDestinations,
  getPublicTestimonials,
  getSiteSettings,
} from "@/lib/data/public";

import {
  ArrowRight,
  Cpu,
  Navigation,
  Network,
  Route,
  Search,
} from "lucide-react";

import "./home.css";

export const metadata: Metadata = {
  title: "Wisata Banten & Rute A*",
  description:
    "Temukan destinasi wisata alam, pantai, dan budaya di Banten. Jelajahi katalog wisata dan hitung rute perjalanan optimal dengan algoritma A*.",
  openGraph: {
    title: "Wisata Banten & Rute A*",
    description:
      "Temukan destinasi wisata alam, pantai, dan budaya di Banten. Jelajahi katalog wisata dan hitung rute perjalanan optimal dengan algoritma A*.",
    url: "/",
    images: [
      {
        url: "/image-tag.png",
        width: 1075,
        height: 530,
        alt: "Pantai wisata di Banten",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Wisata Banten & Rute A*",
    description:
      "Temukan destinasi wisata alam, pantai, dan budaya di Banten. Jelajahi katalog wisata dan hitung rute perjalanan optimal dengan algoritma A*.",
    images: ["/image-tag.png"],
  },
};

const siteUrl = publicEnv.appUrl.replace(/\/$/, "");

/* =========================================
   FEATURES
========================================= */

const features = [
  {
    number: "01",
    icon: Network,
    title: "Algoritma A*",
    description:
      "Pencarian jalur optimal menggunakan fungsi f(n) = g(n) + h(n) pada graf jaringan jalan Provinsi Banten.",
  },
  {
    number: "02",
    icon: Navigation,
    title: "GPS & Geocoding",
    description:
      "Tentukan lokasi awal melalui GPS, pencarian alamat, atau pemilihan titik secara langsung pada peta.",
  },
  {
    number: "03",
    icon: Cpu,
    title: "Analisis Perjalanan",
    description:
      "Ketahui total jarak, estimasi waktu, node yang dieksplorasi, dan performa pencarian rute.",
  },
  {
    number: "04",
    icon: Route,
    title: "Peta Interaktif",
    description:
      "Jelajahi visualisasi rute perjalanan menggunakan OpenStreetMap dengan informasi perjalanan.",
  },
];

/* =========================================
   HOW IT WORKS
========================================= */

const steps = [
  {
    number: "01",
    title: "Pilih Destinasi",
    description:
      "Tentukan tempat wisata di Banten dan lokasi awal perjalanan melalui GPS, pencarian alamat, atau peta.",
  },
  {
    number: "02",
    title: "Proses Algoritma A*",
    description:
      "Sistem menghubungkan koordinat ke node jalan terdekat dan mencari jalur optimal menggunakan priority queue.",
  },
  {
    number: "03",
    title: "Temukan Rute Terbaik",
    description:
      "Lihat jalur perjalanan pada peta lengkap dengan jarak, estimasi waktu, dan statistik pencarian.",
  },
];

/* =========================================
   LOADING FALLBACK
========================================= */

function HomeLoading() {
  return (
    <div className="home-page">
      <div className="container py-5">
        <div className="d-flex flex-column align-items-center justify-content-center text-center py-5">
          <div
            className="spinner-border text-warning mb-3"
            role="status"
            aria-label="Memuat halaman"
          />

          <h5 className="fw-semibold">
            Menyiapkan Bantengo
          </h5>

          <p className="text-secondary small mb-0">
            Sedang memuat informasi destinasi wisata...
          </p>
        </div>
      </div>
    </div>
  );
}

/* =========================================
   HOME CONTENT - DYNAMIC DATA
========================================= */

async function HomeContent() {
  // Semua akses data dinamis berada di dalam
  // komponen yang dibungkus Suspense.

  const [
    destinations,
    categories,
    testimonials,
    settings,
  ] = await Promise.all([
    getPublicDestinations(),
    getPublicCategories(),
    getPublicTestimonials(),
    getSiteSettings(),
  ]);

  return (
    <div className="home-page">

      {/* NAVBAR */}

      <Navbar />

      <main>

        {/* =================================
            HERO SECTION
        ================================= */}

        <section
          className="home-hero position-relative overflow-hidden"
          aria-labelledby="hero-title"
        >
          <div className="container position-relative py-4 py-md-5">

            <div className="row align-items-center g-4 g-lg-5 py-lg-5">

              <div className="col-12 col-lg-7 order-2 order-lg-1">

                <div className="home-hero-showcase">
                  <HeroDestinationShowcase
                    destinations={destinations}
                  />
                </div>

              </div>

              <div className="col-12 col-lg-5 order-1 order-lg-2">

                <div className="home-hero-content">

                  <h1
                    id="hero-title"
                    className="home-hero-title mb-3 mb-md-4"
                  >
                    Jelajahi
                    <br />
                    Wisata di
                    <br />
                    <span>Banten.</span>
                  </h1>

                  <p className="home-hero-description mb-3 mb-md-4">
                    Temukan pesona wisata Banten, mulai dari
                    pantai yang memukau, keindahan alam,
                    kekayaan budaya, hingga destinasi
                    tersembunyi yang menakjubkan.
                  </p>

                  <p className="home-hero-subdescription mb-3 mb-md-4">
                    Jelajahi berbagai destinasi dan temukan
                    rute perjalanan terbaik dengan teknologi
                    pencarian jalur berbasis algoritma A*.
                  </p>

                  {/* SEARCH */}

                  <form
                    action="/wisata"
                    method="GET"
                    role="search"
                    className="home-hero-search d-flex align-items-center mb-4"
                  >

                    <Search
                      size={19}
                      className="flex-shrink-0"
                      aria-hidden="true"
                    />

                    <input
                      name="q"
                      type="search"
                      className="form-control"
                      placeholder="Cari destinasi wisata..."
                      aria-label="Cari destinasi wisata di Banten"
                    />

                    <button
                      className="btn btn-dark flex-shrink-0"
                      type="submit"
                      aria-label="Cari destinasi wisata"
                    >
                      <ArrowRight size={19} />
                    </button>

                  </form>

                  {/* ACTION BUTTONS */}

                  <div className="d-flex flex-column flex-sm-row flex-wrap gap-2 gap-sm-3">

                    <Link
                      href="/wisata"
                      className="home-btn-primary"
                    >
                      Jelajahi Wisata
                      <ArrowRight size={17} />
                    </Link>

                    <Link
                      href="/route"
                      className="home-btn-secondary"
                    >
                      <Navigation size={16} />
                      Smart Router
                    </Link>

                  </div>

                  {/* STATISTICS */}

                  <div className="home-hero-stats d-flex flex-wrap gap-3 gap-md-4 mt-4 mt-md-5 pt-3 pt-md-4">

                    <div>
                      <h2>
                        {destinations.length
                          .toString()
                          .padStart(2, "0")}
                        +
                      </h2>
                      <span>DESTINASI WISATA</span>
                    </div>

                    <div>
                      <h2>
                        {categories.length
                          .toString()
                          .padStart(2, "0")}
                      </h2>
                      <span>KATEGORI WISATA</span>
                    </div>

                    <div>
                      <h2>A*</h2>
                      <span>SMART ROUTING</span>
                    </div>

                  </div>

                </div>

              </div>

            </div>

            <div className="home-hero-bottom d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-2 mt-4 mt-md-5 pt-3 pt-md-4">

              <span>
                DISCOVER YOUR NEXT DESTINATION
              </span>

              <span className="d-none d-md-block">
                NATURE · CULTURE · ADVENTURE
              </span>

            </div>

          </div>
        </section>

        {/* =================================
            FEATURES SECTION
        ================================= */}

        <section
          className="home-features-section py-5"
          aria-labelledby="features-title"
        >
          <div className="container py-lg-4">

            <div className="row align-items-end mb-4 mb-md-5">

              <div className="col-12 col-lg-7">

                <span className="home-section-label">
                  WHY BANTENGO
                </span>

                <h2
                  id="features-title"
                  className="home-section-title mt-3"
                >
                  Technology behind
                  <br />
                  <span>every journey.</span>
                </h2>

              </div>

              <div className="col-12 col-lg-5 mt-3 mt-lg-0">

                <p className="home-section-description mb-0">
                  Menggabungkan teknologi pencarian rute
                  dengan eksplorasi destinasi untuk
                  menghadirkan perjalanan yang lebih mudah,
                  informatif, dan terukur.
                </p>

              </div>

            </div>

            <div className="row g-3 g-md-4">

              {features.map((feature) => {
                const Icon = feature.icon;

                return (
                  <div
                    className="col-12 col-sm-6 col-lg-3"
                    key={feature.number}
                  >

                    <article className="home-feature-card h-100">

                      <div className="d-flex justify-content-between align-items-center mb-4 mb-md-5">

                        <span className="home-card-number">
                          {feature.number}
                        </span>

                        <Icon
                          size={26}
                          strokeWidth={1.5}
                          className="home-feature-icon"
                          aria-hidden="true"
                        />

                      </div>

                      <h3>{feature.title}</h3>

                      <p>{feature.description}</p>

                    </article>

                  </div>
                );
              })}

            </div>

          </div>
        </section>

        {/* =================================
            ABOUT / HOW IT WORKS
        ================================= */}

        <section
          className="home-about-section py-5"
          id="about"
          aria-labelledby="about-title"
        >
          <div className="container py-lg-4">

            <div className="row justify-content-center text-center mb-4 mb-md-5">

              <div className="col-12 col-lg-8">

                <span className="home-section-label">
                  HOW IT WORKS
                </span>

                <h2
                  id="about-title"
                  className="home-section-title mt-3"
                >
                  How we find
                  <br />
                  <span>the optimal route.</span>
                </h2>

                <p className="home-section-description mt-3">
                  Bantengo menggunakan Spatial Snap dan
                  algoritma A* dengan heuristik Haversine
                  untuk membantu menemukan jalur perjalanan
                  optimal menuju destinasi wisata di Banten.
                </p>

              </div>

            </div>

            <div className="row g-3 g-md-4">

              {steps.map((step) => (
                <div
                  className="col-12 col-md-4"
                  key={step.number}
                >

                  <article className="home-step-card h-100">

                    <div className="home-step-number">
                      {step.number}
                    </div>

                    <span>STEP {step.number}</span>

                    <h3>{step.title}</h3>

                    <p>{step.description}</p>

                  </article>

                </div>
              ))}

            </div>

            {/* ALGORITHM */}

            <div className="home-algorithm mt-4 mt-md-5">

              <div className="row align-items-center g-4">

                <div className="col-12 col-lg-7">

                  <span className="home-section-label">
                    THE CORE ALGORITHM
                  </span>

                  <h3 className="home-algorithm-title mt-3">
                    A* Search Algorithm
                  </h3>

                  <p>
                    Algoritma pencarian jalur yang
                    menggabungkan biaya perjalanan aktual
                    dan estimasi jarak menuju tujuan untuk
                    menentukan jalur dengan biaya terendah.
                  </p>

                </div>

                <div className="col-12 col-lg-5">

                  <div className="home-algorithm-formula">

                    <div>
                      f(n) = g(n) + h(n)
                    </div>

                    <div className="d-flex justify-content-center flex-wrap gap-2 gap-md-3">

                      <span>f(n) Total Cost</span>
                      <span>g(n) Actual Cost</span>
                      <span>h(n) Heuristic Cost</span>

                    </div>

                  </div>

                </div>

              </div>

            </div>

          </div>
        </section>

        {/* =================================
            DESTINATION CATALOG
        ================================= */}

        <section
          className="py-5"
          id="destinations"
        >
          <div className="container">

            <DestinationCatalog
              initialDestinations={destinations}
              categories={categories}
              compact
            />

          </div>
        </section>

        {/* =================================
            CONTACT SECTION
        ================================= */}

        <ContactSection
          testimonials={testimonials}
        />

      </main>

      {/* FOOTER */}

      <Footer settings={settings} />

    </div>
  );
}

/* =========================================
   HOMEPAGE
========================================= */

export default function HomePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        name: publicEnv.appName,
        url: siteUrl,
        inLanguage: "id-ID",
      },
      {
        "@type": "WebApplication",
        name: publicEnv.appName,
        url: siteUrl,
        description:
          "Jelajahi destinasi wisata Banten dan temukan rute perjalanan optimal dengan algoritma A*.",
        applicationCategory: "TravelApplication",
        operatingSystem: "Any",
        inLanguage: "id-ID",
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <Suspense fallback={<HomeLoading />}>
        <HomeContent />
      </Suspense>
    </>
  );
}
