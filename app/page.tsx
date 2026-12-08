import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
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
  Compass,
  Cpu,
  MapPin,
  Navigation,
  Network,
  Route,
  Search,
  Sparkles,
  Zap,
} from "lucide-react";

async function DynamicLandingSections() {
  await connection();
  const [destinations, categories, testimonials, settings] = await Promise.all([
    getPublicDestinations(),
    getPublicCategories(),
    getPublicTestimonials(),
    getSiteSettings(),
  ]);

  return (
    <>
      {/* FR-03 Katalog Wisata Banten */}
      <section
        id="wisata"
        className="scroll-mt-20 py-24 bg-gradient-to-b from-slate-950 via-slate-900/60 to-slate-950"
      >
        <div className="mx-auto max-w-7xl px-5">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-4 py-1.5 text-xs font-medium text-cyan-300">
                <Compass size={13} />
                Katalog Wisata Provinsi Banten
              </span>
              <h2 className="mt-4 text-3xl md:text-4xl font-bold text-white">
                Jelajahi Destinasi{" "}
                <span className="gradient-text">Unggulan Banten</span>
              </h2>
              <p className="mt-2 text-slate-400 max-w-xl text-sm">
                Pilih destinasi wisata untuk melihat galeri, informasi tiket,
                ulasan wisatawan, dan menghitung rute terpendek A*.
              </p>
            </div>
            <Link
              href="/wisata"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10 transition-colors w-fit"
            >
              Semua Destinasi
              <ArrowRight size={15} />
            </Link>
          </div>

          <DestinationCatalog
            initialDestinations={destinations}
            categories={categories}
            compact
          />
        </div>
      </section>

      {/* FR-08 Testimoni & Form Kontak */}
      <ContactSection testimonials={testimonials} />

      {/* FR-09 Footer */}
      <Footer settings={settings} />
    </>
  );
}

export default function HomePage() {
  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col">
      <Navbar />

      <main className="flex-1">
        {/* FR-01 Hero Section */}
        <section className="relative overflow-hidden py-20 lg:py-28">
          <div className="absolute inset-0 pointer-events-none">
            <div className="orb-primary absolute right-[-120px] top-[-60px] h-[560px] w-[560px]" />
            <div className="orb-accent absolute left-[-150px] bottom-[40px] h-[420px] w-[420px]" />
            <div className="orb-emerald absolute right-[25%] bottom-[-120px] h-[320px] w-[320px]" />
            <div className="absolute inset-0 grid-bg opacity-35" />
          </div>

          <div className="relative mx-auto max-w-7xl px-5">
            <div className="grid gap-12 lg:grid-cols-2 items-center">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-4 py-2 text-xs font-medium text-blue-300 backdrop-blur">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-blue-500" />
                  </span>
                  <MapPin size={13} />
                  Provinsi Banten · Algoritma A* Aktif
                </div>

                <h1 className="mt-7 text-4xl font-bold tracking-tight leading-[1.12] sm:text-5xl lg:text-6xl">
                  Temukan Rute{" "}
                  <span className="gradient-text">Terpendek</span>{" "}
                  Menuju Wisata Banten
                </h1>

                <p className="mt-6 text-base sm:text-lg leading-7 text-slate-300 max-w-xl">
                  Pilih destinasi wisata favorit di Banten, deteksi titik awal
                  Anda lewat GPS atau pin peta, dan biarkan algoritma{" "}
                  <strong className="text-white">A* (A-Star)</strong> menemukan
                  jalur terpendek secara real-time.
                </p>

                {/* Quick Search Bar (FR-01) */}
                <form
                  action="/wisata"
                  method="GET"
                  className="mt-8 flex flex-col sm:flex-row gap-3 max-w-xl"
                >
                  <div className="relative flex-1">
                    <Search
                      size={17}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      name="q"
                      type="text"
                      placeholder="Cari wisata (Baduy, Anyer, Sawarna, Ujung Kulon)..."
                      className="w-full rounded-2xl border border-white/15 bg-slate-900/90 pl-11 pr-4 py-4 text-sm text-white placeholder-slate-500 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/25"
                    />
                  </div>
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-500 px-6 py-4 text-sm font-semibold text-white btn-3d shrink-0"
                  >
                    Cari Wisata
                    <ArrowRight size={16} />
                  </button>
                </form>

                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    href="/route"
                    className="inline-flex items-center gap-2 rounded-xl border border-blue-500/30 bg-blue-500/10 px-5 py-3 text-sm font-semibold text-blue-300 hover:bg-blue-500/20 transition-colors"
                  >
                    <Zap size={15} />
                    Buka Smart Router Finder
                  </Link>
                  <Link
                    href="/#about"
                    className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-slate-200 hover:bg-white/10 transition-colors"
                  >
                    Pelajari Algoritma A*
                  </Link>
                </div>
              </div>

              {/* 3D Floating Metric & Architecture Cards */}
              <div className="grid gap-4 sm:grid-cols-2">
                {[
                  {
                    icon: <Network size={24} className="text-blue-400" />,
                    title: "Algoritma A* Nyata",
                    desc: "Menghitung f(n) = g(n) + h(n) pada graf jaringan jalan Provinsi Banten dengan Min-Heap.",
                    border: "border-blue-500/25",
                    bg: "from-blue-500/15 to-blue-600/5",
                  },
                  {
                    icon: <Navigation size={24} className="text-emerald-400" />,
                    title: "GPS + Geocoding + Pin",
                    desc: "Ambil lokasi GPS otomatis, cari alamat via Nominatim, atau taruh pin langsung di peta.",
                    border: "border-emerald-500/25",
                    bg: "from-emerald-500/15 to-emerald-600/5",
                  },
                  {
                    icon: <Cpu size={24} className="text-cyan-400" />,
                    title: "Transparan & Terukur",
                    desc: "Menampilkan jumlah node yang dieksplorasi, waktu komputasi (ms), serta pembanding eksternal.",
                    border: "border-cyan-500/25",
                    bg: "from-cyan-500/15 to-cyan-600/5",
                  },
                  {
                    icon: <Route size={24} className="text-amber-400" />,
                    title: "Peta Interaktif 3D UI",
                    desc: "Visualisasi jalur polyline animasi di atas peta OpenStreetMap dengan statistik instan.",
                    border: "border-amber-500/25",
                    bg: "from-amber-500/15 to-amber-600/5",
                  },
                ].map((c) => (
                  <div
                    key={c.title}
                    className={`card-3d rounded-3xl border ${c.border} bg-gradient-to-br ${c.bg} p-6 backdrop-blur-md`}
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-950/60 border border-white/10 mb-4">
                      {c.icon}
                    </div>
                    <h3 className="font-bold text-white text-base">{c.title}</h3>
                    <p className="mt-2 text-xs leading-5 text-slate-300">
                      {c.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* FR-02 About / Cara Kerja */}
        <section id="about" className="scroll-mt-20 py-20 bg-slate-950 border-t border-white/5">
          <div className="mx-auto max-w-7xl px-5">
            <div className="text-center max-w-2xl mx-auto mb-14">
              <span className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-4 py-1.5 text-xs font-medium text-blue-300">
                <Sparkles size={13} />
                Tentang Sistem & Cara Kerja
              </span>
              <h2 className="mt-4 text-3xl md:text-4xl font-bold text-white">
                Bagaimana Smart Router{" "}
                <span className="gradient-text">Menemukan Jalur Optimal</span>
              </h2>
              <p className="mt-3 text-sm text-slate-400 leading-6">
                Sistem memetakan koordinat asal dan wisata ke simpul jalan
                terdekat (PostGIS/Spatial Snap), lalu menjalankan algoritma A*
                dengan heuristik Haversine yang admissible.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {[
                {
                  step: "01",
                  title: "Pilih Wisata & Lokasi Awal",
                  desc: "Pilih tujuan wisata Banten lalu tentukan posisi awal melalui GPS browser, pencarian alamat, atau klik peta.",
                },
                {
                  step: "02",
                  title: "Snap & Pencarian Graf A*",
                  desc: "Sistem menempelkan koordinat ke node jalan terdekat dan mencari jalur minimum f(n) = g(n) + h(n) menggunakan priority queue.",
                },
                {
                  step: "03",
                  title: "Visualisasi & Evaluasi",
                  desc: "Rute digambar secara animatif pada peta Leaflet lengkap dengan total jarak, estimasi waktu, dan jumlah node dieksplorasi.",
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="card-3d glass-panel rounded-3xl p-7 relative overflow-hidden"
                >
                  <span className="text-5xl font-black text-blue-500/15 absolute right-5 top-4">
                    {item.step}
                  </span>
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/15 text-sm font-bold text-blue-400 mb-4">
                    {item.step}
                  </div>
                  <h3 className="text-lg font-bold text-white">{item.title}</h3>
                  <p className="mt-2.5 text-sm text-slate-400 leading-6">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <Suspense
          fallback={
            <div className="py-20 text-center text-sm text-slate-400">
              Memuat katalog wisata Banten…
            </div>
          }
        >
          <DynamicLandingSections />
        </Suspense>
      </main>
    </div>
  );
}
