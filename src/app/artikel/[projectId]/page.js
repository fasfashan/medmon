"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { storage } from "@/lib/storage";

const TABS = [
  { key: "Internal", label: "Internal" },
  { key: "Industri", label: "Industri" },
  { key: "Kompetitor", label: "Kompetitor" },
  { key: "SOV", label: "SOV" },
];

const selectClass =
  "bg-white border border-[#d5d7da] rounded-lg px-3.5 py-2.5 text-sm text-[#181d27] outline-none focus:border-[#f97587] transition-colors shadow-[0px_1px_2px_0px_rgba(10,13,18,0.05)] appearance-none";

function ToneBadge({ tone }) {
  const map = {
    Positive: { label: "Positive", cls: "text-[#027a48]" },
    Negative: { label: "Negative", cls: "text-[#b42318]" },
    Neutral: { label: "Neutral", cls: "text-[#535862]" },
  };
  const s = map[tone] || map.Neutral;
  return <span className={`text-sm font-medium ${s.cls}`}>{s.label}</span>;
}

export default function ArtikelDetailPage() {
  const params = useParams();
  const [project, setProject] = useState(null);
  const [articles, setArticles] = useState([]);
  const [activeTab, setActiveTab] = useState("Internal");
  const [search, setSearch] = useState("");
  const [filterSentimen, setFilterSentimen] = useState("all");
  const [filterSumber, setFilterSumber] = useState("all");
  const [filterMedia, setFilterMedia] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const PAGE_SIZE = 5;

  useEffect(() => {
    const projects = storage.getProyek();
    const found = projects.find((p) => String(p.id) === String(params.projectId));
    setProject(found || null);

    const approved = storage.getApprovedArticles(params.projectId);
    setArticles(approved);
  }, [params.projectId]);

  const tabArticles = articles.filter((a) => a.kategori === activeTab);

  const filtered = tabArticles.filter((a) => {
    if (filterSentimen !== "all" && a.sentimen !== filterSentimen) return false;
    if (search && !a.judul.toLowerCase().includes(search.toLowerCase())) return false;
    if (dateFrom && a.tanggal < dateFrom) return false;
    if (dateTo && a.tanggal > dateTo) return false;
    return true;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  function handleDelete(id) {
    const updated = articles.filter((a) => a.id !== id);
    setArticles(updated);
    if (typeof window !== "undefined") {
      localStorage.setItem(`mm_approved_${params.projectId}`, JSON.stringify(updated));
    }
  }

  // Compute tab counts
  const tabCounts = {};
  TABS.forEach((t) => {
    tabCounts[t.key] = articles.filter((a) => a.kategori === t.key).length;
  });

  if (!project) {
    return (
      <div className="flex items-center justify-center min-h-full">
        <p className="text-sm text-[#717680]">Proyek tidak ditemukan.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-full">
      {/* Header */}
      <div className="bg-white border-b border-[#e9eaeb]">
        <div className="px-8 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/artikel" className="text-[#717680] hover:text-[#181d27] transition-colors">
              <svg viewBox="0 0 20 20" fill="none" className="w-5 h-5">
                <path d="M12.5 15l-5-5 5-5" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
            <h1 className="text-base font-semibold text-[#181d27]">{project.nama}</h1>
          </div>
          <div className="flex items-center gap-3">
            <p className="text-sm text-[#535862]">{articles.length.toLocaleString("id-ID")} artikel</p>
            <button className="flex items-center gap-2 bg-[#f97587] hover:bg-[#e55a6e] transition-colors text-white text-sm font-semibold px-4 py-2 rounded-lg shadow-[0px_1px_2px_0px_rgba(10,13,18,0.05)]">
              <svg viewBox="0 0 16 16" fill="none" className="w-4 h-4">
                <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
              </svg>
              Tambah Artikel
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="px-8 flex gap-0 border-t border-[#e9eaeb]">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => { setActiveTab(tab.key); setCurrentPage(1); }}
              className={`px-4 py-2.5 text-sm font-medium transition-colors border-b-2 -mb-px flex items-center gap-2 ${
                activeTab === tab.key
                  ? "border-[#f97587] text-[#f97587]"
                  : "border-transparent text-[#535862] hover:text-[#181d27]"
              }`}
            >
              {tab.label}
              <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${
                activeTab === tab.key ? "bg-[#fff0f2] text-[#f97587]" : "bg-[#f2f4f7] text-[#535862]"
              }`}>
                {tabCounts[tab.key] || 0}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border-b border-[#e9eaeb] px-8 py-4 flex flex-col gap-4">
        <div className="relative">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#717680]">
            <svg viewBox="0 0 20 20" fill="none" className="w-4 h-4">
              <path d="M17.5 17.5l-3.5-3.5m0 0A6.5 6.5 0 1 0 5 5a6.5 6.5 0 0 0 9 9Z" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <input
            type="text"
            placeholder="Cari artikel"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
            className="w-full bg-white border border-[#d5d7da] rounded-lg pl-10 pr-4 py-2.5 text-sm text-[#181d27] placeholder:text-[#717680] shadow-[0px_1px_2px_0px_rgba(10,13,18,0.05)] outline-none focus:border-[#f97587] transition-colors"
          />
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative">
            <select value={filterSentimen} onChange={(e) => { setFilterSentimen(e.target.value); setCurrentPage(1); }} className={selectClass}>
              <option value="all">Semua Sentimen</option>
              <option value="Positive">Positive</option>
              <option value="Negative">Negative</option>
              <option value="Neutral">Neutral</option>
            </select>
          </div>
          <div className="relative">
            <select value={filterSumber} onChange={(e) => { setFilterSumber(e.target.value); setCurrentPage(1); }} className={selectClass}>
              <option value="all">Semua Sumber</option>
              <option value="Crawler">Crawler</option>
              <option value="Sheet">Sheet</option>
            </select>
          </div>
          <div className="relative">
            <select value={filterMedia} onChange={(e) => { setFilterMedia(e.target.value); setCurrentPage(1); }} className={selectClass}>
              <option value="all">Jenis Media</option>
              <option value="online">Online</option>
              <option value="cetak">Cetak</option>
            </select>
          </div>

          <div className="ml-auto flex items-center gap-2 text-sm text-[#535862]">
            <span>Dari Tanggal</span>
            <input type="date" value={dateFrom} onChange={(e) => { setDateFrom(e.target.value); setCurrentPage(1); }} className={selectClass + " w-40"} />
            <span>Sampai tanggal</span>
            <input type="date" value={dateTo} onChange={(e) => { setDateTo(e.target.value); setCurrentPage(1); }} className={selectClass + " w-40"} />
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-y-auto bg-[#f8f8f8]">
        <div className="px-8 py-6">
          <div className="bg-white border border-[#e9eaeb] rounded-xl overflow-hidden shadow-[0px_1px_3px_0px_rgba(10,13,18,0.08)]">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#e9eaeb]">
                  {["Tanggal", "Judul", "Media", "Tone", "Sumber", "Action"].map((h) => (
                    <th key={h} className="px-6 py-3 text-left text-xs font-medium text-[#535862]">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {paginated.map((a, i) => (
                  <tr key={a.id || i} className={`border-b border-[#e9eaeb] last:border-0 ${i % 2 === 0 ? "bg-[#fafafa]" : "bg-white"}`}>
                    <td className="px-6 py-3.5 text-sm text-[#535862] whitespace-nowrap">
                      {a.tanggal ? formatDate(a.tanggal) : "—"}
                    </td>
                    <td className="px-6 py-3.5">
                      <p className="text-sm font-medium text-[#181d27] line-clamp-2 max-w-xs">{a.judul}</p>
                    </td>
                    <td className="px-6 py-3.5">
                      <div>
                        <p className="text-sm font-medium text-[#181d27]">{a.sumber || "—"}</p>
                        <p className="text-xs text-[#717680]">online</p>
                      </div>
                    </td>
                    <td className="px-6 py-3.5">
                      <ToneBadge tone={a.sentimen} />
                    </td>
                    <td className="px-6 py-3.5 text-sm text-[#535862]">Crawler</td>
                    <td className="px-6 py-3.5">
                      <div className="flex items-center gap-1">
                        {a.url && (
                          <a href={a.url} target="_blank" rel="noopener noreferrer" className="p-1.5 rounded hover:bg-[#f3f4f6] text-[#717680] hover:text-[#181d27] transition-colors" title="Buka artikel">
                            <svg viewBox="0 0 16 16" fill="none" className="w-4 h-4">
                              <path d="M6 3H3a1 1 0 00-1 1v9a1 1 0 001 1h9a1 1 0 001-1v-3M9 2h5m0 0v5m0-5L7 10" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          </a>
                        )}
                        <button onClick={() => handleDelete(a.id)} className="p-1.5 rounded hover:bg-[#fef3f2] text-[#717680] hover:text-[#b42318] transition-colors" title="Hapus">
                          <svg viewBox="0 0 16 16" fill="none" className="w-4 h-4">
                            <path d="M2 4h12M5.333 4V2.667a1.333 1.333 0 011.334-1.334h2.666a1.333 1.333 0 011.334 1.334V4m2 0v9.333a1.333 1.333 0 01-1.334 1.334H4.667a1.333 1.333 0 01-1.334-1.334V4h9.334z" stroke="currentColor" strokeWidth={1.2} strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </button>
                        <button className="p-1.5 rounded hover:bg-[#f3f4f6] text-[#717680] hover:text-[#181d27] transition-colors" title="Edit">
                          <svg viewBox="0 0 16 16" fill="none" className="w-4 h-4">
                            <path d="M11.333 2A1.886 1.886 0 0114 4.667L5.333 13.333 1.333 14.333l1-4L11.333 2z" stroke="currentColor" strokeWidth={1.2} strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <div className="py-12 text-center text-sm text-[#717680]">
                {articles.length === 0
                  ? "Belum ada artikel. Approve artikel dari review queue untuk menambahkan."
                  : "Tidak ada artikel yang cocok dengan filter."}
              </div>
            )}

            {/* Pagination */}
            <div className="border-t border-[#e9eaeb] flex items-center justify-between px-6 pt-3 pb-4">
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
      </div>
    </div>
  );
}

function formatDate(dateStr) {
  try {
    // Handle relative time strings
    if (dateStr.match(/lalu$/i)) return dateStr;
    const d = new Date(dateStr);
    if (isNaN(d)) return dateStr;
    const months = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
    return `${String(d.getDate()).padStart(2, "0")} ${months[d.getMonth()]} ${d.getFullYear()}`;
  } catch {
    return dateStr;
  }
}
