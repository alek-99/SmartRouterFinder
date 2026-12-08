"use client";

import Link from "next/link";
import { Compass, Mail, MapPin, Phone, Share2, MessageCircle } from "lucide-react";
import { publicEnv } from "@/lib/env";

interface FooterProps {
  settings?: Record<string, string>;
}

export default function Footer({ settings = {} }: FooterProps) {
  // Computed client-side so Next.js 16 Cache Components prerendering never throws blocking-prerender-current-time
  const currentYear = new Date().getFullYear();

  const email = settings.contact_email || "info@smartrouterbanten.id";
  const phone = settings.contact_phone || "+62 812-8800-2026";
  const whatsapp = settings.whatsapp || "6281288002026";
  const instagram = settings.instagram || "@smartrouterbanten";
  const address =
    settings.office_address || "Serang, Provinsi Banten, Indonesia";

  return (
    <footer className="relative border-t border-white/10 bg-slate-950 text-slate-300">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-blue-500/40 to-transparent" />

      <div className="mx-auto max-w-7xl px-5 py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="lg:col-span-1">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 text-white shadow-lg shadow-blue-500/25">
                <Compass size={20} />
              </div>
              <span className="font-bold text-white">{publicEnv.appName}</span>
            </div>
            <p className="mt-4 text-sm leading-6 text-slate-400">
              Platform pencarian rute terpendek menuju destinasi wisata di
              Provinsi Banten menggunakan algoritma A* (A-Star) dan peta digital
              OpenStreetMap.
            </p>
            <div className="mt-4 flex items-start gap-2 text-xs text-slate-500">
              <MapPin size={14} className="mt-0.5 shrink-0 text-blue-400" />
              <span>{address}</span>
            </div>
          </div>

          {/* Navigasi */}
          <div>
            <h3 className="text-sm font-semibold text-white">Navigasi</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
              <li>
                <Link href="/" className="hover:text-blue-400 transition-colors">
                  Beranda
                </Link>
              </li>
              <li>
                <Link
                  href="/wisata"
                  className="hover:text-blue-400 transition-colors"
                >
                  Katalog Wisata Banten
                </Link>
              </li>
              <li>
                <Link
                  href="/route"
                  className="hover:text-blue-400 transition-colors"
                >
                  Smart Router Finder (A*)
                </Link>
              </li>
              <li>
                <Link
                  href="/admin/login"
                  className="hover:text-blue-400 transition-colors"
                >
                  Dashboard Admin
                </Link>
              </li>
            </ul>
          </div>

          {/* Kontak */}
          <div>
            <h3 className="text-sm font-semibold text-white">Kontak & Sosial</h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-400">
              <li className="flex items-center gap-2.5">
                <Mail size={14} className="text-blue-400 shrink-0" />
                <a
                  href={`mailto:${email}`}
                  className="hover:text-white transition-colors truncate"
                >
                  {email}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone size={14} className="text-emerald-400 shrink-0" />
                <span>{phone}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <MessageCircle size={14} className="text-emerald-400 shrink-0" />
                <a
                  href={`https://wa.me/${whatsapp.replace(/\D/g, "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  WhatsApp Resmi
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Share2 size={14} className="text-pink-400 shrink-0" />
                <span>{instagram}</span>
              </li>
            </ul>
          </div>

          {/* Peta Kecil Provinsi Banten */}
          <div>
            <h3 className="text-sm font-semibold text-white">Peta Banten</h3>
            <div className="mt-4 overflow-hidden rounded-xl border border-white/10 bg-slate-900">
              <iframe
                title="Peta Provinsi Banten"
                src="https://www.openstreetmap.org/export/embed.html?bbox=105.15%2C-6.95%2C106.65%2C-5.85&layer=mapnik"
                className="h-36 w-full border-0"
                loading="lazy"
              />
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>
            © {currentYear} {publicEnv.appName}. Data peta © OpenStreetMap
            contributors.
          </p>
          <p>Algoritma A* · PostGIS · Next.js App Router</p>
        </div>
      </div>
    </footer>
  );
}
