
"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  Menu,
  X,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import {
  useState,
  useEffect,
  Suspense,
} from "react";

import "@/app/navbar.css";
import { publicEnv } from "@/lib/env";

const NAV_LINKS = [
  { href: "/", label: "Beranda" },
  { href: "/#about", label: "Cara Kerja" },
  { href: "/wisata", label: "Wisata Banten" },
  { href: "/#kontak", label: "Kontak" },
];

// Fallback navigasi
function NavFallback() {
  return (
    <header className="navbar-wrapper">
      <div className="container">
        <div className="navbar-inner d-flex align-items-center justify-content-between">
          <Link
            href="/"
            className="navbar-brand-custom d-flex align-items-center gap-3"
          >
            <div className="navbar-brand-icon d-flex align-items-center justify-content-center">
              <Image
                src="/logo.png"
                alt="Logo BantenGo"
                width={44}
                height={44}
                priority
                className="navbar-logo"
              />
            </div>

            <div className="navbar-brand-text">
              <div className="navbar-brand-title">
                {publicEnv.appName}
              </div>

              <div className="navbar-brand-subtitle">
                Explore Banten, Find Your Way.
              </div>
            </div>
          </Link>

          <nav
            aria-label="Navigasi utama"
            className="d-none d-lg-flex align-items-center"
          >
            <div className="d-flex align-items-center gap-1">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="navbar-custom-link"
                >
                  {link.label}
                </Link>
              ))}
            </div>

            <div className="navbar-actions d-flex align-items-center gap-2 ms-3">
              <Link
                href="/route"
                className="btn-route d-inline-flex align-items-center gap-2"
              >
                Cari Rute
                <ArrowRight size={16} />
              </Link>

              <Link
                href="/admin/login"
                className="btn-admin d-inline-flex align-items-center gap-2"
              >
                <ShieldCheck size={16} />
                Admin
              </Link>
            </div>
          </nav>

          <div className="d-flex d-lg-none">
            <Menu size={22} />
          </div>
        </div>
      </div>
    </header>
  );
}

// Navbar utama
function NavbarContent() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const pathname = usePathname();

  // Handle navbar scroll
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 16);
    };

    onScroll();

    window.addEventListener("scroll", onScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  // Close mobile menu on desktop resize
  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 992) {
        setOpen(false);
      }
    };

    window.addEventListener("resize", onResize);

    return () => {
      window.removeEventListener("resize", onResize);
    };
  }, []);

  // Close mobile menu when route changes
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Active navigation
  const isActive = (href: string) => {
    if (href === "/") {
      return pathname === "/";
    }

    if (href.includes("#")) {
      return false;
    }

    return (
      pathname === href ||
      pathname.startsWith(`${href}/`)
    );
  };

  return (
    <header
      className={`navbar-wrapper ${
        scrolled ? "navbar-scrolled" : ""
      }`}
    >
      <div className="container">
        <div className="navbar-inner d-flex align-items-center justify-content-between">

          {/* BRAND */}
          <Link
            href="/"
            title={`${publicEnv.appName} - Beranda`}
            aria-label={`${publicEnv.appName}, kembali ke beranda`}
            className="navbar-brand-custom d-flex align-items-center gap-3"
          >
            <div className="navbar-brand-icon d-flex align-items-center justify-content-center">
              <Image
                src="/logo.png"
                alt="Logo BantenGo"
                width={44}
                height={44}
                priority
                className="navbar-logo"
              />
            </div>

            <div className="navbar-brand-text">
              <div className="navbar-brand-title">
                {publicEnv.appName}
              </div>

              <div className="navbar-brand-subtitle">
                Explore Banten, Find Your Way.
              </div>
            </div>
          </Link>

          {/* DESKTOP NAVIGATION */}
          <nav
            aria-label="Navigasi utama"
            className="d-none d-lg-flex align-items-center"
          >
            <div className="d-flex align-items-center gap-1">
              {NAV_LINKS.map((link) => {
                const active = isActive(link.href);

                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    title={`Kunjungi halaman ${link.label}`}
                    aria-current={
                      active ? "page" : undefined
                    }
                    className={`navbar-custom-link ${
                      active ? "active" : ""
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </div>

            <div className="navbar-actions d-flex align-items-center gap-2 ms-3">
              <Link
                href="/route"
                title="Cari rute perjalanan wisata di Banten"
                className="btn-route d-inline-flex align-items-center gap-2"
              >
                Cari Rute
                <ArrowRight size={16} />
              </Link>

              <Link
                href="/admin/login"
                title="Login administrator"
                className="btn-admin d-inline-flex align-items-center gap-2"
              >
                <ShieldCheck size={16} />
                Admin
              </Link>
            </div>
          </nav>

          {/* MOBILE TOGGLE */}
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            className="navbar-toggle d-flex d-lg-none align-items-center justify-content-center"
            aria-label={
              open
                ? "Tutup menu navigasi"
                : "Buka menu navigasi"
            }
            aria-expanded={open}
            aria-controls="mobile-navigation"
          >
            {open ? (
              <X size={22} />
            ) : (
              <Menu size={22} />
            )}
          </button>
        </div>

        {/* MOBILE NAVIGATION */}
        {open && (
          <nav
            id="mobile-navigation"
            aria-label="Navigasi mobile"
            className="mobile-navigation d-lg-none"
          >
            <div className="d-flex flex-column gap-1">
              {NAV_LINKS.map((link) => {
                const active = isActive(link.href);

                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    title={`Kunjungi halaman ${link.label}`}
                    aria-current={
                      active ? "page" : undefined
                    }
                    className={`mobile-nav-link ${
                      active ? "active" : ""
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </div>

            <div className="mobile-nav-actions d-flex gap-2 mt-3 pt-3">
              <Link
                href="/route"
                onClick={() => setOpen(false)}
                className="btn-route flex-grow-1 d-flex align-items-center justify-content-center gap-2"
              >
                Cari Rute
                <ArrowRight size={16} />
              </Link>

              <Link
                href="/admin/login"
                onClick={() => setOpen(false)}
                className="btn-admin d-flex align-items-center justify-content-center gap-2"
              >
                <ShieldCheck size={16} />
                Admin
              </Link>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}

// Suspense boundary untuk usePathname()
export default function Navbar() {
  return (
    <Suspense fallback={<NavFallback />}>
      <NavbarContent />
    </Suspense>
  );
}
