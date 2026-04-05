"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { storage } from "@/lib/storage";

const INITIAL_FORM = {
  sentimen: "Positive",
  kategori: "Internal",
  mainframe: "Internal",
  topik: "Internal",
  spokesperson: "Iman Rachman",
};

const selectClass =
  "w-full border border-[#d5d7da] rounded-lg px-3.5 py-2.5 text-sm text-[#181d27] outline-none focus:border-[#f97587] transition-colors bg-white shadow-[0px_1px_2px_0px_rgba(10,13,18,0.05)] appearance-none";
const inputClass =
  "w-full border border-[#d5d7da] rounded-lg px-3.5 py-2.5 text-sm text-[#181d27] placeholder:text-[#717680] outline-none focus:border-[#f97587] transition-colors bg-white shadow-[0px_1px_2px_0px_rgba(10,13,18,0.05)]";

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-4 py-20 text-center px-8">
      <div className="w-14 h-14 rounded-full bg-[#fff0f2] flex items-center justify-center">
        <svg viewBox="0 0 24 24" fill="none" className="w-7 h-7 text-[#f97587]">
          <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth={1.5} />
          <path d="M16.5 16.5L21 21" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
          <path d="M11 8v6M8 11h6" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
        </svg>
      </div>
      <div>
        <p className="text-sm font-semibold text-[#181d27]">Belum ada artikel</p>
        <p className="text-xs text-[#717680] mt-1 leading-5">
          Jalankan scraping di halaman proyek untuk<br />mengambil artikel dari Google News.
        </p>
      </div>
    </div>
  );
}

export default function ReviewQueueDetailPage() {
  const params = useParams();

  const [projectName, setProjectName] = useState("");
  const [articles, setArticles] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [articleContent, setArticleContent] = useState("");
  const [contentLoading, setContentLoading] = useState(false);
  const [contentError, setContentError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [snippets, setSnippets] = useState({});
  const [snippetsLoading, setSnippetsLoading] = useState(false);
  const [approvedInfo, setApprovedInfo] = useState(null); // { judul, kategori }

  const PAGE_SIZE = 5;
  const totalPages = Math.max(1, Math.ceil(articles.length / PAGE_SIZE));
  const paginatedArticles = articles.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const selected = articles.find((a) => a.id === selectedId);

  // Fetch full article content setiap kali artikel dipilih
  useEffect(() => {
    if (!selected?.url) return;
    setArticleContent("");
    setContentError(null);
    setContentLoading(true);

    fetch("/api/fetch-article", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: selected.url }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (data.error) setContentError(data.error);
        else setArticleContent(data.content ?? "");
      })
      .catch(() => setContentError("Gagal mengambil konten artikel."))
      .finally(() => setContentLoading(false));
  }, [selectedId]);

  // Load articles from storage on mount & fetch snippets
  useEffect(() => {
    const proyek = storage.getProyek();
    const found = proyek.find((p) => String(p.id) === String(params.id));
    setProjectName(found?.nama ?? "");

    const stored = storage.getScrapeResults(params.id);
    if (stored.length > 0) {
      setArticles(stored);
      // Fetch snippets
      const urls = stored.map((a) => a.url).filter(Boolean);
      if (urls.length > 0) {
        setSnippetsLoading(true);
        fetch("/api/fetch-snippets", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ urls }),
        })
          .then((r) => r.json())
          .then((data) => { if (data.snippets) setSnippets(data.snippets); })
          .catch(() => {})
          .finally(() => setSnippetsLoading(false));
      }
    }
  }, [params.id]);

  // Persist article status changes back to storage
  useEffect(() => {
    storage.setScrapeResults(params.id, articles);
  }, [articles, params.id]);

  const pendingArticles = articles.filter((a) => a.status === "pending");
  const doneCount = articles.length - pendingArticles.length;
  const progress = articles.length > 0 ? (doneCount / articles.length) * 100 : 0;

  function handleApprove() {
    const article = articles.find((a) => a.id === selectedId);
    if (article) {
      storage.addApprovedArticle(params.id, {
        ...article,
        sentimen: form.sentimen,
        kategori: form.kategori,
        mainframe: form.mainframe,
        topik: form.topik,
        spokesperson: form.spokesperson,
      });
      setApprovedInfo({ judul: article.judul, kategori: form.kategori });
    }
    const remaining = articles.filter((a) => a.id !== selectedId);
    storage.setScrapeResults(params.id, remaining);
    setArticles(remaining);
    setSelectedId(null);
    window.dispatchEvent(new CustomEvent("queue-updated"));
  }

  function handleReject() {
    const remaining = articles.filter((a) => a.id !== selectedId);
    storage.setScrapeResults(params.id, remaining);
    setArticles(remaining);
    setSelectedId(null);
    window.dispatchEvent(new CustomEvent("queue-updated"));
  }

  return (
    <div className="flex flex-col min-h-full">
      {/* Sub-header */}
      <div className="bg-white border-b border-[#e9eaeb] px-8 py-4 flex flex-col gap-3">
        <Link
          href={`/proyek/${params.id}`}
          className="flex items-center gap-1.5 text-sm font-medium text-[#535862] hover:text-[#181d27] transition-colors w-fit"
        >
          <svg viewBox="0 0 20 20" fill="none" className="w-4 h-4">
            <path d="M12.5 15l-5-5 5-5" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Kembali ke proyek
        </Link>

        <div className="flex items-center justify-between gap-4">
          <h2 className="text-base font-semibold text-[#181d27]">{projectName}</h2>
          {articles.length > 0 && (
            <p className="text-sm text-[#535862] shrink-0">
              {doneCount} dari {articles.length} selesai
            </p>
          )}
        </div>

        {articles.length > 0 && (
          <div className="flex items-center gap-3">
            <p className="text-sm text-[#535862] shrink-0">Progress hari ini</p>
            <div className="flex-1 h-1.5 bg-[#e9eaeb] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#f97587] rounded-full transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Article list — full width */}
      <div className="flex-1 overflow-y-auto bg-[#f8f8f8]">
        {articles.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="max-w-6xl mx-auto w-full py-6 px-8 flex flex-col gap-3">
            {paginatedArticles.map((article) => (
                <button
                  key={article.id}
                  onClick={() => { setSelectedId(article.id); setForm(INITIAL_FORM); }}
                  className="text-left px-5 py-4 rounded-xl border border-[#e9eaeb] bg-white hover:border-[#d5d7da] hover:shadow-[0px_1px_3px_0px_rgba(10,13,18,0.08)] transition-all"
                >
                  <p className="text-sm font-semibold leading-5 text-[#181d27]">
                    {article.judul}
                  </p>
                  <div className="flex items-center gap-2 mt-1 flex-wrap">
                    <p className="text-xs text-[#717680]">
                      {article.sumber} · {article.tanggal}
                    </p>
                  </div>
                  {snippets[article.url] ? (
                    <p className="text-xs text-[#535862] leading-5 mt-2 line-clamp-3">
                      {snippets[article.url]}
                    </p>
                  ) : snippetsLoading ? (
                    <div className="mt-2 space-y-1.5">
                      <div className="h-3 bg-[#f0f0f0] rounded animate-pulse w-full" />
                      <div className="h-3 bg-[#f0f0f0] rounded animate-pulse w-3/4" />
                    </div>
                  ) : null}
                </button>
            ))}

            {/* Pagination */}
            <div className="flex items-center justify-between py-3">
              <button
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage((p) => p - 1)}
                className={`text-sm font-semibold ${currentPage <= 1 ? "text-[#d5d7da] cursor-not-allowed" : "text-[#414651] hover:text-[#f97587] cursor-pointer"}`}
              >Previous</button>
              <p className="text-sm font-medium text-[#414651]">Page {currentPage} of {totalPages}</p>
              <button
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage((p) => p + 1)}
                className={`text-sm font-semibold ${currentPage >= totalPages ? "text-[#d5d7da] cursor-not-allowed" : "text-[#414651] hover:text-[#f97587] cursor-pointer"}`}
              >Next</button>
            </div>
          </div>
        )}
      </div>

      {/* Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={() => setSelectedId(null)}>
          <div
            className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal header */}
            <div className="relative px-6 pt-6 pb-4 border-b border-[#e9eaeb] flex flex-col gap-1">
              <h3 className="text-base font-semibold text-[#181d27] leading-6 pr-8">{selected.judul}</h3>
              <div className="flex items-center gap-3 flex-wrap">
                <p className="text-sm text-[#717680]">{selected.sumber} · {selected.tanggal}</p>
                <a
                  href={selected.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-sm font-medium text-[#f97587] hover:underline"
                >
                  Buka artikel asli
                  <svg viewBox="0 0 16 16" fill="none" className="w-3.5 h-3.5">
                    <path d="M6 3H3a1 1 0 00-1 1v9a1 1 0 001 1h9a1 1 0 001-1v-3M9 2h5m0 0v5m0-5L7 10"
                      stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </a>
                
              </div>
              {/* Close button */}
              <button
                onClick={() => setSelectedId(null)}
                className="absolute top-5 right-5 text-[#717680] hover:text-[#181d27] transition-colors"
              >
                <svg viewBox="0 0 20 20" fill="none" className="w-5 h-5">
                  <path d="M15 5L5 15M5 5l10 10" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
                </svg>
              </button>
            </div>

            {/* Modal body — scrollable */}
            <div className="flex-1 overflow-y-auto px-6 py-5 flex flex-col gap-5">
              {/* Artikel lengkap */}
              <div className="flex flex-col gap-2">
                <p className="text-sm font-medium text-[#181d27]">Artikel lengkap</p>
                <div className="border border-[#e9eaeb] rounded-lg p-4 bg-[#fafafa] max-h-48 overflow-y-auto text-sm text-[#535862] leading-6">
                  {contentLoading ? (
                    <div className="flex items-center gap-2 text-[#717680]">
                      <svg className="animate-spin w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none">
                        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth={3} strokeOpacity={0.25} />
                        <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth={3} strokeLinecap="round" />
                      </svg>
                      Mengambil konten artikel...
                    </div>
                  ) : contentError ? (
                    <p className="text-[#b42318] text-xs">{contentError}</p>
                  ) : articleContent ? (
                    <p className="whitespace-pre-line">{articleContent}</p>
                  ) : (
                    <p className="text-[#a4a7ae] italic">Konten tidak tersedia.</p>
                  )}
                </div>
              </div>

              {/* Form review */}
              <div className="grid grid-cols-2 gap-4">
                {[
                  { key: "sentimen", label: "Sentimen", type: "select", options: ["Positive", "Negative", "Neutral"] },
                  { key: "kategori", label: "Kategori", type: "select", options: ["Internal", "Industri", "Kompetitor", "SOV"] },
                  { key: "mainframe", label: "Mainframe", type: "input" },
                  { key: "topik", label: "Topik", type: "input" },
                ].map(({ key, label, type, options }) => (
                  <div key={key} className="flex flex-col gap-1.5">
                    <label className="text-sm font-medium text-[#181d27]">
                      {label} <span className="text-[#f97587]">*</span>
                    </label>
                    {type === "select" ? (
                      <div className="relative">
                        <select className={selectClass} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })}>
                          {options.map((o) => <option key={o}>{o}</option>)}
                        </select>
                        <span className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-[#717680]">
                          <svg viewBox="0 0 20 20" fill="none" className="w-4 h-4">
                            <path d="M5 7.5l5 5 5-5" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </span>
                      </div>
                    ) : (
                      <input className={inputClass} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} placeholder={label} />
                    )}
                  </div>
                ))}
                <div className="col-span-2 flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-[#181d27]">
                    Spokesperson <span className="text-[#f97587]">*</span>
                  </label>
                  <input className={inputClass} value={form.spokesperson} onChange={(e) => setForm({ ...form, spokesperson: e.target.value })} placeholder="Nama spokesperson" />
                </div>
              </div>
            </div>

            {/* Modal footer */}
            <div className="border-t border-[#e9eaeb] px-6 py-4 flex items-center justify-end gap-3">
              <button onClick={handleReject} className="px-4 py-2 rounded-lg border border-[#f97587] text-sm font-semibold text-[#f97587] hover:bg-[#fff5f6] transition-colors">
                Reject
              </button>
              <button onClick={handleApprove} className="px-4 py-2 rounded-lg bg-[#f97587] hover:bg-[#e55a6e] text-white text-sm font-semibold transition-colors">
                Approve
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Success modal — after approve */}
      {approvedInfo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm mx-4 flex flex-col items-center gap-4 px-8 py-8 text-center">
            <div className="w-14 h-14 rounded-full bg-[#ecfdf3] flex items-center justify-center">
              <svg viewBox="0 0 24 24" fill="none" className="w-7 h-7 text-[#027a48]">
                <path d="M7 12l3.5 3.5L17 9M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div className="flex flex-col gap-1.5">
              <p className="text-base font-semibold text-[#181d27]">Artikel berhasil di-approve</p>
              <p className="text-sm text-[#535862] leading-5">
                Artikel masuk ke tab <span className="font-semibold text-[#181d27]">{approvedInfo.kategori}</span> di modul Artikel.
              </p>
            </div>
            <button
              onClick={() => setApprovedInfo(null)}
              className="w-full mt-1 px-4 py-2.5 rounded-lg bg-[#f97587] hover:bg-[#e55a6e] text-white text-sm font-semibold transition-colors"
            >
              Kembali ke Review Queue
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
