"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { storage } from "@/lib/storage";

export default function ReviewQueuePage() {
  const [projects, setProjects] = useState([]);
  const [search, setSearch] = useState("");
  const router = useRouter();

  useEffect(() => {
    const proyek = storage.getProyek();
    const enriched = proyek.map((p) => {
      const queue = storage.getScrapeResults(p.id);
      const pending = queue.length;
      const terlama = pending > 0 ? queue[queue.length - 1].tanggal : null;
      return {
        ...p,
        pending,
        isEmpty: pending === 0,
        badge: pending > 10 ? "Menumpuk" : null,
        terlama,
      };
    });
    setProjects(enriched);
  }, []);

  const totalPending = projects.reduce((sum, p) => sum + p.pending, 0);

  const filtered = projects.filter((p) =>
    p.nama.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex flex-col gap-6 py-8 min-h-full">
      <div className="px-8 flex flex-col gap-4">
        {/* Toolbar */}
        <div className="flex items-center justify-between gap-4">
          <div className="relative w-72">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#717680]">
              <svg viewBox="0 0 20 20" fill="none" className="w-5 h-5">
                <path d="M17.5 17.5l-3.5-3.5m0 0A6.5 6.5 0 1 0 5 5a6.5 6.5 0 0 0 9 9Z" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <input
              type="text"
              placeholder="Cari project"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-white border border-[#d5d7da] rounded-lg pl-10 pr-4 py-2.5 text-sm text-[#181d27] placeholder:text-[#717680] shadow-[0px_1px_2px_0px_rgba(10,13,18,0.05)] outline-none focus:border-[#f97587] transition-colors"
            />
          </div>
          <p className="text-sm font-semibold text-[#181d27]">
            {totalPending} artikel menunggu review
          </p>
        </div>

        {/* Warning banner */}
        <div className="flex items-center gap-2 text-sm text-[#535862]">
          <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#fffaeb] text-[#b54708] text-xs font-medium shrink-0">
            Warning
          </span>
          <p>
            Artikel hasil crawling menunggu review sebelum masuk ke dashboard klien. Klik project untuk mulai review.
          </p>
        </div>

        {/* Project list */}
        <div className="flex flex-col gap-3">
          {filtered.map((project) => (
            <button
              key={project.id}
              disabled={project.isEmpty}
              onClick={() => !project.isEmpty && router.push(`/review-queue/${project.id}`)}
              className={`w-full text-left flex items-center justify-between px-6 py-4 rounded-xl border transition-colors ${
                project.isEmpty
                  ? "bg-[#fafafa] border-[#e9eaeb] cursor-default"
                  : "bg-white border-[#e9eaeb] hover:border-[#f97587] hover:shadow-sm cursor-pointer"
              }`}
            >
              {/* Left */}
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <span
                    className={`text-sm font-semibold leading-5 ${
                      project.isEmpty ? "text-[#a4a7ae]" : "text-[#181d27]"
                    }`}
                  >
                    {project.nama}
                  </span>
                  {project.badge && (
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#fffaeb] text-[#b54708] text-xs font-medium">
                      {project.badge}
                    </span>
                  )}
                </div>
                <p className={`text-xs leading-5 ${project.isEmpty ? "text-[#a4a7ae]" : "text-[#535862]"}`}>
                  {project.isEmpty
                    ? "Tidak ada artikel pending"
                    : `${project.pending} artikel pending · Terlama: ${project.terlama}`}
                </p>
              </div>

              {/* Right */}
              <div className="flex flex-col items-end gap-0.5 shrink-0">
                <span
                  className={`text-xl font-semibold leading-none ${
                    project.isEmpty ? "text-[#a4a7ae]" : "text-[#f97587]"
                  }`}
                >
                  {project.pending}
                </span>
                <span className="text-xs text-[#717680]">Pending</span>
              </div>
            </button>
          ))}

          {filtered.length === 0 && (
            <div className="text-center py-12 text-sm text-[#717680]">
              Tidak ada project ditemukan
            </div>
          )}
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between pt-2">
          <button
            disabled
            className="bg-white border border-[#e9eaeb] rounded-lg px-4 py-2 text-sm font-semibold text-[#d5d7da] shadow-[0px_1px_2px_0px_rgba(10,13,18,0.05)] cursor-not-allowed"
          >
            Previous
          </button>
          <p className="text-sm font-medium text-[#414651]">Page 1 of 1</p>
          <button
            disabled
            className="bg-white border border-[#e9eaeb] rounded-lg px-4 py-2 text-sm font-semibold text-[#d5d7da] shadow-[0px_1px_2px_0px_rgba(10,13,18,0.05)] cursor-not-allowed"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
