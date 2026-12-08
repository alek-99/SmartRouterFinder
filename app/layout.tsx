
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
  metadataBase: new URL(publicEnv.appUrl),
  title: {
    default: `Wisata Banten & Rute Terpendek A*`,
    template: `%s | ${publicEnv.appName}`,
  },
  description:
    "Jelajahi destinasi wisata Banten, temukan informasi tempat, dan cari rute perjalanan optimal dengan algoritma A* serta peta interaktif.",
  applicationName: publicEnv.appName,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: publicEnv.appName,
    title: "Wisata Banten & Rute Terpendek A*",
    description:
      "Jelajahi destinasi wisata Banten dan temukan rute perjalanan optimal dengan algoritma A*.",
    url: "/",
    images: [
      {
        url: "/image-tag.png",
        width: 1075,
        height: 530,
        alt: "Pantai wisata di Banten",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Wisata Banten & Rute Terpendek A*",
    description:
      "Jelajahi destinasi wisata Banten dan temukan rute perjalanan optimal dengan algoritma A*.",
    images: ["/image-tag.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
  verification: {
    google: "N3mk-L3ax1MCoCmYBfsz0qDgUyHN2aeDtPSVBfbVemM",
  },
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
