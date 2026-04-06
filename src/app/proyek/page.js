"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { storage } from "@/lib/storage";
import TambahProyekWizard from "@/components/TambahProyekWizard";

function Badge({ label, variant }) {
  const styles = {
    live: "bg-[#ecfdf3] text-[#027a48]",
    pause: "bg-[#fffaeb] text-[#b54708]",
  };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium leading-4.5 ${styles[variant]}`}>
      {label}
    </span>
  );
}


export default function ProyekPage() {
  const router = useRouter();
  const [proyek, setProyek] = useState([]);
  const [search, setSearch] = useState("");
  const [showWizard, setShowWizard] = useState(false);

  useEffect(() => {
    setProyek(storage.getProyek());
  }, []);

  function handleSave(form, keywords, importedArticles) {
    const id = Date.now();
    const baru = {
      id,
      nama: form.nama,
      keywords: keywords || [],
      status: "aktif",
      jumlahArtikel: importedArticles?.length || 0,
      dibuat: form.tanggalMulai,
    };
    const updated = [...proyek, baru];
    setProyek(updated);
    storage.setProyek(updated);

    // Persist keywords as objects
    if (keywords?.length > 0) {
      const kwObjects = keywords.map((kw, i) => ({
        id: i + 1,
        keyword: kw,
        tipe: "Exact",
        artikel30: 0,
        status: "aktif",
      }));
      storage.setKeywords(id, kwObjects);
    }

    // Persist imported articles as approved articles for this project
    if (importedArticles?.length > 0) {
      importedArticles.forEach((article) => {
        storage.addApprovedArticle(id, article);
      });
    }

    setShowWizard(false);
  }

  function handleDelete(e, id) {
    e.stopPropagation();
    const updated = proyek.filter((p) => p.id !== id);
    setProyek(updated);
    storage.setProyek(updated);
  }

  const filtered = proyek.filter((p) =>
    p.nama.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex flex-col gap-8 py-8 min-h-full">
      <div className="px-8 flex flex-col gap-6">
        {/* Toolbar */}
        <div className="flex items-center justify-between gap-4">
          <div className="relative w-100">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#717680]">
              <svg viewBox="0 0 20 20" fill="none" className="w-5 h-5">
                <path d="M17.5 17.5l-3.5-3.5m0 0A6.5 6.5 0 1 0 5 5a6.5 6.5 0 0 0 9 9Z" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <input
              type="text"
              placeholder="Cari proyek"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-white border border-[#d5d7da] rounded-lg pl-10 pr-4 py-2.5 text-base text-[#181d27] placeholder:text-[#717680] shadow-[0px_1px_2px_0px_rgba(10,13,18,0.05)] outline-none focus:border-[#f97587] transition-colors"
            />
          </div>
          <button
            onClick={() => setShowWizard(true)}
            className="flex items-center gap-2 bg-[#f97587] hover:bg-[#e55a6e] transition-colors text-white text-sm font-medium px-3.5 py-2 rounded-lg shadow-[0px_1px_2px_0px_rgba(10,13,18,0.05)]"
          >
            <svg viewBox="0 0 20 20" fill="none" className="w-5 h-5">
              <path d="M10 4v12M4 10h12" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
            </svg>
            Tambah Proyek
          </button>
        </div>

        {/* Table */}
        <div className="bg-white border border-[#e9eaeb] rounded-xl overflow-hidden shadow-[0px_1px_3px_0px_rgba(10,13,18,0.1),0px_1px_2px_0px_rgba(10,13,18,0.06)]">
          <table className="w-full">
            <thead>
              <tr className="bg-white border-b border-[#e9eaeb]">
                {["Nama project", "Status", "Last crawl", "Artikel", "Keyword", "Action"].map((h) => (
                  <th key={h} className="px-6 py-3 text-left text-xs font-medium text-[#535862] leading-4.5">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((p, i) => {
                const isLive = p.status === "aktif";
                return (
                  <tr
                    key={p.id}
                    onClick={() => router.push(`/proyek/${p.id}`)}
                    className={`border-b border-[#e9eaeb] ${i % 2 === 0 ? "bg-[#fafafa]" : "bg-white"} hover:bg-[#f5f5f5] transition-colors cursor-pointer`}
                  >
                    <td className="px-6 py-3.5 text-sm font-medium text-[#181d27] leading-5 whitespace-nowrap">
                      {p.nama}
                    </td>
                    <td className="px-6 py-3.5">
                      <Badge label={isLive ? "Live" : "Pause"} variant={isLive ? "live" : "pause"} />
                    </td>
                    <td className="px-6 py-3.5 text-sm text-[#535862] leading-5 whitespace-nowrap">
                      5 mnt lalu
                    </td>
                    <td className="px-6 py-3.5 text-sm text-[#535862] leading-5">
                      {p.jumlahArtikel.toLocaleString("id-ID")}
                    </td>
                    <td className="px-6 py-3.5 text-sm text-[#535862] leading-5">
                      {p.keywords.length} keyword
                    </td>
                    <td className="px-6 py-3.5">
                      <button
                        onClick={(e) => handleDelete(e, p.id)}
                        className="p-1.5 rounded hover:bg-[#fef3f2] text-[#a4a7ae] hover:text-[#b42318] transition-colors"
                        title="Hapus proyek"
                      >
                        <svg viewBox="0 0 16 16" fill="none" className="w-4 h-4">
                          <path d="M2 4h12M5.333 4V2.667a1.333 1.333 0 011.334-1.334h2.666a1.333 1.333 0 011.334 1.334V4m2 0v9.333a1.333 1.333 0 01-1.334 1.334H4.667a1.333 1.333 0 01-1.334-1.334V4h9.334z" stroke="currentColor" strokeWidth={1.2} strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </button>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center text-sm text-[#717680]">
                    Tidak ada proyek ditemukan
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          {/* Pagination */}
          <div className="border-t border-[#e9eaeb] flex items-center justify-between px-6 pt-3 pb-4">
            <button className="bg-white border border-[#e9eaeb] rounded-lg px-4 py-2 text-sm font-semibold text-[#d5d7da] shadow-[0px_1px_2px_0px_rgba(10,13,18,0.05)] cursor-not-allowed">
              Previous
            </button>
            <p className="text-sm font-medium text-[#414651]">Page 1 of 1</p>
            <button className="bg-white border border-[#e9eaeb] rounded-lg px-4 py-2 text-sm font-semibold text-[#d5d7da] shadow-[0px_1px_2px_0px_rgba(10,13,18,0.05)] cursor-not-allowed">
              Next
            </button>
          </div>
        </div>
      </div>

      {showWizard && (
        <TambahProyekWizard
          onClose={() => setShowWizard(false)}
          onSave={handleSave}
        />
      )}
    </div>
  );
}
