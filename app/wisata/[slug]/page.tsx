import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import type { Metadata } from "next";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import SmartRouterWidget from "@/components/route/SmartRouterWidget";
import RatingSection from "@/components/public/RatingSection";
import { getDestinationBySlug, getSiteSettings } from "@/lib/data/public";
import {
  ArrowLeft,
  Clock,
  MapPin,
  Star,
  Ticket,
  Images,
} from "lucide-react";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { destination } = await getDestinationBySlug(slug);
  if (!destination) {
    return { title: "Wisata Tidak Ditemukan" };
  }
  return {
    title: `${destination.name} – Rute & Informasi Wisata`,
    description:
      destination.description?.slice(0, 155) ||
      `Temukan rute terpendek A* menuju ${destination.name}, ${destination.city || "Banten"}.`,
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

  return (
    <>
      <main className="flex-1 mx-auto w-full max-w-7xl px-5 py-10 space-y-12">
        {/* Back Breadcrumb */}
        <div>
          <Link
            href="/wisata"
            className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft size={15} />
            Kembali ke Katalog Wisata
          </Link>
        </div>

        {/* Hero Detail */}
        <section className="grid gap-8 lg:grid-cols-[1.15fr_1fr] items-start">
          <div className="space-y-4">
            <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-slate-900 aspect-[16/10] shadow-2xl">
              {destination.cover_url ? (
                <img
                  src={destination.cover_url}
                  alt={destination.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-slate-600">
                  Tidak ada foto sampul
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />
              {destination.category && (
                <span className="absolute left-5 top-5 rounded-full border border-white/20 bg-slate-950/75 px-3.5 py-1 text-xs font-medium text-cyan-300 backdrop-blur">
                  {destination.category.name}
                </span>
              )}
            </div>

            {images.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
                  <Images size={14} />
                  Galeri Foto
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                  {images.map((img) => (
                    <div
                      key={img.id}
                      className="overflow-hidden rounded-xl border border-white/10 aspect-[4/3] bg-slate-900"
                    >
                      <img
                        src={img.image_url}
                        alt={img.caption || destination.name}
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="glass-panel rounded-3xl p-7 space-y-6">
            <div>
              <div className="flex flex-wrap items-center gap-3 text-xs text-blue-400">
                <span className="inline-flex items-center gap-1">
                  <MapPin size={13} />
                  {destination.city || "Provinsi Banten"}
                </span>
                <span className="inline-flex items-center gap-1 text-amber-300 font-semibold">
                  <Star size={13} className="fill-amber-400 text-amber-400" />
                  {destination.avg_stars
                    ? `${destination.avg_stars.toFixed(1)} (${destination.total_ratings} ulasan)`
                    : "Belum ada rating"}
                </span>
              </div>

              <h1 className="mt-3 text-3xl font-bold text-white">
                {destination.name}
              </h1>
            </div>

            <p className="text-sm text-slate-300 leading-7 whitespace-pre-line">
              {destination.description ||
                "Destinasi wisata unggulan di Provinsi Banten."}
            </p>

            <div className="grid gap-3 sm:grid-cols-2 border-t border-white/10 pt-5">
              <div className="rounded-2xl border border-white/8 bg-white/3 p-4">
                <div className="flex items-center gap-2 text-xs text-emerald-400 font-medium">
                  <Clock size={14} />
                  Jam Operasional
                </div>
                <p className="mt-1.5 text-sm font-semibold text-white">
                  {destination.open_hours || "Setiap hari"}
                </p>
              </div>
              <div className="rounded-2xl border border-white/8 bg-white/3 p-4">
                <div className="flex items-center gap-2 text-xs text-amber-400 font-medium">
                  <Ticket size={14} />
                  Harga Tiket
                </div>
                <p className="mt-1.5 text-sm font-semibold text-white">
                  {destination.ticket_price || "Menyesuaikan lokasi"}
                </p>
              </div>
            </div>

            {destination.address && (
              <div className="rounded-2xl border border-white/8 bg-white/3 p-4 text-xs text-slate-300 space-y-1">
                <p className="font-semibold text-slate-200">Alamat Lengkap</p>
                <p className="text-slate-400">{destination.address}</p>
                <p className="font-mono text-[11px] text-slate-500 pt-1">
                  Koordinat: {destination.latitude.toFixed(5)},{" "}
                  {destination.longitude.toFixed(5)}
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Smart Router Finder Section (FR-04, FR-05, FR-06) */}
        <section id="cari-rute" className="scroll-mt-24 space-y-4">
          <div>
            <h2 className="text-2xl font-bold text-white">
              Cari Rute Terpendek ke{" "}
              <span className="gradient-text">{destination.name}</span>
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Gunakan GPS, ketik nama lokasi asal, atau klik langsung pada peta
              Banten untuk menghitung jalur terpendek dengan algoritma A*.
            </p>
          </div>
          <SmartRouterWidget
            destinations={[destination]}
            fixedDestinationId={destination.id}
          />
        </section>

        {/* Rating Section (FR-07) */}
        <RatingSection
          destinationId={destination.id}
          initialRatings={ratings}
          initialAvg={destination.avg_stars ?? null}
          initialTotal={destination.total_ratings ?? 0}
        />
      </main>
      <Footer settings={settings} />
    </>
  );
}

export default function DestinationDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col">
      <Navbar />
      <Suspense
        fallback={
          <main className="flex-1 mx-auto w-full max-w-7xl px-5 py-16 text-center text-slate-400">
            Memuat detail destinasi…
          </main>
        }
      >
        <DestinationDetailContent paramsPromise={params} />
      </Suspense>
    </div>
  );
}
