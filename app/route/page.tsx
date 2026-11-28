import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import RouteFinder from "@/components/route/RouteFinder";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Cari Rute – Smart Router Finder · Wisata Baduy",
  description:
    "Temukan rute terbaik menuju Ciboleger, Baduy. Masukkan lokasi asal dan bandingkan alternatif perjalanan.",
};

export default function RoutePage() {
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />
      <main className="mx-auto max-w-7xl px-5 py-10">
        <RouteFinder />
      </main>
      <Footer />
    </div>
  );
}
