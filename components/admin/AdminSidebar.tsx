"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { logoutAdmin } from "@/lib/auth/admin";
import {
  Compass,
  LayoutDashboard,
  MapPin,
  BookOpen,
  Settings,
  LogOut,
  ChevronRight,
  User2,
} from "lucide-react";

const NAV_ITEMS = [
  {
    href: "/admin/dashboard",
    icon: LayoutDashboard,
    label: "Dashboard",
    description: "Statistik & ringkasan",
  },
  {
    href: "/admin/dashboard/destinations",
    icon: MapPin,
    label: "Destinasi",
    description: "CRUD titik destinasi",
  },
  {
    href: "/admin/dashboard/wisata",
    icon: BookOpen,
    label: "Informasi Wisata",
    description: "Konten wisata Baduy",
  },
  {
    href: "/admin/dashboard/settings",
    icon: Settings,
    label: "Pengaturan",
    description: "Konfigurasi sistem",
  },
];

export default function AdminSidebar({
  userEmail,
}: {
  userEmail: string;
}) {
  const pathname = usePathname();

  return (
    <aside className="hidden lg:flex w-64 flex-col border-r border-white/8 bg-slate-900/50 backdrop-blur-xl">
      {/* Logo */}
      <div className="p-5 border-b border-white/8">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 text-white shadow-lg shadow-blue-500/20 transition-transform duration-200 group-hover:scale-105">
            <Compass size={18} />
            <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-white/15 to-transparent" />
          </div>
          <div>
            <p className="text-sm font-bold text-white leading-none">
              Smart Router
            </p>
            <p className="text-[10px] text-slate-500 mt-0.5">Admin Panel</p>
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1">
        <p className="px-3 py-2 text-[10px] font-semibold uppercase tracking-widest text-slate-600">
          Menu
        </p>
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
              className={`admin-sidebar-item flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-all duration-200 group ${
                isActive
                  ? "active bg-blue-500/15 text-blue-400 border border-blue-500/20"
                  : "text-slate-400 hover:text-slate-200 hover:bg-white/5"
              }`}
            >
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors duration-200 ${
                  isActive
                    ? "bg-blue-500/20 text-blue-400"
                    : "text-slate-500 group-hover:text-slate-300"
                }`}
              >
                <Icon size={16} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium leading-none">{item.label}</p>
                <p
                  className={`text-[11px] mt-0.5 truncate ${
                    isActive ? "text-blue-400/70" : "text-slate-600"
                  }`}
                >
                  {item.description}
                </p>
              </div>
              {isActive && (
                <ChevronRight size={14} className="text-blue-400 shrink-0" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* User + Logout */}
      <div className="p-4 border-t border-white/8 space-y-2">
        <div className="flex items-center gap-3 px-3 py-2 rounded-xl">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-700 text-slate-300">
            <User2 size={15} />
          </div>
          <p className="text-xs text-slate-400 truncate flex-1">{userEmail}</p>
        </div>

        <form action={logoutAdmin}>
          <button
            type="submit"
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-all duration-200"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg">
              <LogOut size={16} />
            </div>
            Keluar
          </button>
        </form>
      </div>
    </aside>
  );
}
