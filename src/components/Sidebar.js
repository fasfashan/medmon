"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { storage } from "@/lib/storage";

const mainNavItems = [
  {
    href: "/",
    label: "Dashboard",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-6 h-6">
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
      </svg>
    ),
  },
  {
    href: "/proyek",
    label: "Proyek",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-6 h-6">
        <path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V7z" />
      </svg>
    ),
  },
  {
    href: "/artikel",
    label: "Artikel",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-6 h-6">
        <path d="M9 12h6M9 8h6M9 16h4M5 3h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2z" />
      </svg>
    ),
  },
  {
    href: "/review-queue",
    label: "Review Queue",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-6 h-6">
        <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2" />
        <rect x="9" y="3" width="6" height="4" rx="1" />
        <path d="M9 12l2 2 4-4" />
      </svg>
    ),
  },
  {
    href: "/media-sosial",
    label: "Media Sosial",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-6 h-6">
        <circle cx="18" cy="5" r="3" />
        <circle cx="6" cy="12" r="3" />
        <circle cx="18" cy="19" r="3" />
        <path d="M8.59 13.51l6.83 3.98M15.41 6.51l-6.82 3.98" />
      </svg>
    ),
  },
  {
    href: "/rangkuman-harian",
    label: "Rangkuman Harian",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-6 h-6">
        <rect x="3" y="4" width="18" height="18" rx="2" />
        <path d="M16 2v4M8 2v4M3 10h18" />
        <path d="M8 14h2M12 14h4M8 18h2M12 18h4" />
      </svg>
    ),
  },
  {
    href: "/laporan",
    label: "Laporan",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-6 h-6">
        <path d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    ),
  },
];

const footerNavItems = [
  {
    href: "/pengguna",
    label: "Pengguna",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-6 h-6">
        <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
      </svg>
    ),
  },
  {
    href: "/pengaturan",
    label: "Pengaturan",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-6 h-6">
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" />
      </svg>
    ),
  },
];

function NavItem({ href, label, icon, badge, pathname }) {
  const isActive = pathname === href;
  return (
    <Link
      href={href}
      className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
        isActive ? "bg-[#fafafa] text-[#414651]" : "text-[#414651] hover:bg-[#fafafa]"
      }`}
    >
      <span className="text-[#414651] shrink-0">{icon}</span>
      <span className="flex-1">{label}</span>
      {badge > 0 && (
        <span className="bg-[#fffaeb] text-[#b54708] text-xs font-semibold px-2 py-0.5 rounded-full shrink-0">
          {badge}
        </span>
      )}
    </Link>
  );
}

export default function Sidebar() {
  const pathname = usePathname();
  const [queueCount, setQueueCount] = useState(0);

  useEffect(() => {
    function refresh() {
      const proyek = storage.getProyek();
      const total = proyek.reduce((sum, p) => sum + storage.getScrapeResults(p.id).length, 0);
      setQueueCount(total);
    }
    refresh();
    window.addEventListener("queue-updated", refresh);
    return () => window.removeEventListener("queue-updated", refresh);
  }, [pathname]);

  return (
    <aside className="flex flex-col w-60 min-h-screen bg-white border-r border-[#e9eaeb] shrink-0">
      {/* Header */}
      <div className="flex flex-col gap-6 pt-8">
        <div className="flex items-center gap-2 px-6">
          {/* Logo */}
          <svg width="40" height="28" viewBox="0 0 40 28" fill="none" xmlns="http://www.w3.org/2000/svg" className="shrink-0">
            <rect x="0" y="4" width="8" height="20" rx="4" fill="#F63D68" />
            <rect x="12" y="0" width="8" height="28" rx="4" fill="#F63D68" opacity="0.7" />
            <rect x="24" y="8" width="8" height="16" rx="4" fill="#F63D68" opacity="0.4" />
          </svg>
          <span className="text-base font-medium text-[#414651] whitespace-nowrap">Media Monitoring</span>
        </div>

        {/* Main Navigation */}
        <nav className="flex flex-col gap-1 px-4">
          {mainNavItems.map((item) => (
            <NavItem
              key={item.href}
              {...item}
              pathname={pathname}
              badge={item.href === "/review-queue" ? queueCount : 0}
            />
          ))}
        </nav>
      </div>

      {/* Footer */}
      <div className="flex flex-col flex-1 justify-end pb-8 px-4">
        <div className="flex flex-col gap-3">
          {/* Footer Nav */}
          <div className="flex flex-col gap-1">
            {footerNavItems.map((item) => (
              <NavItem key={item.href} {...item} pathname={pathname} />
            ))}
          </div>

          {/* Divider */}
          <div className="h-px bg-[#e9eaeb] w-full" />

          {/* Account */}
          <div className="flex items-center justify-between px-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#F63D68] flex items-center justify-center text-white text-sm font-semibold shrink-0">
                OR
              </div>
              <div className="flex flex-col leading-tight">
                <span className="text-sm font-semibold text-[#181d27]">Olivia Rhye</span>
                <span className="text-sm text-[#535862]">olivia@untitledui.com</span>
              </div>
            </div>
            <button className="p-2 rounded-lg hover:bg-[#fafafa] transition-colors" aria-label="Log out">
              <svg viewBox="0 0 20 20" fill="none" stroke="#535862" strokeWidth={1.5} className="w-5 h-5">
                <path d="M13.5 10H3.5m0 0l3-3m-3 3l3 3M7 6V5a2 2 0 012-2h6a2 2 0 012 2v10a2 2 0 01-2 2H9a2 2 0 01-2-2v-1" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
