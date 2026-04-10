"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { storage } from "@/lib/storage";

const SENTIMEN_CONFIG = {
  // English values (stored in approved articles via review-queue)
  Positive: { label: "Positive", cls: "bg-[#ecfdf3] text-[#027a48]" },
  Negative: { label: "Negative", cls: "bg-[#fef3f2] text-[#b42318]" },
  Neutral:  { label: "Neutral",  cls: "bg-[#f9fafb] text-[#535862]" },
  // Indonesian values (returned by Gemini in rangkuman result)
  Positif: { label: "Positif", cls: "bg-[#ecfdf3] text-[#027a48]" },
  Negatif: { label: "Negatif", cls: "bg-[#fef3f2] text-[#b42318]" },
  Netral:  { label: "Netral",  cls: "bg-[#f9fafb] text-[#535862]" },
};

function SentimenBadge({ sentimen }) {
  const cfg = SENTIMEN_CONFIG[sentimen] || SENTIMEN_CONFIG.Netral;
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${cfg.cls}`}>
      {cfg.label}
    </span>
  );
}

function StatCard({ label, value, highlight }) {
  return (
    <div className="bg-white border border-[#e9eaeb] rounded-xl px-5 py-4 flex flex-col gap-1 shadow-[0px_1px_2px_0px_rgba(10,13,18,0.05)]">
      <p className={`text-2xl font-bold ${highlight || "text-[#181d27]"}`}>{value}</p>
      <p className="text-xs text-[#717680]">{label}</p>
    </div>
  );
}

export default function RangkumanHarianDetailPage() {
  const params = useParams();
  const projectId = params.projectId;

  const [project, setProject] = useState(null);
  const [articles, setArticles] = useState([]);
  const [keywords, setKeywords] = useState([]);
  const [rangkuman, setRangkuman] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const projects = storage.getProyek();
    const found = projects.find((p) => String(p.id) === String(projectId));
    setProject(found || null);

    const approved = storage.getApprovedArticles(projectId);
    // Sort newest first
    const sorted = [...approved].sort((a, b) => {
      const da = new Date(a.approvedAt || a.tanggal || 0);
      const db = new Date(b.approvedAt || b.tanggal || 0);
      return db - da;
    });
    setArticles(sorted);

    const kw = storage.getKeywords(projectId);
    setKeywords(kw.map((k) => k.keyword));
  }, [projectId]);

  async function handleGenerate() {
    if (!articles.length) return;
    setLoading(true);
    setError(null);
    setRangkuman(null);

    try {
      const res = await fetch("/api/summarize-harian", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          proyek: project?.nama,
          keywords,
          articles,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Gagal membuat rangkuman.");
        return;
      }

      setRangkuman(data.rangkuman);
      setDraft(null);
      setIsEditing(false);
    } catch (err) {
      setError(err.message || "Terjadi kesalahan.");
    } finally {
      setLoading(false);
    }
  }

  const today = new Date().toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const todayStr = new Date().toISOString().slice(0, 10);
  const todayArticles = articles.filter((a) => a.approvedAt?.startsWith(todayStr) || a.tanggal?.startsWith(todayStr));

  if (!project) {
    return (
      <div className="px-8 py-8">
        <p className="text-sm text-[#717680]">Proyek tidak ditemukan.</p>
        <Link href="/rangkuman-harian" className="mt-2 inline-block text-sm text-[#f97587] hover:underline">
          ← Kembali ke daftar proyek
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 py-8 min-h-full">
      <div className="px-8 flex flex-col gap-6">
        {/* Back + title */}
        <div className="flex flex-col gap-1">
          <Link
            href="/rangkuman-harian"
            className="flex items-center gap-1.5 text-sm text-[#717680] hover:text-[#414651] transition-colors w-fit"
          >
            <svg viewBox="0 0 16 16" fill="none" className="w-4 h-4">
              <path d="M10 12L6 8l4-4" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Kembali
          </Link>
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex flex-col gap-0.5">
              <h1 className="text-xl font-semibold text-[#181d27]">{project.nama}</h1>
              <p className="text-sm text-[#717680]">{today}</p>
            </div>
            <button
              onClick={handleGenerate}
              disabled={loading || articles.length === 0}
              className="flex items-center gap-2 bg-[#f97587] hover:bg-[#e55a6e] disabled:bg-[#d5d7da] disabled:cursor-not-allowed transition-colors text-white text-sm font-medium px-4 py-2.5 rounded-lg shadow-[0px_1px_2px_0px_rgba(10,13,18,0.05)]"
            >
              {loading ? (
                <>
                  <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Membuat rangkuman...
                </>
              ) : (
                <>
                  <svg viewBox="0 0 20 20" fill="none" className="w-4 h-4">
                    <path d="M3.333 10h13.334M10 3.333 16.667 10 10 16.667" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  Generate Rangkuman
                </>
              )}
            </button>
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatCard label="Total artikel" value={articles.length.toLocaleString("id-ID")} />
          <StatCard label="Masuk hari ini" value={todayArticles.length.toLocaleString("id-ID")} highlight="text-[#f97587]" />
          <StatCard
            label="Positive"
            value={articles.filter((a) => a.sentimen === "Positive").length}
            highlight="text-[#027a48]"
          />
          <StatCard
            label="Negative"
            value={articles.filter((a) => a.sentimen === "Negative").length}
            highlight="text-[#b42318]"
          />
        </div>

        {/* Error */}
        {error && (
          <div className="px-4 py-3 bg-[#fef3f2] border border-[#fecdca] rounded-lg text-sm text-[#b42318]">
            {error}
          </div>
        )}

        {/* Empty state before generate */}
        {articles.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 gap-3 text-center">
            <div className="w-12 h-12 rounded-full bg-[#f9fafb] flex items-center justify-center">
              <svg viewBox="0 0 24 24" fill="none" stroke="#a4a7ae" strokeWidth={1.5} className="w-6 h-6">
                <path d="M9 12h6M9 16h6M7 8h10M5 4h14a1 1 0 011 1v14a1 1 0 01-1 1H5a1 1 0 01-1-1V5a1 1 0 011-1z" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <p className="text-sm text-[#717680]">Belum ada artikel yang diapprove di proyek ini.</p>
            <Link href={`/review-queue/${projectId}`} className="text-sm text-[#f97587] hover:underline">
              Pergi ke Review Queue →
            </Link>
          </div>
        )}

        {/* Rangkuman result */}
        {rangkuman && (() => {
          const data = isEditing ? draft : rangkuman;
          const inputCls = "w-full bg-white border border-[#d5d7da] rounded-lg px-3 py-2 text-sm text-[#181d27] outline-none focus:border-[#f97587] transition-colors shadow-[0px_1px_2px_0px_rgba(10,13,18,0.05)]";
          const selectCls = "bg-white border border-[#d5d7da] rounded-lg px-3 py-2 text-sm text-[#181d27] outline-none focus:border-[#f97587] transition-colors shadow-[0px_1px_2px_0px_rgba(10,13,18,0.05)]";

          return (
            <div className="flex flex-col gap-4">
              {/* Header card */}
              <div className="bg-white border border-[#e9eaeb] rounded-xl p-6 shadow-[0px_1px_3px_0px_rgba(10,13,18,0.1),0px_1px_2px_0px_rgba(10,13,18,0.06)]">
                <div className="flex items-start justify-between gap-4 mb-4">
                  <h2 className="text-base font-semibold text-[#181d27]">Ringkasan Eksekutif</h2>
                  <div className="flex items-center gap-2">
                    {isEditing ? (
                      <select
                        value={draft.sentimen_dominan}
                        onChange={(e) => setDraft((d) => ({ ...d, sentimen_dominan: e.target.value }))}
                        className={selectCls}
                      >
                        <option>Positif</option>
                        <option>Negatif</option>
                        <option>Netral</option>
                      </select>
                    ) : (
                      <SentimenBadge sentimen={rangkuman.sentimen_dominan} />
                    )}
                    {!isEditing ? (
                      <button
                        onClick={() => { setDraft(JSON.parse(JSON.stringify(rangkuman))); setIsEditing(true); }}
                        className="flex items-center gap-1.5 border border-[#e9eaeb] bg-white hover:bg-[#f9fafb] text-[#414651] text-xs font-medium px-3 py-1.5 rounded-lg transition-colors"
                      >
                        <svg viewBox="0 0 16 16" fill="none" className="w-3.5 h-3.5">
                          <path d="M11.333 2a1.886 1.886 0 0 1 2.667 2.667L5.333 13.333 2 14l.667-3.333L11.333 2Z" stroke="currentColor" strokeWidth={1.2} strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        Edit
                      </button>
                    ) : (
                      <div className="flex gap-1.5">
                        <button
                          onClick={() => { setRangkuman(draft); setIsEditing(false); }}
                          className="bg-[#f97587] hover:bg-[#e55a6e] text-white text-xs font-medium px-3 py-1.5 rounded-lg transition-colors"
                        >
                          Simpan
                        </button>
                        <button
                          onClick={() => { setDraft(null); setIsEditing(false); }}
                          className="border border-[#e9eaeb] bg-white hover:bg-[#f9fafb] text-[#414651] text-xs font-medium px-3 py-1.5 rounded-lg transition-colors"
                        >
                          Batal
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {isEditing ? (
                  <textarea
                    value={draft.ringkasan_eksekutif}
                    onChange={(e) => setDraft((d) => ({ ...d, ringkasan_eksekutif: e.target.value }))}
                    rows={6}
                    className={`${inputCls} resize-y`}
                  />
                ) : (
                  <p className="text-sm text-[#414651] leading-relaxed whitespace-pre-line">
                    {rangkuman.ringkasan_eksekutif}
                  </p>
                )}

                {/* Statistik */}
                {data.statistik && (
                  <div className="mt-5 pt-5 border-t border-[#e9eaeb] flex items-center gap-6 flex-wrap">
                    <div className="text-center">
                      <p className="text-lg font-bold text-[#181d27]">{data.statistik.total_artikel}</p>
                      <p className="text-xs text-[#717680]">Artikel dianalisis</p>
                    </div>
                    <div className="text-center">
                      <p className="text-lg font-bold text-[#027a48]">{data.statistik.positif}</p>
                      <p className="text-xs text-[#717680]">Positif</p>
                    </div>
                    <div className="text-center">
                      <p className="text-lg font-bold text-[#b42318]">{data.statistik.negatif}</p>
                      <p className="text-xs text-[#717680]">Negatif</p>
                    </div>
                    <div className="text-center">
                      <p className="text-lg font-bold text-[#535862]">{data.statistik.netral}</p>
                      <p className="text-xs text-[#717680]">Netral</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Isu utama */}
              {data.isu_utama?.length > 0 && (
                <div className="flex flex-col gap-2">
                  <h3 className="text-sm font-semibold text-[#414651] px-1">Isu Utama</h3>
                  <div className="flex flex-col gap-2">
                    {data.isu_utama.map((isu, i) => (
                      <div
                        key={i}
                        className="bg-white border border-[#e9eaeb] rounded-xl px-5 py-4 flex items-start justify-between gap-4 shadow-[0px_1px_2px_0px_rgba(10,13,18,0.05)]"
                      >
                        <div className="flex flex-col gap-2 flex-1">
                          {isEditing ? (
                            <>
                              <input
                                value={isu.judul}
                                onChange={(e) => setDraft((d) => {
                                  const updated = [...d.isu_utama];
                                  updated[i] = { ...updated[i], judul: e.target.value };
                                  return { ...d, isu_utama: updated };
                                })}
                                className={inputCls}
                                placeholder="Judul isu"
                              />
                              <textarea
                                value={isu.deskripsi}
                                onChange={(e) => setDraft((d) => {
                                  const updated = [...d.isu_utama];
                                  updated[i] = { ...updated[i], deskripsi: e.target.value };
                                  return { ...d, isu_utama: updated };
                                })}
                                rows={2}
                                className={`${inputCls} resize-y`}
                                placeholder="Deskripsi isu"
                              />
                            </>
                          ) : (
                            <>
                              <p className="text-sm font-semibold text-[#181d27]">{isu.judul}</p>
                              <p className="text-sm text-[#414651] leading-relaxed">{isu.deskripsi}</p>
                            </>
                          )}
                        </div>
                        <div className="flex flex-col items-end gap-1.5 shrink-0">
                          {isEditing ? (
                            <select
                              value={isu.sentimen}
                              onChange={(e) => setDraft((d) => {
                                const updated = [...d.isu_utama];
                                updated[i] = { ...updated[i], sentimen: e.target.value };
                                return { ...d, isu_utama: updated };
                              })}
                              className={selectCls}
                            >
                              <option>Positif</option>
                              <option>Negatif</option>
                              <option>Netral</option>
                            </select>
                          ) : (
                            <SentimenBadge sentimen={isu.sentimen} />
                          )}
                          <span className="text-xs text-[#717680]">{isu.jumlah_artikel} artikel</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Rekomendasi */}
              {(data.rekomendasi || isEditing) && (
                <div className="bg-[#fffaeb] border border-[#fedf89] rounded-xl px-5 py-4">
                  <p className="text-xs font-semibold text-[#b54708] mb-2">Rekomendasi</p>
                  {isEditing ? (
                    <textarea
                      value={draft.rekomendasi || ""}
                      onChange={(e) => setDraft((d) => ({ ...d, rekomendasi: e.target.value }))}
                      rows={2}
                      className={`${inputCls} resize-y`}
                      placeholder="Tulis rekomendasi..."
                    />
                  ) : (
                    <p className="text-sm text-[#414651] leading-relaxed">{data.rekomendasi}</p>
                  )}
                </div>
              )}
            </div>
          );
        })()}

        {/* Article list */}
        {articles.length > 0 && (
          <div className="flex flex-col gap-2">
            <h3 className="text-sm font-semibold text-[#414651] px-1">
              Artikel Masuk ({articles.length})
            </h3>
            <div className="flex flex-col gap-2">
              {articles.map((a) => (
                <div
                  key={a.id}
                  className="bg-white border border-[#e9eaeb] rounded-xl px-5 py-4 flex items-start justify-between gap-4 shadow-[0px_1px_2px_0px_rgba(10,13,18,0.05)]"
                >
                  <div className="flex flex-col gap-1 flex-1 min-w-0">
                    <p className="text-sm font-semibold text-[#181d27] line-clamp-2">{a.judul}</p>
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="text-xs text-[#717680]">{a.media || a.sumber || "—"}</span>
                      <span className="text-xs text-[#717680]">{a.tanggal || "—"}</span>
                      {a.kategori && (
                        <span className="text-xs px-2 py-0.5 bg-[#f9fafb] text-[#535862] rounded-full border border-[#e9eaeb]">
                          {a.kategori}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="shrink-0">
                    {a.sentimen ? <SentimenBadge sentimen={a.sentimen} /> : null}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
