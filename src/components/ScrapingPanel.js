"use client";

import { useState } from "react";
import TagInput from "@/components/TagInput";


export default function ScrapingPanel({ onResults, initialKeywords = [] }) {
  const [open, setOpen] = useState(false);
  const [keywords, setKeywords] = useState(initialKeywords);
  const [loading, setLoading] = useState(false);
  const [articles, setArticles] = useState(null);
  const [error, setError] = useState(null);

  async function handleScrape() {
    if (keywords.length === 0) return;
    setLoading(true);
    setError(null);
    setArticles(null);

    try {
      const res = await fetch("/api/scrape", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ keywords }),
      });

      const data = await res.json();

      if (!res.ok || data.error) {
        setError(data.error || "Scraping gagal.");
      } else {
        setArticles(data.articles);
        onResults?.(data.articles);
      }
    } catch (err) {
      setError("Gagal terhubung ke server. Periksa koneksi internet.");
    } finally {
      setLoading(false);
    }
  }

  function handleReset() {
    setKeywords([]);
    setArticles(null);
    setError(null);
    onResults?.(null);
  }

  return (
    <div className="border border-[#e9eaeb] rounded-xl overflow-hidden bg-white shadow-[0px_1px_3px_0px_rgba(10,13,18,0.08)]">
      {/* Header toggle */}
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between px-6 py-4 hover:bg-[#fafafa] transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-[#fff0f2] flex items-center justify-center shrink-0">
            <svg viewBox="0 0 20 20" fill="none" className="w-4 h-4 text-[#f97587]">
              <circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth={1.5} />
              <path d="M7 10h6M10 7v6" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
            </svg>
          </div>
          <div className="text-left">
            <p className="text-sm font-semibold text-[#181d27]">Demo Scraping</p>
           
          </div>
        </div>
        <svg
          viewBox="0 0 20 20" fill="none"
          className={`w-5 h-5 text-[#717680] transition-transform ${open ? "rotate-180" : ""}`}
        >
          <path d="M5 7.5l5 5 5-5" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {/* Collapsible content */}
      {open && (
        <div className="border-t border-[#e9eaeb] p-6 flex flex-col gap-5">
          {/* Input area */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-[#181d27]">
              Keywords{" "}
              <span className="text-[#717680] font-normal">(maks. 3)</span>
            </label>
            <div className="flex gap-3 items-start">
              <div className="flex-1">
                <TagInput tags={keywords} onChange={setKeywords} />
                <p className="text-xs text-[#717680] mt-1.5">
                  Tekan <kbd className="bg-[#f3f4f6] px-1.5 py-0.5 rounded text-[11px] font-mono">Enter</kbd> atau <kbd className="bg-[#f3f4f6] px-1.5 py-0.5 rounded text-[11px] font-mono">,</kbd> untuk tambah keyword
                </p>
              </div>
              <button
                onClick={handleScrape}
                disabled={loading || keywords.length === 0}
                className="shrink-0 flex items-center gap-2 px-4 py-2.5 bg-[#f97587] hover:bg-[#e55a6e] disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-semibold rounded-lg transition-colors"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth={3} strokeOpacity={0.3} />
                      <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth={3} strokeLinecap="round" />
                    </svg>
                    Scraping...
                  </>
                ) : (
                  <>
                    <svg viewBox="0 0 20 20" fill="none" className="w-4 h-4">
                      <path d="M10 3v2M10 15v2M3 10h2M15 10h2M5.05 5.05l1.41 1.41M13.54 13.54l1.41 1.41M5.05 14.95l1.41-1.41M13.54 6.46l1.41-1.41" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
                    </svg>
                    Mulai Scraping
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Loading state */}
          {loading && (
            <div className="flex flex-col items-center gap-3 py-8 text-center">
              <svg className="animate-spin w-8 h-8 text-[#f97587]" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth={2.5} strokeOpacity={0.2} />
                <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" />
              </svg>
              <div>
                <p className="text-sm font-medium text-[#181d27]">Sedang scraping Google News...</p>
                <p className="text-xs text-[#717680] mt-1">Proses ini bisa memakan waktu 5–15 detik</p>
              </div>
            </div>
          )}

          {/* Error state */}
          {error && !loading && (
            <div className="flex items-start gap-3 bg-[#fef3f2] border border-[#fca49a] rounded-lg p-4">
              <svg viewBox="0 0 20 20" fill="none" className="w-5 h-5 text-[#b42318] shrink-0 mt-0.5">
                <path d="M10 6v4M10 14h.01M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
              </svg>
              <div className="flex-1">
                <p className="text-sm font-medium text-[#b42318]">Scraping gagal</p>
                <p className="text-sm text-[#b42318] mt-0.5 opacity-80">{error}</p>
              </div>
              <button onClick={handleReset} className="text-xs text-[#b42318] hover:underline shrink-0">
                Reset
              </button>
            </div>
          )}

          {/* Results — hanya tampilkan jumlah */}
          {articles && !loading && (
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-[#181d27]">
                Hasil scraping —{" "}
                <span className="text-[#f97587]">{articles.length} artikel</span>
              </p>
              <button
                onClick={handleReset}
                className="text-xs font-medium text-[#717680] hover:text-[#181d27] transition-colors"
              >
                Reset
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
