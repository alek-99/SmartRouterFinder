import Link from "next/link";
import { Compass, Github, MapPin } from "lucide-react";

export default function Footer() {
  return (
    <footer className="relative border-t border-white/8 bg-slate-950">
      {/* Subtle gradient top */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-blue-500/30 to-transparent" />

      <div className="mx-auto max-w-7xl px-5 py-12">
        <div className="grid gap-10 md:grid-cols-4">
          {/* Brand */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 text-white shadow-lg shadow-blue-500/20">
                <Compass size={20} />
              </div>
              <span className="font-bold text-white">Smart Router Finder</span>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-6 text-slate-400">
              Membantu pengunjung menemukan alternatif perjalanan menuju titik
              akses wisata Baduy, Ciboleger, Lebak, Banten.
            </p>
            <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
              <MapPin size={12} />
              <span>Ciboleger, Leuwidamar, Kabupaten Lebak, Banten</span>
            </div>
          </div>

          {/* Nav */}
          <div>
            <h3 className="text-sm font-semibold text-white">Navigasi</h3>
            <div className="mt-4 space-y-3 text-sm text-slate-400">
              {[
                { href: "/", label: "Beranda" },
                { href: "/route", label: "Pencarian Rute" },
                { href: "/wisata", label: "Informasi Wisata" },
                { href: "/admin", label: "Admin Dashboard" },
              ].map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="block hover:text-blue-400 transition-colors duration-200"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Tech */}
          <div>
            <h3 className="text-sm font-semibold text-white">Teknologi</h3>
            <div className="mt-4 space-y-3 text-sm text-slate-400">
              <p>OpenStreetMap</p>
              <p>OSRM Routing Engine</p>
              <p>Nominatim Geocoding</p>
              <p>Next.js 16 · React 19</p>
              <p>Supabase · Leaflet</p>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/8 pt-6 md:flex-row">
          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} Smart Router Finder. Data peta ©
            OpenStreetMap contributors.
          </p>
          <p className="text-xs text-slate-600">
            Routing via OSRM · Geocoding via Nominatim
          </p>
        </div>
      </div>
    </footer>
  );
}
