import { Suspense } from "react";
import { connection } from "next/server";
import type { Metadata } from "next";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import SmartRouterWidget from "@/components/route/SmartRouterWidget";
import { getPublicDestinations, getSiteSettings } from "@/lib/data/public";
import { Compass } from "lucide-react";

export const metadata: Metadata = {
  title: "Cari Rute Terpendek A*",
  description:
    "Hitung rute terpendek menuju destinasi wisata di Provinsi Banten menggunakan algoritma A* dan peta digital OpenStreetMap.",
};

async function RouteFinderContent() {
  await connection();
  const [destinations, settings] = await Promise.all([
    getPublicDestinations(),
    getSiteSettings(),
  ]);

  return (
    <>
      <main className="flex-1 mx-auto w-full max-w-7xl px-5 py-10 space-y-8">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-4 py-1.5 text-xs font-medium text-blue-300">
            <Compass size={13} />
            Algoritma A* · Provinsi Banten
          </span>
          <h1 className="mt-3 text-3xl md:text-4xl font-bold text-white">
            Smart Router{" "}
            <span className="gradient-text">Wisata Banten</span>
          </h1>
          <p className="mt-2 text-sm text-slate-400 max-w-2xl">
            Pilih destinasi wisata tujuan, lalu tentukan titik awal Anda lewat
            GPS, pencarian alamat, atau klik langsung pada peta.
          </p>
        </div>

        {destinations.length === 0 ? (
          <div className="glass-panel rounded-3xl p-10 text-center text-slate-400">
            Belum ada destinasi wisata yang dipublikasikan. Tambahkan destinasi
            melalui Admin Dashboard.
          </div>
        ) : (
          <SmartRouterWidget destinations={destinations} />
        )}
      </main>
      <Footer settings={settings} />
    </>
  );
}

export default function RoutePage() {
  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col">
      <Navbar />
      <Suspense
        fallback={
          <main className="flex-1 mx-auto w-full max-w-7xl px-5 py-16 text-center text-slate-400">
            Memuat Smart Router Finder…
          </main>
        }
      >
        <RouteFinderContent />
      </Suspense>
    </div>
  );
}
