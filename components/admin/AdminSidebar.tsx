"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { logoutAdminAction } from "@/lib/auth/actions";
import {
  Compass,
  LayoutDashboard,
  MapPin,
  Search,
  MessageSquare,
  Star,
  Settings,
  LogOut,
  ChevronRight,
  User2,
  Menu,
  X,
  ExternalLink,
} from "lucide-react";

const NAV_ITEMS = [
  {
    href: "/admin/dashboard",
    icon: LayoutDashboard,
    label: "Dashboard",
    desc: "Statistik & grafik",
  },
  {
    href: "/admin/dashboard/destinations",
    icon: MapPin,
    label: "Destinasi Wisata",
    desc: "CRUD wisata & peta",
  },
  {
    href: "/admin/dashboard/searches",
    icon: Search,
    label: "Log Pencarian",
    desc: "Statistik rute A*",
  },
  {
    href: "/admin/dashboard/messages",
    icon: MessageSquare,
    label: "Pesan & Testimoni",
    desc: "Kelola pesan publik",
  },
  {
    href: "/admin/dashboard/ratings",
    icon: Star,
    label: "Moderasi Rating",
    desc: "Ulasan pengunjung",
  },
  {
    href: "/admin/dashboard/settings",
    icon: Settings,
    label: "Pengaturan",
    desc: "Kategori & situs",
  },
];

export default function AdminSidebar({ userEmail }: { userEmail: string }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navContent = (
    <div className="flex h-full flex-col">
      <div className="p-5 border-b border-white/10">
        <Link href="/admin/dashboard" className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 text-white shadow-lg shadow-blue-500/25">
            <Compass size={18} />
          </div>
          <div>
            <p className="text-sm font-bold text-white leading-none">
              Smart Router
            </p>
            <p className="text-[11px] text-cyan-400 mt-1">Admin Banten</p>
          </div>
        </Link>
      </div>

      <nav className="flex-1 p-3.5 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive =
            pathname === item.href ||
            (item.href !== "/admin/dashboard" &&
              pathname.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`admin-sidebar-item flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-all ${
                isActive
                  ? "active bg-blue-500/15 text-blue-300 border border-blue-500/25"
                  : "text-slate-400 hover:text-white hover:bg-white/5"
              }`}
            >
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                  isActive ? "bg-blue-500/20 text-blue-300" : "text-slate-500"
                }`}
              >
                <Icon size={16} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium leading-none truncate">{item.label}</p>
                <p className="text-[11px] text-slate-500 mt-1 truncate">
                  {item.desc}
                </p>
              </div>
              {isActive && (
                <ChevronRight size={14} className="text-blue-400 shrink-0" />
              )}
            </Link>
          );
        })}

        <div className="pt-3 mt-3 border-t border-white/10">
          <Link
            href="/"
            target="_blank"
            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-slate-400 hover:text-white hover:bg-white/5"
          >
            <ExternalLink size={14} />
            Lihat Situs Publik
          </Link>
        </div>
      </nav>

      <div className="p-4 border-t border-white/10 space-y-2">
        <div className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl bg-white/3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-800 text-slate-300 shrink-0">
            <User2 size={14} />
          </div>
          <p className="text-xs text-slate-300 truncate">{userEmail}</p>
        </div>

        <form action={logoutAdminAction}>
          <button
            type="submit"
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors"
          >
            <LogOut size={16} />
            Keluar (Logout)
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col border-r border-white/10 bg-slate-900/60 backdrop-blur-xl">
        {navContent}
      </aside>

      {/* Mobile Topbar & Drawer */}
      <div className="lg:hidden sticky top-0 z-50 border-b border-white/10 bg-slate-950/90 backdrop-blur-xl px-4 py-3 flex items-center justify-between">
        <Link href="/admin/dashboard" className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500 text-white">
            <Compass size={16} />
          </div>
          <span className="text-sm font-bold text-white">Admin Banten</span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="p-2 rounded-lg text-slate-300 hover:bg-white/10"
          aria-label="Toggle Admin Menu"
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative w-64 max-w-[80vw] bg-slate-900 border-r border-white/10 z-10">
            {navContent}
          </div>
        </div>
      )}
    </>
  );
}
