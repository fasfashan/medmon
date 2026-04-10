"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { storage } from "@/lib/storage";

const PLATFORMS = ["twitter", "instagram", "tiktok", "threads"];

const PLATFORM_LABELS = {
  twitter: "Twitter / X",
  instagram: "Instagram",
  tiktok: "TikTok",
  threads: "Threads",
};

export default function MediaSosialPage() {
  const [proyek, setProyek] = useState([]);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const PAGE_SIZE = 5;

  useEffect(() => {
    const projects = storage.getProyek().map((p) => {
      const posts = storage.getSosmedPosts(p.id);
      const platformCounts = {};
      PLATFORMS.forEach((pl) => {
        platformCounts[pl] = posts.filter((post) => post.platform === pl).length;
      });
      return { ...p, totalPosts: posts.length, platformCounts };
    });
    setProyek(projects);
  }, []);

  const totalPostsAll = proyek.reduce((sum, p) => sum + p.totalPosts, 0);

  const filtered = proyek.filter((p) =>
    p.nama.toLowerCase().includes(search.toLowerCase())
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  return (
    <div className="flex flex-col gap-6 py-8 min-h-full">
      <div className="px-8 flex flex-col gap-6">
        {/* Toolbar */}
        <div className="flex items-center justify-between gap-4">
          <div className="relative w-80">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#717680]">
              <svg viewBox="0 0 20 20" fill="none" className="w-5 h-5">
                <path d="M17.5 17.5l-3.5-3.5m0 0A6.5 6.5 0 1 0 5 5a6.5 6.5 0 0 0 9 9Z" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <input
              type="text"
              placeholder="Cari project"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
              className="w-full bg-white border border-[#d5d7da] rounded-lg pl-10 pr-4 py-2.5 text-sm text-[#181d27] placeholder:text-[#717680] shadow-[0px_1px_2px_0px_rgba(10,13,18,0.05)] outline-none focus:border-[#f97587] transition-colors"
            />
          </div>
          <p className="text-sm text-[#535862]">
            <span className="font-semibold text-[#181d27]">{filtered.length} project</span> · {totalPostsAll.toLocaleString("id-ID")} postingan total
          </p>
        </div>

        {/* Project list */}
        <div className="flex flex-col gap-3">
          {paginated.map((p) => (
            <Link
              key={p.id}
              href={`/media-sosial/${p.id}`}
              className="bg-white border border-[#e9eaeb] rounded-xl px-6 py-5 flex items-center justify-between hover:border-[#d5d7da] hover:shadow-[0px_1px_3px_0px_rgba(10,13,18,0.08)] transition-all"
            >
              <div className="flex flex-col gap-1.5">
                <p className="text-sm font-semibold text-[#181d27]">{p.nama}</p>
                <div className="flex items-center gap-3">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${p.status === "aktif" ? "bg-[#ecfdf3] text-[#027a48]" : "bg-[#fffaeb] text-[#b54708]"}`}>
                    {p.status === "aktif" ? "Aktif" : "Pause"}
                  </span>
                  <span className="text-xs text-[#717680]">{p.keywords?.length || 0} keyword</span>
                </div>
              </div>
              <div className="flex items-center gap-6 text-center">
                <div>
                  <p className="text-lg font-bold text-[#181d27]">{p.totalPosts.toLocaleString("id-ID")}</p>
                  <p className="text-xs text-[#717680]">Total post</p>
                </div>
                {PLATFORMS.map((pl) => p.platformCounts[pl] > 0 && (
                  <div key={pl}>
                    <p className="text-lg font-bold text-[#181d27]">{p.platformCounts[pl].toLocaleString("id-ID")}</p>
                    <p className="text-xs text-[#717680]">{PLATFORM_LABELS[pl]}</p>
                  </div>
                ))}
              </div>
            </Link>
          ))}

          {filtered.length === 0 && (
            <div className="py-12 text-center text-sm text-[#717680]">Tidak ada proyek ditemukan</div>
          )}
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between pt-1">
          <button
            disabled={currentPage <= 1}
            onClick={() => setCurrentPage((p) => p - 1)}
            className={`bg-white border border-[#e9eaeb] rounded-lg px-4 py-2 text-sm font-semibold shadow-[0px_1px_2px_0px_rgba(10,13,18,0.05)] ${currentPage <= 1 ? "text-[#d5d7da] cursor-not-allowed" : "text-[#414651] hover:bg-[#f9fafb] cursor-pointer"}`}
          >Previous</button>
          <p className="text-sm font-medium text-[#414651]">Page {currentPage} of {totalPages}</p>
          <button
            disabled={currentPage >= totalPages}
            onClick={() => setCurrentPage((p) => p + 1)}
            className={`bg-white border border-[#e9eaeb] rounded-lg px-4 py-2 text-sm font-semibold shadow-[0px_1px_2px_0px_rgba(10,13,18,0.05)] ${currentPage >= totalPages ? "text-[#d5d7da] cursor-not-allowed" : "text-[#414651] hover:bg-[#f9fafb] cursor-pointer"}`}
          >Next</button>
        </div>
      </div>
    </div>
  );
}
