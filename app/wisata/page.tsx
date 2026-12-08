import { Suspense } from "react";
import { connection } from "next/server";
import type { Metadata } from "next";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import DestinationCatalog from "@/components/public/DestinationCatalog";
import {
  getPublicCategories,
  getPublicDestinations,
  getSiteSettings,
} from "@/lib/data/public";
import { Compass } from "lucide-react";

export const metadata: Metadata = {
  title: "Katalog Wisata Banten",
  description:
    "Jelajahi daftar lengkap destinasi wisata Provinsi Banten beserta kategori, jam buka, tiket, rating, dan pencarian rute terpendek A*.",
};

async function WisataCatalogContent({
  searchParamsPromise,
}: {
  searchParamsPromise: Promise<{ q?: string }>;
}) {
  await connection();
  const [{ q }, destinations, categories, settings] = await Promise.all([
    searchParamsPromise,
    getPublicDestinations(),
    getPublicCategories(),
    getSiteSettings(),
  ]);

  return (
    <>
      <main className="flex-1 mx-auto w-full max-w-7xl px-5 py-12 space-y-8">
        <div className="flex flex-col gap-3">
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-4 py-1.5 text-xs font-medium text-blue-300">
            <Compass size={13} />
            Direktori Wisata Provinsi Banten
          </span>
          <h1 className="text-3xl md:text-4xl font-bold text-white">
            Katalog Destinasi{" "}
            <span className="gradient-text">Wisata Banten</span>
          </h1>
          <p className="text-sm text-slate-400 max-w-2xl">
            Cari destinasi wisata alam, pantai, budaya adat, maupun sejarah &
            religi di seluruh Provinsi Banten dan hitung rute terpendek ke lokasi.
          </p>
        </div>

        <DestinationCatalog
          initialDestinations={destinations}
          categories={categories}
          initialSearch={q || ""}
        />
      </main>
      <Footer settings={settings} />
    </>
  );
}

export default function WisataPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col">
      <Navbar />
      <Suspense
        fallback={
          <main className="flex-1 mx-auto w-full max-w-7xl px-5 py-16 text-center text-slate-400">
            Memuat katalog wisata Banten…
          </main>
        }
      >
        <WisataCatalogContent searchParamsPromise={searchParams} />
      </Suspense>
    </div>
  );
}
