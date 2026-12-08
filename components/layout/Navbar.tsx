"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, Menu, X, ArrowRight, ShieldCheck } from "lucide-react";
import { useState, useEffect, Suspense } from "react";
import { publicEnv } from "@/lib/env";

const NAV_LINKS = [
  { href: "/", label: "Beranda" },
  { href: "/#about", label: "Cara Kerja" },
  { href: "/wisata", label: "Wisata Banten" },
  { href: "/#kontak", label: "Kontak" },
];

function DesktopNavLinks() {
  const pathname = usePathname();
  return (
    <>
      {NAV_LINKS.map((link) => {
        const active =
          link.href === "/"
            ? pathname === "/"
            : !link.href.startsWith("/#") && pathname.startsWith(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`px-4 py-2 rounded-xl text-sm transition-all duration-200 ${
              active
                ? "bg-blue-500/15 text-blue-300 font-medium"
                : "text-slate-300 hover:text-white hover:bg-white/8"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </>
  );
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-[1000] transition-all duration-300 ${
        scrolled
          ? "border-b border-white/10 bg-slate-950/90 backdrop-blur-xl shadow-xl shadow-black/30"
          : "border-b border-white/5 bg-slate-950/60 backdrop-blur-md"
      }`}
    >
      <div className="mx-auto max-w-7xl px-5">
        <div className="flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 via-blue-600 to-cyan-500 text-white shadow-lg shadow-blue-500/30 transition-transform duration-300 group-hover:scale-105 group-hover:rotate-6">
              <Compass size={20} />
              <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-white/25 to-transparent" />
            </div>
            <div>
              <p className="font-bold tracking-tight text-white text-sm">
                {publicEnv.appName}
              </p>
              <p className="text-[11px] text-cyan-400 font-medium">
                A* Route Finder · Provinsi Banten
              </p>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            <Suspense
              fallback={
                <div className="flex items-center gap-1">
                  {NAV_LINKS.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      className="px-4 py-2 rounded-xl text-sm text-slate-300 hover:text-white hover:bg-white/8"
                    >
                      {link.label}
                    </Link>
                  ))}
                </div>
              }
            >
              <DesktopNavLinks />
            </Suspense>

            <Link
              href="/route"
              className="ml-3 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-2.5 text-sm font-semibold text-white btn-3d"
            >
              Cari Rute
              <ArrowRight size={15} />
            </Link>

            <Link
              href="/admin/login"
              className="ml-2 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium text-slate-400 border border-white/10 hover:text-white hover:border-white/20 hover:bg-white/5 transition-all"
            >
              <ShieldCheck size={14} />
              Admin
            </Link>
          </nav>

          <button
            onClick={() => setOpen((v) => !v)}
            className="md:hidden p-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/8 transition-colors"
            aria-label="Toggle Menu"
            aria-expanded={open}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        {open && (
          <div className="md:hidden border-t border-white/10 py-4 space-y-1.5">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="block px-4 py-2.5 rounded-xl text-sm text-slate-300 hover:text-white hover:bg-white/8"
              >
                {link.label}
              </Link>
            ))}
            <div className="pt-2 flex gap-2">
              <Link
                href="/route"
                onClick={() => setOpen(false)}
                className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-3 text-sm font-semibold text-white"
              >
                Cari Rute
                <ArrowRight size={15} />
              </Link>
              <Link
                href="/admin/login"
                onClick={() => setOpen(false)}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-white/15 px-4 py-3 text-sm text-slate-300"
              >
                <ShieldCheck size={15} />
                Admin
              </Link>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
