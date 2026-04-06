"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { storage } from "@/lib/storage";
import ScrapingPanel from "@/components/ScrapingPanel";
import TagInput from "@/components/TagInput";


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


function RoleBadge({ role }) {
  const isAdmin = role.toLowerCase().includes("admin");
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${isAdmin ? "bg-[#eff8ff] text-[#175cd3]" : "bg-[#f2f4f7] text-[#344054]"}`}>
      {role}
    </span>
  );
}

/* ── Edit Project Modal ───────────────────────────────── */
const inputClass =
  "w-full border border-[#d5d7da] rounded-lg px-3.5 py-2.5 text-sm text-[#181d27] placeholder:text-[#717680] outline-none focus:border-[#f97587] transition-colors bg-white shadow-[0px_1px_2px_0px_rgba(10,13,18,0.05)]";

function EditProyekModal({ project, projectId, onClose, onSave }) {
  const existingKeywords = storage.getKeywords(projectId).map((k) => k.keyword);
  const [form, setForm] = useState({
    nama: project.nama || "",
    deskripsi: project.deskripsi || "",
    bahasa: project.bahasa || "id",
    tanggalMulai: project.tanggalMulai || project.dibuat || new Date().toISOString().split("T")[0],
  });
  const [keywords, setKeywords] = useState(existingKeywords);

  function handleNamaChange(e) {
    setForm((f) => ({ ...f, nama: e.target.value }));
  }

  function handleSubmit() {
    if (!form.nama.trim()) return;
    onSave(form, keywords);
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-6" onClick={onClose}>
      <div className="bg-white rounded-xl w-full max-w-lg shadow-2xl flex flex-col overflow-hidden" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#e9eaeb]">
          <p className="text-base font-semibold text-[#181d27]">Edit project</p>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-[#f3f4f6] text-[#717680] transition-colors">
            <svg viewBox="0 0 20 20" fill="none" className="w-5 h-5">
              <path d="M15 5L5 15M5 5l10 10" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto max-h-[75vh] flex flex-col gap-5 p-6">
          {/* Nama */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-[#181d27]">Nama project <span className="text-[#f97587]">*</span></label>
            <input className={inputClass} value={form.nama} onChange={handleNamaChange} placeholder="Nama project" />
          </div>

          {/* Deskripsi */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-[#181d27]">Deskripsi</label>
            <textarea
              className={`${inputClass} resize-none h-20`}
              value={form.deskripsi}
              onChange={(e) => setForm((f) => ({ ...f, deskripsi: e.target.value }))}
              placeholder="Deskripsi singkat project..."
            />
          </div>

          {/* Bahasa + Tanggal mulai */}
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-[#181d27]">Bahasa konten</label>
              <div className="relative">
                <select
                  className={`${inputClass} appearance-none pr-10`}
                  value={form.bahasa}
                  onChange={(e) => setForm((f) => ({ ...f, bahasa: e.target.value }))}
                >
                  <option value="id">Bahasa Indonesia</option>
                  <option value="en">English</option>
                </select>
                <span className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-[#717680]">
                  <svg viewBox="0 0 20 20" fill="none" className="w-4 h-4">
                    <path d="M5 7.5l5 5 5-5" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-[#181d27]">Tanggal mulai monitoring</label>
              <input
                type="date"
                className={inputClass}
                value={form.tanggalMulai}
                onChange={(e) => setForm((f) => ({ ...f, tanggalMulai: e.target.value }))}
              />
            </div>
          </div>

          {/* Keywords */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-[#181d27]">Keywords</label>
            <TagInput tags={keywords} onChange={setKeywords} placeholder="Ketik keyword lalu Enter..." />
            <p className="text-xs text-[#717680]">
              Tekan <kbd className="bg-[#f3f4f6] px-1.5 py-0.5 rounded text-[11px] font-mono">Enter</kbd> atau <kbd className="bg-[#f3f4f6] px-1.5 py-0.5 rounded text-[11px] font-mono">,</kbd> untuk tambah keyword.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-[#e9eaeb]">
          <button onClick={onClose} className="px-4 py-2 rounded-lg border border-[#e9eaeb] text-sm font-semibold text-[#535862] hover:bg-[#f9fafb] transition-colors">
            Batal
          </button>
          <button onClick={handleSubmit} disabled={!form.nama.trim()} className="px-4 py-2 rounded-lg bg-[#f97587] hover:bg-[#e55a6e] disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-semibold transition-colors">
            Simpan
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Main page ────────────────────────────────────────── */
export default function ProyekDetailPage() {
  const params = useParams();
  const [project, setProject] = useState(null);
  const [activeTab, setActiveTab] = useState("keyword");
  const [logFilter, setLogFilter] = useState("24h");
  const [reviewCount, setReviewCount] = useState(0);
  const [showEditWizard, setShowEditWizard] = useState(false);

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

  function handleEditSave(form, keywords) {
    const updated = storage.getProyek().map((p) =>
      String(p.id) === String(params.id)
        ? { ...p, nama: form.nama, deskripsi: form.deskripsi, bahasa: form.bahasa, tanggalMulai: form.tanggalMulai }
        : p
    );
    storage.setProyek(updated);
    setProject((prev) => ({ ...prev, nama: form.nama, deskripsi: form.deskripsi, bahasa: form.bahasa, tanggalMulai: form.tanggalMulai }));

    if (keywords?.length > 0) {
      const existing = storage.getKeywords(params.id);
      const existingWords = existing.map((k) => k.keyword.toLowerCase());
      const newKws = keywords
        .filter((kw) => !existingWords.includes(kw.toLowerCase()))
        .map((kw, i) => ({ id: Date.now() + i, keyword: kw, artikel30: 0, status: "aktif" }));
      if (newKws.length > 0) storage.setKeywords(params.id, [...existing, ...newKws]);
    }

    setShowEditWizard(false);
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
      <div className="bg-[#F8F8F8] px-8 py-4 ">
        <div className="max-w-5xl mx-auto">
          <ScrapingPanel onResults={handleScrapingResults} />
        </div>
      </div>

      {/* Header */}
      <div className=" px-8 py- border-[#e9eaeb]">
        <div className="max-w-5xl shad mx-auto px-8 py-5 rounded-lg border border-[#e9eaeb] bg-white flex flex-col gap-5">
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
              <button onClick={() => setShowEditWizard(true)} className="px-4 py-2 rounded-lg border border-[#d5d7da] bg-white text-sm font-semibold text-[#414651] hover:bg-[#f9fafb] transition-colors shadow-[0px_1px_2px_0px_rgba(10,13,18,0.05)]">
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
      </div>

      {/* Tab content */}
      <div className="flex-1 bg-[#f8f8f8] overflow-y-auto">
        <div className="max-w-5xl mx-auto px-8 py-6">
          {activeTab === "keyword" && <KeywordTab projectId={params.id} />}
          {activeTab === "user" && <UserTab />}
          {activeTab === "crawler-log" && <CrawlerLogTab filter={logFilter} setFilter={setLogFilter} />}
        </div>
      </div>

      {showEditWizard && (
        <EditProyekModal
          project={project}
          projectId={params.id}
          onClose={() => setShowEditWizard(false)}
          onSave={handleEditSave}
        />
      )}
    </div>
  );
}

/* ── Tab: Keyword ─────────────────────────────────────── */
function KeywordModal({ title, kwValue, statusValue, onKwChange, onStatusChange, onConfirm, onCancel, confirmLabel }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onCancel}>
      <div className="bg-white rounded-xl shadow-xl w-full max-w-sm mx-4 p-6 flex flex-col gap-4" onClick={(e) => e.stopPropagation()}>
        <p className="text-base font-semibold text-[#181d27]">{title}</p>
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-[#181d27]">Keyword</label>
          <input
            autoFocus
            className="w-full border border-[#d5d7da] rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-[#f97587] transition-colors"
            placeholder='Contoh: "BEI" atau bursa efek'
            value={kwValue}
            onChange={(e) => onKwChange(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && onConfirm()}
          />
        </div>
        {onStatusChange && (
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-[#181d27]">Status</label>
            <div className="relative">
              <select
                value={statusValue}
                onChange={(e) => onStatusChange(e.target.value)}
                className="w-full border border-[#d5d7da] rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-[#f97587] transition-colors appearance-none bg-white"
              >
                <option value="aktif">Aktif</option>
                <option value="paused">Tidak Aktif</option>
              </select>
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-[#717680]">
                <svg viewBox="0 0 20 20" fill="none" className="w-4 h-4">
                  <path d="M5 7.5l5 5 5-5" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            </div>
          </div>
        )}
        <div className="flex gap-3 pt-1">
          <button onClick={onCancel} className="flex-1 py-2 rounded-lg border border-[#e9eaeb] text-sm font-semibold text-[#535862] hover:bg-[#f9fafb] transition-colors">
            Batal
          </button>
          <button onClick={onConfirm} disabled={!kwValue.trim()} className="flex-1 py-2 rounded-lg bg-[#f97587] hover:bg-[#e55a6e] disabled:opacity-40 text-white text-sm font-semibold transition-colors">
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

function KeywordTab({ projectId }) {
  const [keywords, setKeywords] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [newKw, setNewKw] = useState("");
  const [editTarget, setEditTarget] = useState(null); // { id, keyword, status }

  useEffect(() => {
    setKeywords(storage.getKeywords(projectId));
  }, [projectId]);

  function save(updated) {
    storage.setKeywords(projectId, updated);
    setKeywords(updated);
  }

  function handleAdd() {
    const trimmed = newKw.trim();
    if (!trimmed) return;
    save([...keywords, { id: Date.now(), keyword: trimmed, artikel30: 0, status: "aktif" }]);
    setNewKw("");
    setShowAdd(false);
  }

  function handleEdit() {
    if (!editTarget?.keyword.trim()) return;
    save(keywords.map((k) => k.id === editTarget.id ? { ...k, keyword: editTarget.keyword, status: editTarget.status } : k));
    setEditTarget(null);
  }

  function handleDelete(id) {
    save(keywords.filter((k) => k.id !== id));
  }

  const aktifCount = keywords.filter((k) => k.status === "aktif").length;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-[#181d27]">{aktifCount} keyword aktif</p>
        <button
          onClick={() => setShowAdd(true)}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#d5d7da] bg-white text-sm font-semibold text-[#414651] hover:bg-[#f9fafb] transition-colors "
        >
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
              {["Keyword", "Artikel (30 hr)", "Status", ""].map((h, i) => (
                <th key={i} className="px-6 py-3 text-left text-xs font-medium text-[#535862]">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {keywords.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-10 text-center text-sm text-[#717680]">
                  Belum ada keyword. Tambahkan keyword untuk mulai monitoring.
                </td>
              </tr>
            ) : (
              keywords.map((kw, i) => (
                <tr key={kw.id} className={`border-b border-[#e9eaeb] last:border-0 ${i % 2 === 0 ? "bg-[#fafafa]" : "bg-white"}`}>
                  <td className="px-6 py-3.5 text-sm font-semibold text-[#181d27]">{kw.keyword}</td>
                  <td className="px-6 py-3.5 text-sm text-[#535862]">{kw.artikel30.toLocaleString("id-ID")}</td>
                  <td className="px-6 py-3.5"><StatusBadge status={kw.status} /></td>
                  <td className="px-6 py-3.5">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => setEditTarget({ id: kw.id, keyword: kw.keyword, status: kw.status })}
                        className="p-1.5 rounded hover:bg-[#f3f4f6] text-[#a4a7ae] hover:text-[#414651] transition-colors"
                      >
                        <svg viewBox="0 0 16 16" fill="none" className="w-4 h-4">
                          <path d="M11.333 2A1.886 1.886 0 0114 4.667L5.333 13.333 1.333 14.333l1-4L11.333 2z" stroke="currentColor" strokeWidth={1.2} strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleDelete(kw.id)}
                        className="p-1.5 rounded hover:bg-[#fef3f2] text-[#a4a7ae] hover:text-[#b42318] transition-colors"
                      >
                        <svg viewBox="0 0 16 16" fill="none" className="w-4 h-4">
                          <path d="M2 4h12M5.333 4V2.667a1.333 1.333 0 011.334-1.334h2.666a1.333 1.333 0 011.334 1.334V4m2 0v9.333a1.333 1.333 0 01-1.334 1.334H4.667a1.333 1.333 0 01-1.334-1.334V4h9.334z" stroke="currentColor" strokeWidth={1.2} strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showAdd && (
        <KeywordModal
          title="Tambah Keyword"
          kwValue={newKw}
          onKwChange={setNewKw}
          onConfirm={handleAdd}
          onCancel={() => { setShowAdd(false); setNewKw(""); }}
          confirmLabel="Tambah"
        />
      )}

      {editTarget && (
        <KeywordModal
          title="Edit Keyword"
          kwValue={editTarget.keyword}
          statusValue={editTarget.status}
          onKwChange={(v) => setEditTarget({ ...editTarget, keyword: v })}
          onStatusChange={(v) => setEditTarget({ ...editTarget, status: v })}
          onConfirm={handleEdit}
          onCancel={() => setEditTarget(null)}
          confirmLabel="Simpan"
        />
      )}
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
