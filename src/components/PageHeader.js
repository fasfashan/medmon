"use client";

import { usePathname } from "next/navigation";

const pageTitles = {
  "/": "Welcome back, Olivia!",
  "/proyek": "Proyek",
  "/artikel": "Artikel",
  "/review-queue": "Review Queue",
  "/media-sosial": "Media Sosial",
  "/rangkuman-harian": "Rangkuman Harian",
  "/laporan": "Laporan",
  "/pengguna": "Pengguna",
  "/pengaturan": "Pengaturan",
};

export default function PageHeader() {
  const pathname = usePathname();

  // Halaman dengan sub-header sendiri tidak perlu PageHeader
  if (pathname.startsWith("/review-queue/")) return null;

  const title = pageTitles[pathname] ?? "Media Monitoring";

  return (
    <header className="bg-white border-b border-[#e9eaeb] py-4 px-8 shrink-0">
      <h1 className="text-[30px] font-semibold leading-9.5 text-[#181d27]">
        {title}
      </h1>
    </header>
  );
}
