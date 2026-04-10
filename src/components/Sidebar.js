"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { storage } from "@/lib/storage";
import Image from "next/image";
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
    href: null,
    label: "News",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-6 h-6">
        <path d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10l6 6v8a2 2 0 01-2 2z" />
        <path d="M17 4v6h-6M9 12h6M9 16h4" />
      </svg>
    ),
    children: [
      { href: "/artikel", label: "Artikel" },
      { href: "/review-queue", label: "Review Artikel" },
      { href: "/rangkuman-harian", label: "Rangkuman Harian" },
    ],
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
  const isActive = pathname === href || pathname.startsWith(href + "/");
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

function NavItemWithSub({ href, label, icon, children, queueCount, pathname }) {
  const isParentActive = href ? (pathname === href || pathname.startsWith(href + "/")) : false;
  const isChildActive = children?.some((c) => pathname === c.href || pathname.startsWith(c.href + "/"));
  const [open, setOpen] = useState(isParentActive || isChildActive);

  // Auto-expand when navigating to a child route
  useEffect(() => {
    if (isParentActive || isChildActive) setOpen(true);
  }, [pathname, isParentActive, isChildActive]);

  return (
    <div className="flex flex-col">
      <button
        onClick={() => setOpen((o) => !o)}
        className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors w-full text-left ${
          isParentActive || isChildActive ? "bg-[#fafafa] text-[#414651]" : "text-[#414651] hover:bg-[#fafafa]"
        }`}
      >
        <span className="text-[#414651] shrink-0">{icon}</span>
        {href ? (
          <Link href={href} className="flex-1" onClick={(e) => e.stopPropagation()}>
            {label}
          </Link>
        ) : (
          <span className="flex-1">{label}</span>
        )}
        <svg
          viewBox="0 0 16 16"
          fill="none"
          className={`w-4 h-4 shrink-0 text-[#717680] transition-transform ${open ? "rotate-180" : ""}`}
        >
          <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {open && children?.length > 0 && (
        <div className="ml-2 flex flex-col gap-0.5 mt-0.5">
          {children.map((child) => {
            const isActive = pathname === child.href || pathname.startsWith(child.href + "/");
            const badge = child.href === "/review-queue" ? queueCount : 0;
            return (
              <Link
                key={child.href}
                href={child.href}
                className={`flex items-center justify-between px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  isActive ? "bg-[#fafafa] text-black" : "text-[#535862] hover:bg-[#fafafa] hover:text-[#414651]"
                }`}
              >
                <span>{child.label}</span>
                {badge > 0 && (
                  <span className="bg-[#fffaeb] text-[#b54708] text-xs font-semibold px-2 py-0.5 rounded-full shrink-0">
                    {badge}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      )}
    </div>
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
         <Image src="/logo.svg" alt="Logo" width={32} height={32} className="w-8 h-8" />
          <span className="text-lg font-semibold text-[#414651] whitespace-nowrap">Indigital PR</span>
        </div>

        {/* Main Navigation */}
        <nav className="flex flex-col gap-1 px-4">
          {mainNavItems.map((item) =>
            item.children ? (
              <NavItemWithSub
                key={item.href}
                {...item}
                pathname={pathname}
                queueCount={queueCount}
              />
            ) : (
              <NavItem
                key={item.href}
                {...item}
                pathname={pathname}
                badge={0}
              />
            )
          )}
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
