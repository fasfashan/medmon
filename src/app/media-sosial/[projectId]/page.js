"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { storage } from "@/lib/storage";
import TagInput from "@/components/TagInput";

const PLATFORM_CONFIG = {
  twitter: {
    label: "Twitter / X",
    badgeClass: "bg-[#e8f4fd] text-[#1d9bf0]",
  },
  instagram: {
    label: "Instagram",
    badgeClass: "bg-[#fce4ec] text-[#e1306c]",
  },
  tiktok: {
    label: "TikTok",
    badgeClass: "bg-[#f0f0f0] text-[#161823]",
  },
  threads: {
    label: "Threads",
    badgeClass: "bg-[#f0f0f0] text-[#000000]",
  },
};

function PlatformBadge({ platform }) {
  const config = PLATFORM_CONFIG[platform];
  if (!config) return null;
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${config.badgeClass}`}>
      {config.label}
    </span>
  );
}

function PostCard({ post }) {
  return (
    <div className="bg-white border border-[#e9eaeb] rounded-xl p-5 shadow-[0px_1px_2px_0px_rgba(10,13,18,0.05)] hover:border-[#f97587] transition-colors">
      <div className="flex items-start gap-3">
        <div className="flex flex-col gap-2 flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <PlatformBadge platform={post.platform} />
            <span className="text-sm font-semibold text-[#181d27]">@{post.username}</span>
            <span className="text-xs text-[#717680]">{post.tanggal}</span>
            <span className="ml-auto text-xs px-2 py-0.5 bg-[#fff0f2] text-[#f97587] rounded-full shrink-0">
              {post.keyword}
            </span>
          </div>
          <p className="text-sm text-[#414651] leading-relaxed line-clamp-3">
            {post.konten || <span className="italic text-[#a4a7ae]">Konten tidak tersedia</span>}
          </p>
          <div className="flex items-center gap-4 text-xs text-[#717680]">
            <span>{(post.likes ?? 0).toLocaleString("id-ID")} likes</span>
            <span>{(post.komentar ?? 0).toLocaleString("id-ID")} komentar</span>
            {post.platform !== "instagram" && (
              <span>{(post.shares ?? 0).toLocaleString("id-ID")} shares</span>
            )}
          </div>
        </div>
        {post.url && (
          <a
            href={post.url}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 p-2 rounded-lg hover:bg-[#f9fafb] text-[#a4a7ae] hover:text-[#414651] transition-colors"
            title="Buka postingan"
          >
            <svg viewBox="0 0 16 16" fill="none" className="w-4 h-4">
              <path
                d="M6.667 9.333L13.333 2.667M13.333 2.667H9.333M13.333 2.667V6.667M6.667 2.667H3.333A1.333 1.333 0 002 4v8.667A1.333 1.333 0 003.333 14H12a1.333 1.333 0 001.333-1.333v-3.333"
                stroke="currentColor"
                strokeWidth={1.2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </a>
        )}
      </div>
    </div>
  );
}

export default function MediaSosialDetailPage() {
  const params = useParams();
  const projectId = params.projectId;

  const [project, setProject] = useState(null);
  const [selectedPlatforms, setSelectedPlatforms] = useState(["twitter", "instagram", "tiktok", "threads"]);
  const [keywords, setKeywords] = useState([]);
  const [posts, setPosts] = useState([]);
  const [filterPlatform, setFilterPlatform] = useState("semua");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [warnings, setWarnings] = useState([]);

  useEffect(() => {
    const projects = storage.getProyek();
    const found = projects.find((p) => String(p.id) === String(projectId));
    setProject(found || null);
    setPosts(storage.getSosmedPosts(projectId));
  }, [projectId]);

  function togglePlatform(platform) {
    setSelectedPlatforms((prev) =>
      prev.includes(platform) ? prev.filter((p) => p !== platform) : [...prev, platform]
    );
  }

  async function handleScrape() {
    if (!keywords.length || !selectedPlatforms.length) return;
    setLoading(true);
    setError(null);
    setWarnings([]);

    try {
      const res = await fetch("/api/scrape-sosmed", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          keywords: keywords.slice(0, 3),
          platforms: selectedPlatforms,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Gagal scraping.");
        return;
      }

      if (data.errors?.length) setWarnings(data.errors);

      if (data.posts?.length) {
        const existing = storage.getSosmedPosts(projectId);
        const existingUrls = new Set(existing.map((p) => p.url).filter(Boolean));
        const newPosts = data.posts.filter((p) => !p.url || !existingUrls.has(p.url));
        const merged = [...newPosts, ...existing];
        storage.setSosmedPosts(projectId, merged);
        setPosts(merged);
      } else if (!data.errors?.length) {
        setError("Tidak ada postingan ditemukan.");
      }
    } catch (err) {
      setError(err.message || "Terjadi kesalahan.");
    } finally {
      setLoading(false);
    }
  }

  function handleClear() {
    storage.setSosmedPosts(projectId, []);
    setPosts([]);
  }

  const filteredPosts =
    filterPlatform === "semua" ? posts : posts.filter((p) => p.platform === filterPlatform);

  const canScrape = !loading && keywords.length > 0 && selectedPlatforms.length > 0;

  if (!project) {
    return (
      <div className="px-8 py-8">
        <p className="text-sm text-[#717680]">Proyek tidak ditemukan.</p>
        <Link href="/media-sosial" className="mt-2 inline-block text-sm text-[#f97587] hover:underline">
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
            href="/media-sosial"
            className="flex items-center gap-1.5 text-sm text-[#717680] hover:text-[#414651] transition-colors w-fit"
          >
            <svg viewBox="0 0 16 16" fill="none" className="w-4 h-4">
              <path d="M10 12L6 8l4-4" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Kembali
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-semibold text-[#181d27]">{project.nama}</h1>
            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${project.status === "aktif" ? "bg-[#ecfdf3] text-[#027a48]" : "bg-[#fffaeb] text-[#b54708]"}`}>
              {project.status === "aktif" ? "Aktif" : "Pause"}
            </span>
          </div>
        </div>

        {/* Config panel */}
        <div className="bg-white border border-[#e9eaeb] rounded-xl p-6 shadow-[0px_1px_3px_0px_rgba(10,13,18,0.1),0px_1px_2px_0px_rgba(10,13,18,0.06)]">
          <div className="flex flex-col gap-5">
            {/* Keywords */}
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-[#414651]">
                Keywords <span className="text-[#717680] font-normal">(maks. 3 digunakan per scraping)</span>
              </label>
              <TagInput
                tags={keywords}
                onChange={setKeywords}
                placeholder="Ketik keyword lalu Enter..."
              />
            </div>

            <div className="flex flex-wrap gap-6 items-end">
              {/* Platform checkboxes */}
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-[#414651]">Platform</label>
                <div className="flex gap-4 flex-wrap">
                  {Object.entries(PLATFORM_CONFIG).map(([key, config]) => (
                    <label key={key} className="flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={selectedPlatforms.includes(key)}
                        onChange={() => togglePlatform(key)}
                        className="w-4 h-4 accent-[#f97587]"
                      />
                      <span className="text-sm text-[#414651]">{config.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="ml-auto flex gap-2">
                {posts.length > 0 && (
                  <button
                    onClick={handleClear}
                    className="flex items-center gap-1.5 border border-[#e9eaeb] bg-white hover:bg-[#fef3f2] hover:border-[#fecdca] text-[#535862] hover:text-[#b42318] text-sm font-medium px-3.5 py-2.5 rounded-lg transition-colors"
                  >
                    Hapus Semua
                  </button>
                )}
                <button
                  onClick={handleScrape}
                  disabled={!canScrape}
                  className="flex items-center gap-2 bg-[#f97587] hover:bg-[#e55a6e] disabled:bg-[#d5d7da] disabled:cursor-not-allowed transition-colors text-white text-sm font-medium px-4 py-2.5 rounded-lg shadow-[0px_1px_2px_0px_rgba(10,13,18,0.05)]"
                >
                  {loading ? (
                    <>
                      <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      Scraping...
                    </>
                  ) : (
                    <>
                      <svg viewBox="0 0 20 20" fill="none" className="w-4 h-4">
                        <path d="M16.667 10A6.667 6.667 0 1 1 3.333 10M10 3.333V10" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      Mulai Scraping
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="mt-4 px-4 py-3 bg-[#fef3f2] border border-[#fecdca] rounded-lg text-sm text-[#b42318]">
              {error}
            </div>
          )}

          {/* Warnings (partial failures) */}
          {warnings.length > 0 && (
            <div className="mt-4 px-4 py-3 bg-[#fffaeb] border border-[#fedf89] rounded-lg text-sm text-[#b54708]">
              <p className="font-medium mb-1">Beberapa platform gagal:</p>
              <ul className="list-disc list-inside space-y-0.5">
                {warnings.map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Filter tabs */}
        <div className="flex gap-0.5 bg-white border border-[#e9eaeb] rounded-lg p-1 w-fit">
          {["semua", "twitter", "instagram", "tiktok", "threads"].map((tab) => (
            <button
              key={tab}
              onClick={() => setFilterPlatform(tab)}
              className={`px-3.5 py-1.5 rounded-md text-sm font-medium transition-colors ${
                filterPlatform === tab
                  ? "bg-[#f97587] text-white shadow-sm"
                  : "text-[#535862] hover:text-[#181d27]"
              }`}
            >
              {tab === "semua"
                ? `Semua (${posts.length})`
                : `${PLATFORM_CONFIG[tab].label} (${posts.filter((p) => p.platform === tab).length})`}
            </button>
          ))}
        </div>

        {/* Results */}
        {filteredPosts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3 text-center">
            <div className="w-12 h-12 rounded-full bg-[#f9fafb] flex items-center justify-center">
              <svg viewBox="0 0 24 24" fill="none" stroke="#a4a7ae" strokeWidth={1.5} className="w-6 h-6">
                <circle cx="18" cy="5" r="3" />
                <circle cx="6" cy="12" r="3" />
                <circle cx="18" cy="19" r="3" />
                <path d="M8.59 13.51l6.83 3.98M15.41 6.51l-6.82 3.98" />
              </svg>
            </div>
            <p className="text-sm text-[#717680]">
              {loading
                ? "Sedang mengambil data dari Apify..."
                : "Belum ada postingan. Masukkan keyword dan klik \"Mulai Scraping\"."}
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {filteredPosts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
