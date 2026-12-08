
"use client";

import Link from "next/link";
import Image from "next/image";
import {
  Mail,
  MapPin,
  Phone,
  Share2,
  MessageCircle,
  ArrowUpRight,
} from "lucide-react";

import { publicEnv } from "@/lib/env";

interface FooterProps {
  settings?: Record<string, string>;
}

export default function Footer({ settings = {} }: FooterProps) {
  const currentYear = new Date().getFullYear();

  const email = settings.contact_email || "info@smartrouterbanten.id";
  const phone = settings.contact_phone || "+62 812-8800-2026";
  const whatsapp = settings.whatsapp || "6281288002026";
  const instagram = settings.instagram || "@smartrouterbanten";
  const address =
    settings.office_address || "Serang, Provinsi Banten, Indonesia";

  return (
    <footer className="bantengo-footer">

      <div className="footer-top-line" />

      <div className="container py-5">

        <div className="row g-4 g-lg-5">

          {/* BRAND */}
          <div className="col-12 col-md-6 col-lg-4">

            <Link
              href="/"
              className="footer-brand"
              aria-label="Bantengo Beranda"
            >
              <Image
                src="/logo.png"
                alt={publicEnv.appName}
                width={48}
                height={48}
                className="footer-logo"
              />

              <span>{publicEnv.appName}</span>
            </Link>

            <p className="footer-description mt-3">
              Platform pencarian rute terpendek menuju destinasi
              wisata di Provinsi Banten menggunakan algoritma
              A* (A-Star) dan peta digital OpenStreetMap.
            </p>

            <div className="footer-address">
              <MapPin size={16} />
              <span>{address}</span>
            </div>

          </div>

          {/* NAVIGATION */}
          <div className="col-6 col-md-6 col-lg-2">

            <h3 className="footer-heading">
              Navigasi
            </h3>

            <ul className="footer-links">

              <li>
                <Link href="/">Beranda</Link>
              </li>

              <li>
                <Link href="/wisata">
                  Katalog Wisata Banten
                </Link>
              </li>

              <li>
                <Link href="/route">
                  Smart Router Finder
                </Link>
              </li>

              <li>
                <Link href="/admin/login">
                  Dashboard Admin
                </Link>
              </li>

            </ul>

          </div>

          {/* CONTACT */}
          <div className="col-6 col-md-6 col-lg-3">

            <h3 className="footer-heading">
              Kontak & Sosial
            </h3>

            <ul className="footer-contact-list">

              <li>
                <Mail size={16} />

                <a href={`mailto:${email}`}>
                  {email}
                </a>
              </li>

              <li>
                <Phone size={16} />

                <span>{phone}</span>
              </li>

              <li>
                <MessageCircle size={16} />

                <a
                  href={`https://wa.me/${whatsapp.replace(/\D/g, "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  WhatsApp Resmi
                  <ArrowUpRight size={12} />
                </a>
              </li>

              <li>
                <Share2 size={16} />

                <span>{instagram}</span>
              </li>

            </ul>

          </div>

          {/* MAP */}
          <div className="col-12 col-md-6 col-lg-3">

            <h3 className="footer-heading">
              Peta Banten
            </h3>

            <div className="footer-map">

              <iframe
                title="Peta Provinsi Banten"
                src="https://www.openstreetmap.org/export/embed.html?bbox=105.15%2C-6.95%2C106.65%2C-5.85&layer=mapnik"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />

            </div>

            <span className="footer-map-caption">
              Explore destinations across Banten.
            </span>

          </div>

        </div>

        {/* COPYRIGHT */}
        <div className="footer-bottom">

          <p>
            © {currentYear} {publicEnv.appName}.
            Smart Router Finder © A start Algorithm.
          </p>

          <p>
            Algoritma A* <span>·</span> PostGIS <span>·</span> Next.js App Router
          </p>

        </div>

      </div>
<style jsx global>{`

/* =========================================
   BANTENGO FOOTER
   LIGHT EDITORIAL DESIGN
========================================= */

.bantengo-footer {
  --footer-bg: #bbbbbb;
  --footer-white: #ffffff;
  --footer-green: #19372d;
  --footer-gold: #c9a653;
  --footer-text: #354139;
  --footer-muted: black;
  --footer-border: #e1e5df;

  position: relative;
  width: 100%;
  overflow: hidden;

  background: var(--footer-bg);
  color: var(--footer-text);
}

/* =========================================
   TOP LINE
========================================= */

.footer-top-line {
  width: 100%;
  height: 2px;

  background: linear-gradient(
    90deg,
    transparent 0%,
    var(--footer-gold) 30%,
    var(--footer-green) 70%,
    transparent 100%
  );

  opacity: 0.65;
}

/* =========================================
   BRAND
========================================= */

.footer-brand {
  display: inline-flex;
  align-items: center;
  gap: 12px;

  text-decoration: none;
  color: var(--footer-green);

  font-size: 20px;
  font-weight: 700;
  letter-spacing: -0.5px;

  transition: color 0.25s ease;
}

.footer-brand:hover {
  color: var(--footer-gold);
}

.footer-logo {
  width: 48px;
  height: 48px;
  object-fit: contain;
  flex-shrink: 0;
}

.footer-description {
  max-width: 350px;

  color: var(--footer-muted);

  font-size: 13px;
  line-height: 1.9;
}

/* =========================================
   ADDRESS
========================================= */

.footer-address {
  display: flex;
  align-items: flex-start;
  gap: 10px;

  margin-top: 20px;

  color: var(--footer-muted);

  font-size: 12px;
  line-height: 1.7;
}

.footer-address svg {
  flex-shrink: 0;
  margin-top: 2px;
  color: var(--footer-gold);
}

/* =========================================
   HEADINGS
========================================= */

.footer-heading {
  margin: 5px 0 22px;

  color: var(--footer-green);

  font-size: 13px;
  font-weight: 700;
  letter-spacing: -0.1px;
}

/* =========================================
   NAVIGATION
========================================= */

.footer-links,
.footer-contact-list {
  display: flex;
  flex-direction: column;
  gap: 14px;

  padding: 0;
  margin: 0;

  list-style: none;
}

.footer-links a,
.footer-contact-list a {
  display: inline-flex;
  align-items: center;
  gap: 7px;

  color: var(--footer-muted);

  font-size: 12px;
  line-height: 1.6;

  text-decoration: none;

  transition:
    color 0.25s ease,
    transform 0.25s ease;
}

.footer-links a:hover,
.footer-contact-list a:hover {
  color: var(--footer-gold-dark, #a98635);
  transform: translateX(3px);
}

/* =========================================
   CONTACT
========================================= */

.footer-contact-list li {
  display: flex;
  align-items: center;
  gap: 11px;

  min-width: 0;

  color: var(--footer-muted);
  font-size: 12px;
}

.footer-contact-list li > svg {
  flex-shrink: 0;
  color: var(--footer-gold);
}

.footer-contact-list li a,
.footer-contact-list li span {
  min-width: 0;
  overflow-wrap: anywhere;
}

/* =========================================
   MAP
========================================= */

.footer-map {
  width: 100%;
  height: 155px;

  overflow: hidden;

  background: #e9ece8;

  border: 1px solid var(--footer-border);
  border-radius: 7px;

  transition:
    border-color 0.25s ease,
    box-shadow 0.25s ease;
}

.footer-map:hover {
  border-color: rgba(201, 166, 83, 0.6);

  box-shadow:
    0 8px 25px rgba(25, 55, 45, 0.06);
}

.footer-map iframe {
  display: block;

  width: 100%;
  height: 100%;

  border: 0;
}

.footer-map-caption {
  display: block;

  margin-top: 10px;

  color: var(--footer-muted);

  font-size: 10px;
  letter-spacing: 0.2px;
}

/* =========================================
   FOOTER BOTTOM
========================================= */

.footer-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;

  gap: 12px;

  margin-top: 48px;
  padding-top: 23px;

  border-top: 1px solid var(--footer-border);
}

.footer-bottom p {
  margin: 0;

  color: var(--footer-muted);

  font-size: 10px;
  line-height: 1.8;
}

.footer-bottom span {
  padding: 0 4px;
  color: var(--footer-gold);
}

/* =========================================
   TABLET
========================================= */

@media (max-width: 991.98px) {
  .footer-bottom {
    margin-top: 35px;
  }

  .footer-description {
    max-width: 420px;
  }
}

/* =========================================
   MOBILE
========================================= */

@media (max-width: 767.98px) {
  .bantengo-footer .container {
    padding-top: 45px !important;
    padding-bottom: 30px !important;
  }

  .footer-heading {
    margin-bottom: 17px;
  }

  .footer-links,
  .footer-contact-list {
    gap: 12px;
  }

  .footer-bottom {
    align-items: flex-start;
    flex-direction: column;

    gap: 8px;

    margin-top: 30px;
    padding-top: 20px;
  }
}

/* =========================================
   SMALL MOBILE
========================================= */

@media (max-width: 420px) {
  .footer-brand {
    font-size: 18px;
  }

  .footer-logo {
    width: 42px;
    height: 42px;
  }

  .footer-description {
    font-size: 12px;
  }

  .footer-heading {
    font-size: 12px;
  }

  .footer-links a,
  .footer-contact-list li {
    font-size: 11px;
  }

  .footer-map {
    height: 145px;
  }

  .footer-bottom p {
    font-size: 9px;
  }
}

      `}</style>
    </footer>
    
  );
}
