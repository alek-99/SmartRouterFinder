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
  alternates: {
    canonical: "/wisata",
  },
  openGraph: {
    title: "Katalog Wisata Banten",
    description:
      "Jelajahi destinasi wisata alam, pantai, budaya, dan sejarah di Provinsi Banten.",
    url: "/wisata",
    images: ["/image-tag.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Katalog Wisata Banten",
    description:
      "Jelajahi destinasi wisata alam, pantai, budaya, dan sejarah di Provinsi Banten.",
    images: ["/image-tag.png"],
  },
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
    <div className="min-h-screen bg-white text-black flex flex-col">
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
