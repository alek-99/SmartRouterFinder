
import type { Metadata } from "next";
import "bootstrap/dist/css/bootstrap.min.css";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { publicEnv } from "@/lib/env";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${publicEnv.appName} – Pencari Rute Terpendek A*`,
    template: `%s | ${publicEnv.appName}`,
  },
  description:
    "Temukan rute terpendek menuju destinasi wisata di Provinsi Banten menggunakan algoritma A* dan peta digital interaktif.",
  keywords: [
    "Wisata Banten",
    "Smart Router Finder",
    "Algoritma A*",
    "Baduy",
    "Anyer",
    "Tanjung Lesung",
    "Ujung Kulon",
    "Sawarna",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900 selection:bg-blue-100 selection:text-blue-900">
        {children}
      </body>
    </html>
  );
}
