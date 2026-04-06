"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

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

// Pages that manage their own header
const NO_HEADER_PREFIXES = ["/review-queue/", "/artikel/"];

export default function PageHeader() {
  const pathname = usePathname();
  const [dynamicTitle, setDynamicTitle] = useState("");

  useEffect(() => {
    setDynamicTitle("");
  }, [pathname]);

  if (NO_HEADER_PREFIXES.some((p) => pathname.startsWith(p))) return null;

  const title = dynamicTitle || pageTitles[pathname] || pageTitles["/proyek"];

  return (
    <header className="bg-white border-b border-[#e9eaeb] py-4 px-8 shrink-0">
      <h1 className="text-[30px] font-semibold leading-9.5 text-[#181d27]">
        {title}
      </h1>
    </header>
  );
}
