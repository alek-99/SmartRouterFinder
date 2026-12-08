
import { Suspense } from "react";
import { connection } from "next/server";
import type { Metadata } from "next";
import "./route.css"
import {
  Compass,
  MapPin,
  Route,
  Sparkles,
  ArrowDown,
} from "lucide-react";

import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import SmartRouterWidget from "@/components/route/SmartRouterWidget";

import {
  getPublicDestinations,
  getSiteSettings,
} from "@/lib/data/public";

export const metadata: Metadata = {
  title: "Cari Rute Wisata Banten dengan A*",
  description:
    "Temukan rute perjalanan menuju destinasi wisata di Provinsi Banten menggunakan algoritma A* dan peta digital interaktif.",
  alternates: {
    canonical: "/route",
  },
  openGraph: {
    title: "Cari Rute Wisata Banten dengan A*",
    description:
      "Temukan rute perjalanan wisata Banten dengan algoritma A*.",
    type: "website",
    url: "/route",
    images: ["/image-tag.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Cari Rute Wisata Banten dengan A*",
    description:
      "Temukan rute perjalanan wisata Banten dengan algoritma A*.",
    images: ["/image-tag.png"],
  },
};

async function RouteFinderContent() {
  await connection();

  const [destinations, settings] = await Promise.all([
    getPublicDestinations(),
    getSiteSettings(),
  ]);

  return (
    <>
      <main className="route-page flex-1">
        {/* HERO SECTION */}

        <section className="route-hero">
          <div className="route-container">
            <div className="route-hero-content">
              <div className="route-eyebrow">
                
                SMART TRAVEL TECHNOLOGY

                <span className="route-eyebrow-divider" />

                PROVINSI BANTEN
              </div>

              <h1 className="route-title">
                Temukan Rute
                <br />

                <span>Terbaik Anda.</span>
              </h1>

              <p className="route-description">
                Jelajahi keindahan wisata Banten dengan perjalanan
                yang lebih terencana. Temukan rute optimal menggunakan
                algoritma A* dan peta digital interaktif.
              </p>

              <div className="route-hero-meta">
                <div className="route-meta-item">
                  <span className="route-meta-icon">
                    <Route size={17} />
                  </span>

                  <span>
                    <strong>Algoritma A*</strong>
                    <small>Shortest Path</small>
                  </span>
                </div>

                <div className="route-meta-divider" />

                <div className="route-meta-item">
                  <span className="route-meta-icon">
                    <MapPin size={17} />
                  </span>

                  <span>
                    <strong>OpenStreetMap</strong>
                    <small>Interactive Map</small>
                  </span>
                </div>

                <div className="route-meta-divider" />

                <div className="route-meta-item">
                  <span className="route-meta-icon">
                    <Sparkles size={17} />
                  </span>

                  <span>
                    <strong>Smart Routing</strong>
                    <small>Route Analysis</small>
                  </span>
                </div>
              </div>

              <a href="#route-finder" className="route-scroll-link">
                Mulai cari rute
                <ArrowDown size={15} />
              </a>
            </div>

            <div className="route-hero-decoration" aria-hidden="true">
              <div className="route-decoration-circle route-circle-one" />
              <div className="route-decoration-circle route-circle-two" />

              <div className="route-decoration-card">
                <Compass size={75} strokeWidth={0.8} />

                <span>EXPLORE BANTEN</span>
              </div>
            </div>
          </div>
        </section>

        {/* ROUTER SECTION */}

        <section
          id="route-finder"
          className="route-finder-section"
        >
          <div className="route-container">
            <div className="route-section-heading">
              <div>
                <span className="route-section-eyebrow">
                  <span />
                  INTERACTIVE ROUTE FINDER
                </span>

                <h2>
                  Rencanakan
                  <br />
                  <span>Perjalanan Anda.</span>
                </h2>

                <p>
                  Tentukan destinasi wisata dan lokasi keberangkatan
                  untuk mendapatkan rekomendasi rute perjalanan.
                </p>
              </div>

              <div className="route-section-number">
                <span>01</span>
                <small>ROUTE PLANNER</small>
              </div>
            </div>

            {destinations.length === 0 ? (
              <div className="route-empty-state">
                <div className="route-empty-icon">
                  <MapPin size={28} />
                </div>

                <h3>Belum Ada Destinasi Wisata</h3>

                <p>
                  Saat ini belum ada destinasi wisata yang
                  dipublikasikan. Silakan tambahkan destinasi
                  melalui Admin Dashboard terlebih dahulu.
                </p>
              </div>
            ) : (
              <SmartRouterWidget
                destinations={destinations}
              />
            )}
          </div>
        </section>

        {/* INFORMATION SECTION */}

        <section className="route-info-section">
          <div className="route-container">
            <div className="route-info-content">
              <div>
                <span className="route-section-eyebrow">
                  <span />
                  HOW IT WORKS
                </span>

                <h2>
                  Perjalanan lebih mudah,
                  <br />
                  dengan teknologi pintar.
                </h2>
              </div>

              <p>
                Sistem menggunakan algoritma A* untuk mengeksplorasi
                jaringan jalan dan menentukan jalur berdasarkan
                estimasi biaya perjalanan. Setelah rute ditemukan,
                Anda dapat melanjutkan navigasi melalui Google Maps.
              </p>
            </div>
          </div>
        </section>
      </main>

      <Footer settings={settings} />

     
    </>
  );
}

function RoutePageFallback() {
  return (
    <main className="flex-1 flex items-center justify-center min-h-[400px] bg-white">
      <div className="flex flex-col items-center gap-3 text-center">
        <Compass
          size={30}
          className="text-blue-600 animate-pulse"
        />

        <p className="text-sm text-slate-500">
          Memuat Smart Router Finder...
        </p>
      </div>
    </main>
  );
}

export default function RoutePage() {
  return (
    <div className="min-h-screen bg-white text-slate-800 flex flex-col">
      <Navbar />

      <Suspense fallback={<RoutePageFallback />}>
        <RouteFinderContent />
      </Suspense>
    </div>
  );
}
