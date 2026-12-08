
"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { logoutAdminAction } from "@/lib/auth/actions";

import {
  LayoutDashboard,
  MapPin,
  Search,
  MessageSquare,
  Star,
  Settings,
  LogOut,
  UserRound,
  Menu,
  X,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const NAV_ITEMS = [
  {
    href: "/admin/dashboard",
    icon: LayoutDashboard,
    label: "Dashboard",
  },
  {
    href: "/admin/dashboard/destinations",
    icon: MapPin,
    label: "Destinasi Wisata",
  },
  {
    href: "/admin/dashboard/searches",
    icon: Search,
    label: "Log Pencarian",
  },
  {
    href: "/admin/dashboard/messages",
    icon: MessageSquare,
    label: "Pesan & Testimoni",
  },
  {
    href: "/admin/dashboard/ratings",
    icon: Star,
    label: "Moderasi Rating",
  },
  {
    href: "/admin/dashboard/settings",
    icon: Settings,
    label: "Pengaturan",
  },
];

interface AdminSidebarProps {
  userEmail: string;
}

export default function AdminSidebar({
  userEmail,
}: AdminSidebarProps) {
  const pathname = usePathname();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const isActive = (href: string) => {
    if (href === "/admin/dashboard") {
      return pathname === href;
    }

    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const closeMobile = () => setMobileOpen(false);

  const filteredItems = NAV_ITEMS.filter((item) =>
    item.label.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const sidebarContent = (
    <div className="bantengo-sidebar-inner">

      {/* BRAND */}
      <div className="bantengo-sidebar-brand">
        <Link
          href="/admin/dashboard"
          onClick={closeMobile}
          className="bantengo-logo-link"
          title="Bantengo Admin"
        >
          <Image
            src="/logo.png"
            alt="Bantengo"
            width={150}
            height={45}
            priority
            className="bantengo-sidebar-logo"
          />

          <span className="bantengo-mini-logo">B</span>
        </Link>
      </div>

      {/* PROFILE */}
      <div className="bantengo-profile">
        <div className="bantengo-avatar">
          <UserRound size={18} strokeWidth={1.8} />
        </div>

        <div className="bantengo-profile-info">
          <span className="bantengo-profile-name">
            Administrator
          </span>

          <span className="bantengo-profile-email">
            {userEmail}
          </span>
        </div>

        <span className="bantengo-profile-status" />
      </div>

      {/* SEARCH */}
      <div className="bantengo-search">
        <Search size={17} strokeWidth={2} />

        <input
          type="text"
          placeholder="Search..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          aria-label="Cari menu"
        />
      </div>

      {/* NAVIGATION */}
      <nav className="bantengo-navigation">
        {filteredItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={closeMobile}
              aria-current={active ? "page" : undefined}
              className={`bantengo-nav-item ${
                active ? "active" : ""
              }`}
              title={collapsed ? item.label : undefined}
            >
              <span className="bantengo-nav-icon">
                <Icon size={19} strokeWidth={2} />
              </span>

              <span className="bantengo-nav-text">
                {item.label}
              </span>
            </Link>
          );
        })}

        {filteredItems.length === 0 && (
          <div className="bantengo-empty-search">
            Menu tidak ditemukan
          </div>
        )}
      </nav>

      {/* OTHER MENU */}
      <div className="bantengo-section-label">
        LAINNYA
      </div>

      <nav className="bantengo-navigation">
        <Link
          href="/"
          target="_blank"
          className="bantengo-nav-item"
          title={collapsed ? "Lihat Situs Publik" : undefined}
        >
          <span className="bantengo-nav-icon">
            <ExternalLink size={19} strokeWidth={2} />
          </span>

          <span className="bantengo-nav-text">
            Lihat Situs Publik
          </span>
        </Link>
      </nav>

      {/* FOOTER */}
      <div className="bantengo-sidebar-footer">
        <form action={logoutAdminAction}>
          <button
            type="submit"
            className="bantengo-logout-button"
            title={collapsed ? "Logout" : undefined}
          >
            <LogOut size={19} strokeWidth={2} />

            <span>Logout</span>
          </button>
        </form>

        <div className="bantengo-sidebar-copyright">
          © {new Date().getFullYear()} Bantengo
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* MOBILE HEADER */}
      <div className="bantengo-mobile-header d-lg-none">
        <Link href="/admin/dashboard">
          <Image
            src="/logo.png"
            alt="Bantengo"
            width={120}
            height={38}
            className="bantengo-mobile-logo"
          />
        </Link>

        <button
          type="button"
          className="bantengo-mobile-toggle"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle sidebar"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
      </div>

      {/* DESKTOP SIDEBAR */}
      <aside
        className={`bantengo-sidebar d-none d-lg-flex ${
          collapsed ? "is-collapsed" : ""
        }`}
      >
        {sidebarContent}

        {/* COLLAPSE BUTTON */}
        <button
          type="button"
          className="bantengo-collapse-button"
          onClick={() => setCollapsed(!collapsed)}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? (
            <ChevronRight size={16} />
          ) : (
            <ChevronLeft size={16} />
          )}
        </button>
      </aside>

      {/* MOBILE SIDEBAR */}
      {mobileOpen && (
        <div className="bantengo-mobile-overlay d-lg-none">
          <div
            className="bantengo-mobile-backdrop"
            onClick={closeMobile}
          />

          <aside className="bantengo-mobile-sidebar">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* STYLES */}
      <style jsx global>{`

        :root {
          --admin-sidebar-width: 250px;
          --admin-sidebar-collapsed: 76px;

          --admin-dark: #242526;
          --admin-dark-hover: #343536;
          --admin-dark-active: #3c3d3e;

          --admin-white: #f5f5f5;
          --admin-muted: #a6a7a8;
          --admin-border: rgba(255,255,255,.10);

          --admin-purple: #8b5cf6;
        }

        /* SIDEBAR */

        .bantengo-sidebar {
          position: sticky;
          top: 0;

          width: var(--admin-sidebar-width);
          min-width: var(--admin-sidebar-width);
          height: 100vh;

          display: flex;
          flex-direction: column;

          background: var(--admin-dark);
          color: var(--admin-white);

          border-right: 1px solid var(--admin-border);

          z-index: 100;

          transition:
            width .25s ease,
            min-width .25s ease;

          overflow: visible;
        }

        .bantengo-sidebar-inner {
          position: relative;

          display: flex;
          flex-direction: column;

          width: 100%;
          height: 100%;
          min-height: 0;

          overflow-x: hidden;
          overflow-y: auto;

          background: var(--admin-dark);

          scrollbar-width: thin;
          scrollbar-color: #454647 transparent;
        }

        .bantengo-sidebar-inner::-webkit-scrollbar {
          width: 4px;
        }

        .bantengo-sidebar-inner::-webkit-scrollbar-thumb {
          background: #454647;
          border-radius: 10px;
        }

        /* BRAND */

        .bantengo-sidebar-brand {
          min-height: 75px;
          height: 75px;

          padding: 0 20px;

          display: flex;
          align-items: center;

          border-bottom: 1px solid var(--admin-border);
        }

        .bantengo-logo-link {
          display: flex;
          align-items: center;

          text-decoration: none;
          min-width: 0;
        }

        .bantengo-sidebar-logo {
          display: block;

          width: 145px;
          height: auto;
          max-height: 45px;

          object-fit: contain;
          object-position: left center;
        }

        .bantengo-mini-logo {
          display: none;

          width: 36px;
          height: 36px;

          align-items: center;
          justify-content: center;

          // background: #7653e8;
          color: #fff;

          border-radius: 9px;

          font-size: 19px;
          font-weight: 800;
        }

        /* PROFILE */

        .bantengo-profile {
          display: flex;
          align-items: center;

          gap: 11px;

          padding: 20px 18px;

          min-width: 0;
        }

        .bantengo-avatar {
          width: 37px;
          height: 37px;
          min-width: 37px;

          display: flex;
          align-items: center;
          justify-content: center;

          border-radius: 9px;

          background: #3b3156;
          color: #c4a7ff;

          border: 1px solid rgba(167,139,250,.2);
        }

        .bantengo-profile-info {
          display: flex;
          flex-direction: column;

          flex: 1;
          min-width: 0;

          gap: 4px;
        }

        .bantengo-profile-name {
          color: #f5f5f5;

          font-size: 11px;
          font-weight: 700;
        }

        .bantengo-profile-email {
          color: #999a9b;

          font-size: 9px;

          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .bantengo-profile-status {
          width: 7px;
          height: 7px;
          min-width: 7px;

          background: #39c58b;
          border-radius: 50%;
        }

        /* SEARCH */

        .bantengo-search {
          height: 40px;

          margin: 0 17px 13px;
          padding: 0 11px;

          display: flex;
          align-items: center;

          gap: 10px;

          background: #393a3b;

          border: 1px solid rgba(255,255,255,.04);
          border-radius: 6px;

          color: #b7b8b9;
        }

        .bantengo-search input {
          width: 100%;
          min-width: 0;

          padding: 0;

          border: 0;
          outline: none;

          background: transparent;

          color: #fff;

          font-size: 11px;
        }

        .bantengo-search input::placeholder {
          color: #b2b3b4;
        }

        /* NAVIGATION */

        .bantengo-navigation {
          display: flex;
          flex-direction: column;

          padding: 0 9px;

          gap: 4px;
        }

        .bantengo-nav-item {
          position: relative;

          width: 100%;
          min-height: 40px;

          display: flex;
          align-items: center;

          gap: 13px;

          padding: 0 11px;

          color: #c5c6c7;

          background: transparent;

          border-radius: 6px;

          text-decoration: none;

          font-size: 11px;
          font-weight: 500;

          transition:
            color .2s ease,
            background .2s ease;
        }

        .bantengo-nav-icon {
          width: 20px;
          min-width: 20px;

          display: flex;
          align-items: center;
          justify-content: center;

          color: #c0c1c2;
        }

        .bantengo-nav-text {
          flex: 1;
          min-width: 0;

          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        /* HOVER */

        .bantengo-nav-item:hover {
          color: #fff;
          background: var(--admin-dark-hover);
        }

        .bantengo-nav-item:hover .bantengo-nav-icon {
          color: #fff;
        }

        /* ACTIVE */

        .bantengo-nav-item.active {
          color: #fff;
          background: var(--admin-dark-active);
          font-weight: 700;
        }

        .bantengo-nav-item.active .bantengo-nav-icon {
          color: #fff;
        }

        .bantengo-empty-search {
          padding: 14px 10px;

          color: var(--admin-muted);
          font-size: 10px;
        }

        /* SECTION */

        .bantengo-section-label {
          padding: 23px 20px 9px;

          color: #858687;

          font-size: 9px;
          font-weight: 700;

          letter-spacing: 1.2px;
        }

        /* FOOTER */

        .bantengo-sidebar-footer {
          margin-top: auto;

          padding: 13px 9px 14px;

          border-top: 1px solid var(--admin-border);
        }

        .bantengo-logout-button {
          width: 100%;
          min-height: 43px;

          display: flex;
          align-items: center;

          gap: 13px;

          padding: 0 11px;

          border: 0;
          border-radius: 6px;

          background: transparent;

          color: #d0d0d0;

          font-size: 11px;
          font-weight: 600;

          cursor: pointer;

          transition: all .2s ease;
        }

        .bantengo-logout-button:hover {
          background: #393a3b;
          color: #fff;
        }

        .bantengo-logout-button svg {
          min-width: 20px;
        }

        .bantengo-sidebar-copyright {
          padding-top: 12px;

          text-align: center;

          color: #777879;
          font-size: 9px;
        }

        /* COLLAPSE BUTTON */

        .bantengo-collapse-button {
          position: absolute;

          top: 44px;
          right: -12px;

          z-index: 10;

          width: 25px;
          height: 25px;

          display: flex;
          align-items: center;
          justify-content: center;

          background: #393a3b;

          color: #fff;

          border: 2px solid #242526;
          border-radius: 50%;

          cursor: pointer;

          transition: background .2s ease;
        }

        .bantengo-collapse-button:hover {
          background: #555657;
        }

        /* COLLAPSED */

        .bantengo-sidebar.is-collapsed {
          width: var(--admin-sidebar-collapsed);
          min-width: var(--admin-sidebar-collapsed);
        }

        .bantengo-sidebar.is-collapsed .bantengo-sidebar-brand {
          padding: 0;
          justify-content: center;
        }

        .bantengo-sidebar.is-collapsed .bantengo-sidebar-logo {
          display: none;
        }

        .bantengo-sidebar.is-collapsed .bantengo-mini-logo {
          display: flex;
        }

        .bantengo-sidebar.is-collapsed .bantengo-profile {
          justify-content: center;
          padding: 18px 0;
        }

        .bantengo-sidebar.is-collapsed .bantengo-profile-info,
        .bantengo-sidebar.is-collapsed .bantengo-profile-status,
        .bantengo-sidebar.is-collapsed .bantengo-nav-text,
        .bantengo-sidebar.is-collapsed .bantengo-section-label,
        .bantengo-sidebar.is-collapsed .bantengo-sidebar-copyright {
          display: none;
        }

        .bantengo-sidebar.is-collapsed .bantengo-search {
          width: 48px;
          height: 42px;

          margin: 0 auto 13px;
          padding: 0;

          justify-content: center;
        }

        .bantengo-sidebar.is-collapsed .bantengo-search input {
          display: none;
        }

        .bantengo-sidebar.is-collapsed .bantengo-navigation {
          padding: 0 10px;
        }

        .bantengo-sidebar.is-collapsed .bantengo-nav-item {
          justify-content: center;

          width: 54px;
          height: 43px;
          min-height: 43px;

          padding: 0;
        }

        .bantengo-sidebar.is-collapsed .bantengo-nav-icon {
          width: 22px;
        }

        .bantengo-sidebar.is-collapsed .bantengo-sidebar-footer {
          padding: 12px 10px;
        }

        .bantengo-sidebar.is-collapsed .bantengo-logout-button {
          justify-content: center;
          padding: 0;
        }

        .bantengo-sidebar.is-collapsed .bantengo-logout-button span {
          display: none;
        }

        /* MOBILE HEADER */

        .bantengo-mobile-header {
          height: 58px;

          padding: 0 18px;

          display: flex;
          align-items: center;
          justify-content: space-between;

          background: var(--admin-dark);

          border-bottom: 1px solid var(--admin-border);

          position: sticky;
          top: 0;

          z-index: 1050;
        }

        .bantengo-mobile-logo {
          width: 115px;
          height: auto;

          object-fit: contain;
        }

        .bantengo-mobile-toggle {
          width: 37px;
          height: 37px;

          display: flex;
          align-items: center;
          justify-content: center;

          border: 1px solid rgba(255,255,255,.15);
          border-radius: 7px;

          color: #fff;

          background: #393a3b;

          cursor: pointer;
        }

        /* MOBILE DRAWER */

        .bantengo-mobile-overlay {
          position: fixed;
          inset: 0;

          z-index: 1100;

          display: flex;
        }

        .bantengo-mobile-backdrop {
          position: absolute;
          inset: 0;

          background: rgba(0,0,0,.65);
          backdrop-filter: blur(2px);
        }

        .bantengo-mobile-sidebar {
          position: relative;
          z-index: 2;

          width: 270px;
          max-width: 85vw;
          height: 100%;

          background: var(--admin-dark);

          box-shadow: 5px 0 30px rgba(0,0,0,.25);

          animation: bantengoSidebarIn .22s ease;
        }

        .bantengo-mobile-sidebar .bantengo-sidebar-inner {
          height: 100%;
          overflow-y: auto;
        }

        .bantengo-mobile-sidebar .bantengo-sidebar-brand {
          padding: 0 20px;
        }

        .bantengo-mobile-sidebar .bantengo-sidebar-logo {
          display: block;
        }

        .bantengo-mobile-sidebar .bantengo-mini-logo {
          display: none;
        }

        @keyframes bantengoSidebarIn {
          from {
            transform: translateX(-100%);
          }

          to {
            transform: translateX(0);
          }
        }

        /* RESPONSIVE */

        @media (max-width: 991.98px) {
          .bantengo-mobile-sidebar .bantengo-profile {
            padding: 20px 18px;
          }

          .bantengo-mobile-sidebar .bantengo-nav-item {
            min-height: 43px;
          }

          .bantengo-mobile-sidebar .bantengo-nav-text {
            display: block;
          }

          .bantengo-mobile-sidebar .bantengo-search input {
            display: block;
          }
        }

      `}</style>
    </>
  );
}
