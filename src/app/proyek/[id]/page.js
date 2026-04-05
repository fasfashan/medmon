"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { storage } from "@/lib/storage";
import ScrapingPanel from "@/components/ScrapingPanel";

/* ── Mock detail data ─────────────────────────────────── */
const MOCK_KEYWORDS = [
  { id: 1, keyword: '"Sucor AM"', tipe: "Exact", artikel30: 284, status: "aktif" },
  { id: 2, keyword: '"Sucor Asset Management"', tipe: "Exact", artikel30: 198, status: "aktif" },
  { id: 3, keyword: "reksa dana syariah", tipe: "Broad", artikel30: 421, status: "paused" },
  { id: 4, keyword: '"NAB Sucor"', tipe: "Exact", artikel30: 87, status: "aktif" },
  { id: 5, keyword: "investasi reksa dana", tipe: "Broad", artikel30: 312, status: "aktif" },
];

const MOCK_USERS = [
  { id: 1, nama: "Trisno Juliantoro", initials: "TR", username: "trisno.j", role: "Admin klien", color: "#f97587" },
  { id: 2, nama: "Anisa Nurul", initials: "AN", username: "anisa.n", role: "Viewer", color: "#10b981" },
  { id: 3, nama: "Budi Prasetyo", initials: "BP", username: "budi.p", role: "Viewer", color: "#6366f1" },
];

const MOCK_LOGS = [
  { id: 1, waktu: "02 Apr 2026 · 14:00 WIB", status: "success", label: "Crawl berhasil", detail: "3 artikel baru ditemukan · 3 masuk review queue · 0 duplikat" },
  { id: 2, waktu: "02 Apr 2026 · 13:00 WIB", status: "success", label: "Crawl berhasil", detail: "5 artikel baru ditemukan · 5 masuk review queue · 2 duplikat dibuang" },
  { id: 3, waktu: "02 Apr 2026 · 12:00 WIB", status: "error", label: "Crawl gagal — Timeout", detail: "Koneksi ke portal Kontan timeout setelah 30 detik" },
  { id: 4, waktu: "02 Apr 2026 · 11:00 WIB", status: "success", label: "Crawl berhasil", detail: "2 artikel baru ditemukan · 2 masuk review queue · 0 duplikat" },
  { id: 5, waktu: "02 Apr 2026 · 10:00 WIB", status: "success", label: "Crawl berhasil", detail: "7 artikel baru ditemukan · 7 masuk review queue · 1 duplikat dibuang" },
  { id: 6, waktu: "02 Apr 2026 · 09:00 WIB", status: "success", label: "Crawl berhasil", detail: "4 artikel baru ditemukan · 4 masuk review queue · 0 duplikat" },
];

/* ── Style helpers ────────────────────────────────────── */
const selectClass =
  "bg-white border border-[#d5d7da] rounded-lg px-3.5 py-2.5 text-sm text-[#181d27] outline-none focus:border-[#f97587] transition-colors shadow-[0px_1px_2px_0px_rgba(10,13,18,0.05)] appearance-none";

function StatusBadge({ status }) {
  const map = {
    aktif: { label: "Aktif", bg: "bg-[#ecfdf3]", text: "text-[#027a48]" },
    paused: { label: "Paused", bg: "bg-[#fffaeb]", text: "text-[#b54708]" },
    live: { label: "Live", bg: "bg-[#ecfdf3]", text: "text-[#027a48]" },
    nonaktif: { label: "Pause", bg: "bg-[#fffaeb]", text: "text-[#b54708]" },
  };
  const s = map[status] || map.aktif;
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${s.bg} ${s.text}`}>
      {s.label}
    </span>
  );
}

function TypeBadge({ tipe }) {
  const isExact = tipe === "Exact";
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${isExact ? "bg-[#eff8ff] text-[#175cd3]" : "bg-[#f4f3ff] text-[#5925dc]"}`}>
      {tipe}
    </span>
  );
}

function RoleBadge({ role }) {
  const isAdmin = role.toLowerCase().includes("admin");
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${isAdmin ? "bg-[#eff8ff] text-[#175cd3]" : "bg-[#f2f4f7] text-[#344054]"}`}>
      {role}
    </span>
  );
}

/* ── Main page ────────────────────────────────────────── */
export default function ProyekDetailPage() {
  const params = useParams();
  const [project, setProject] = useState(null);
  const [activeTab, setActiveTab] = useState("keyword");
  const [logFilter, setLogFilter] = useState("24h");
  const [reviewCount, setReviewCount] = useState(0);

  useEffect(() => {
    const all = storage.getProyek();
    const found = all.find((p) => String(p.id) === String(params.id));
    setProject(found || null);
    // Load existing scrape results count
    const existing = storage.getScrapeResults(params.id);
    setReviewCount(existing.length);
  }, [params.id]);

  function handleScrapingResults(scraped) {
    if (!scraped) {
      storage.setScrapeResults(params.id, []);
      setReviewCount(0);
      return;
    }
    const mapped = scraped.map((a, i) => ({
      id: i + 1,
      judul: a.judul,
      sumber: a.media,
      tanggal: a.tanggal,
      url: a.url,
      keyword: a.keyword,
      status: "pending",
    }));
    mapped.sort((a, b) => {
      const parseDate = (t) => {
        const relMatch = t.match(/^(\d+)\s+(menit|jam|hari|minggu|bulan|detik)/i);
        if (relMatch) {
          const n = parseInt(relMatch[1]);
          const unit = relMatch[2].toLowerCase();
          const now = Date.now();
          const ms = { detik: 1000, menit: 60000, jam: 3600000, hari: 86400000, minggu: 604800000, bulan: 2592000000 };
          return new Date(now - n * (ms[unit] || 0));
        }
        return new Date(t);
      };
      return parseDate(b.tanggal) - parseDate(a.tanggal);
    });
    mapped.forEach((a, i) => { a.id = i + 1; });
    storage.setScrapeResults(params.id, mapped);
    setReviewCount(mapped.length);
  }

  if (!project) {
    return (
      <div className="flex items-center justify-center min-h-full">
        <p className="text-sm text-[#717680]">Proyek tidak ditemukan.</p>
      </div>
    );
  }

  const isLive = project.status === "aktif";
  const tabs = [
    { key: "keyword", label: "Keyword" },
    { key: "user", label: "User" },
    { key: "crawler-log", label: "Crawler log" },
  ];

  return (
    <div className="flex flex-col min-h-full">
      {/* Scraping panel — above header */}
      <div className="bg-[#F8F8F8] px-8 py-4 border-b border-[#e9eaeb]">
        <ScrapingPanel onResults={handleScrapingResults} />
      </div>

      {/* Header */}
      <div className="bg-white border-b border-[#e9eaeb] px-8 py-5 flex flex-col gap-5">
        {/* Breadcrumb + actions */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm">
            <Link href="/proyek" className="text-[#f97587] hover:underline font-medium">Proyek</Link>
            <span className="text-[#a4a7ae]">/</span>
            <span className="font-semibold text-[#181d27]">{project.nama}</span>
            <StatusBadge status={isLive ? "live" : "nonaktif"} />
          </div>
          <div className="flex items-center gap-2">
            <button className="px-4 py-2 rounded-lg border border-[#d5d7da] bg-white text-sm font-semibold text-[#414651] hover:bg-[#f9fafb] transition-colors shadow-[0px_1px_2px_0px_rgba(10,13,18,0.05)] flex items-center gap-2">
              <svg viewBox="0 0 16 16" fill="none" className="w-4 h-4">
                <rect x="2" y="3" width="4" height="10" rx="1" stroke="currentColor" strokeWidth={1.5} />
                <rect x="10" y="3" width="4" height="10" rx="1" stroke="currentColor" strokeWidth={1.5} />
              </svg>
              Pause crawler
            </button>
            <button className="px-4 py-2 rounded-lg border border-[#d5d7da] bg-white text-sm font-semibold text-[#414651] hover:bg-[#f9fafb] transition-colors shadow-[0px_1px_2px_0px_rgba(10,13,18,0.05)]">
              Edit project
            </button>
            <button className="px-4 py-2 rounded-lg border border-[#fecdca] bg-white text-sm font-semibold text-[#b42318] hover:bg-[#fef3f2] transition-colors shadow-[0px_1px_2px_0px_rgba(10,13,18,0.05)]">
              Hapus
            </button>
          </div>
        </div>

        {/* Stats cards */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Total artikel", value: project.jumlahArtikel?.toLocaleString("id-ID") || "0" },
            { label: "Artikel hari ini", value: "12" },
            { label: "Review queue", value: String(reviewCount), highlight: reviewCount > 0, href: `/review-queue/${params.id}` },
          ].map((stat) => {
            const inner = (
              <>
                <p className="text-xs text-[#535862] mb-1">{stat.label}</p>
                <p className={`text-2xl font-bold ${stat.highlight ? "text-[#b42318]" : "text-[#181d27]"}`}>
                  {stat.value}
                </p>
              </>
            );
            return stat.href ? (
              <Link
                key={stat.label}
                href={stat.href}
                className={`rounded-xl px-5 py-4 transition-colors ${stat.highlight ? "border-2 border-[#b42318]/30 bg-[#fef3f2] hover:bg-[#fee4e2]" : "bg-[#f9fafb] border border-[#e9eaeb] hover:bg-[#f0f1f3]"}`}
              >
                {inner}
              </Link>
            ) : (
              <div
                key={stat.label}
                className={`rounded-xl px-5 py-4 ${stat.highlight ? "border-2 border-[#b42318]/30 bg-[#fef3f2]" : "bg-[#f9fafb] border border-[#e9eaeb]"}`}
              >
                {inner}
              </div>
            );
          })}
        </div>

        {/* Tabs */}
        <div className="flex gap-0 border-b border-[#e9eaeb] -mb-5 -mx-8 px-8">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-2.5 text-sm font-medium transition-colors border-b-2 -mb-px ${
                activeTab === tab.key
                  ? "border-[#f97587] text-[#f97587]"
                  : "border-transparent text-[#535862] hover:text-[#181d27]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab content */}
      <div className="flex-1 bg-[#f8f8f8] overflow-y-auto">
        <div className="max-w-5xl mx-auto px-8 py-6">
          {activeTab === "keyword" && <KeywordTab />}
          {activeTab === "user" && <UserTab />}
          {activeTab === "crawler-log" && <CrawlerLogTab filter={logFilter} setFilter={setLogFilter} />}
        </div>
      </div>
    </div>
  );
}

/* ── Tab: Keyword ─────────────────────────────────────── */
function KeywordTab() {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-[#181d27]">{MOCK_KEYWORDS.length} keyword aktif</p>
        <button className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#d5d7da] bg-white text-sm font-semibold text-[#414651] hover:bg-[#f9fafb] transition-colors shadow-[0px_1px_2px_0px_rgba(10,13,18,0.05)]">
          <svg viewBox="0 0 16 16" fill="none" className="w-4 h-4">
            <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
          </svg>
          Tambah keyword
        </button>
      </div>

      <div className="bg-white border border-[#e9eaeb] rounded-xl overflow-hidden shadow-[0px_1px_3px_0px_rgba(10,13,18,0.08)]">
        <table className="w-full">
          <thead>
            <tr className="border-b border-[#e9eaeb]">
              {["Keyword", "Tipe", "Artikel (30 hr)", "Status"].map((h) => (
                <th key={h} className="px-6 py-3 text-left text-xs font-medium text-[#535862]">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {MOCK_KEYWORDS.map((kw, i) => (
              <tr key={kw.id} className={`border-b border-[#e9eaeb] last:border-0 ${i % 2 === 0 ? "bg-[#fafafa]" : "bg-white"}`}>
                <td className="px-6 py-3.5 text-sm font-semibold text-[#181d27]">{kw.keyword}</td>
                <td className="px-6 py-3.5"><TypeBadge tipe={kw.tipe} /></td>
                <td className="px-6 py-3.5 text-sm text-[#535862]">{kw.artikel30.toLocaleString("id-ID")}</td>
                <td className="px-6 py-3.5"><StatusBadge status={kw.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ── Tab: User ────────────────────────────────────────── */
function UserTab() {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-[#181d27]">{MOCK_USERS.length} user di-assign ke project ini</p>
        <button className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#d5d7da] bg-white text-sm font-semibold text-[#414651] hover:bg-[#f9fafb] transition-colors shadow-[0px_1px_2px_0px_rgba(10,13,18,0.05)]">
          <svg viewBox="0 0 16 16" fill="none" className="w-4 h-4">
            <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
          </svg>
          Assign user
        </button>
      </div>

      <div className="bg-white border border-[#e9eaeb] rounded-xl overflow-hidden shadow-[0px_1px_3px_0px_rgba(10,13,18,0.08)]">
        <table className="w-full">
          <thead>
            <tr className="border-b border-[#e9eaeb]">
              {["Nama", "Username", "Role"].map((h) => (
                <th key={h} className="px-6 py-3 text-left text-xs font-medium text-[#535862]">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {MOCK_USERS.map((u, i) => (
              <tr key={u.id} className={`border-b border-[#e9eaeb] last:border-0 ${i % 2 === 0 ? "bg-[#fafafa]" : "bg-white"}`}>
                <td className="px-6 py-3.5">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-semibold shrink-0"
                      style={{ backgroundColor: u.color }}
                    >
                      {u.initials}
                    </div>
                    <span className="text-sm font-semibold text-[#181d27]">{u.nama}</span>
                  </div>
                </td>
                <td className="px-6 py-3.5 text-sm text-[#535862]">{u.username}</td>
                <td className="px-6 py-3.5"><RoleBadge role={u.role} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ── Tab: Crawler log ─────────────────────────────────── */
function CrawlerLogTab({ filter, setFilter }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-[#181d27]">
          Log aktivitas crawler — {filter === "24h" ? "24 jam terakhir" : filter === "7d" ? "7 hari terakhir" : "30 hari terakhir"}
        </p>
        <div className="relative">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className={selectClass}
          >
            <option value="24h">24 jam terakhir</option>
            <option value="7d">7 hari terakhir</option>
            <option value="30d">30 hari terakhir</option>
          </select>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        {MOCK_LOGS.map((log) => (
          <div key={log.id} className="bg-white border border-[#e9eaeb] rounded-xl px-5 py-4 shadow-[0px_1px_2px_0px_rgba(10,13,18,0.05)]">
            <p className="text-xs text-[#717680] mb-1">{log.waktu}</p>
            <p className={`text-sm font-medium ${log.status === "error" ? "text-[#b42318]" : "text-[#027a48]"}`}>
              {log.status === "success" ? "✓ " : "✗ "}{log.label}
            </p>
            <p className="text-sm text-[#535862] mt-0.5">{log.detail}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
