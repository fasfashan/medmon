"use client";

import { useState, useRef } from "react";
import * as XLSX from "xlsx";

const STEPS = [
  { number: 1, label: "Info dasar" },
  { number: 2, label: "Import Data" },
  { number: 3, label: "Keyword & crawler" },
  { number: 4, label: "Modul & assign user" },
];

// Sheet name → kategori mapping
const SHEET_MAP = {
  MEDMON: "Internal",
  INDUSTRI: "Industri",
  KOMPETITOR: "Kompetitor",
  "SHARE OF VOICE": "SOV",
};

function StepIndicator({ currentStep }) {
  return (
    <div className="flex items-center w-full px-8 py-4 border-b border-[#e9eaeb]">
      {STEPS.map((step, i) => {
        const isActive = step.number === currentStep;
        const isDone = step.number < currentStep;
        return (
          <div key={step.number} className="flex items-center flex-1 last:flex-none">
            <div className="flex items-center gap-2 shrink-0">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 ${
                  isActive || isDone ? "bg-[#f97587] text-white" : "bg-[#e9eaeb] text-[#717680]"
                }`}
              >
                {isDone ? (
                  <svg viewBox="0 0 16 16" fill="none" className="w-3.5 h-3.5">
                    <path d="M3 8l3.5 3.5L13 5" stroke="white" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ) : (
                  step.number
                )}
              </div>
              <span className={`text-sm whitespace-nowrap ${isActive ? "font-semibold text-[#181d27]" : "font-normal text-[#717680]"}`}>
                {step.label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div className="flex-1 mx-3 h-px bg-[#e9eaeb] relative">
                {isDone && <div className="absolute inset-0 bg-[#f97587]" />}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function InputField({ label, required, hint, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-[#181d27]">
        {label}
        {required && <span className="text-[#f97587] ml-0.5">*</span>}
      </label>
      {children}
      {hint && <p className="text-sm text-[#717680]">{hint}</p>}
    </div>
  );
}

const inputClass =
  "w-full border border-[#d5d7da] rounded-lg px-3.5 py-2.5 text-sm text-[#181d27] placeholder:text-[#717680] outline-none focus:border-[#f97587] transition-colors bg-white shadow-[0px_1px_2px_0px_rgba(10,13,18,0.05)]";

function Step1({ form, onChange }) {
  function handleNamaChange(e) {
    const nama = e.target.value;
    const slug = nama.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
    onChange({ ...form, nama, slug });
  }

  return (
    <div className="flex flex-col gap-6 p-8">
      <div className="flex flex-col gap-5">
        <div>
          <p className="text-sm font-semibold text-[#181d27]">Informasi project</p>
          <p className="text-sm text-[#535862] mt-0.5">Identitas project yang tampil di dashboard dan notifikasi.</p>
        </div>
        <div className="grid grid-cols-2 gap-6">
          <InputField label="Nama project" required>
            <input className={inputClass} placeholder="Sucor Asset Management" value={form.nama} onChange={handleNamaChange} />
          </InputField>
          <InputField label="Slug" hint="Auto-generate dari nama">
            <input className={inputClass} placeholder="sucor-asset-management" value={form.slug} onChange={(e) => onChange({ ...form, slug: e.target.value })} />
          </InputField>
        </div>
        <InputField label="Deskripsi">
          <textarea
            className={`${inputClass} resize-none h-24`}
            placeholder="Monitoring pemberitaan di media online Indonesia."
            value={form.deskripsi}
            onChange={(e) => onChange({ ...form, deskripsi: e.target.value })}
          />
        </InputField>
      </div>

      <div className="border-t border-[#e9eaeb]" />

      <div className="flex flex-col gap-5">
        <p className="text-sm font-semibold text-[#181d27]">Pengaturan dasar</p>
        <div className="grid grid-cols-2 gap-6">
          <InputField label="Bahasa konten">
            <div className="relative">
              <select className={`${inputClass} appearance-none pr-10`} value={form.bahasa} onChange={(e) => onChange({ ...form, bahasa: e.target.value })}>
                <option value="id">Bahasa Indonesia</option>
                <option value="en">English</option>
              </select>
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-[#717680]">
                <svg viewBox="0 0 20 20" fill="none" className="w-5 h-5">
                  <path d="M5 7.5l5 5 5-5" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            </div>
          </InputField>
          <InputField label="Tanggal mulai monitoring" hint="Crawler aktif mulai tanggal ini.">
            <input
              type="date"
              className={inputClass}
              value={form.tanggalMulai}
              onChange={(e) => onChange({ ...form, tanggalMulai: e.target.value })}
            />
          </InputField>
        </div>
      </div>
    </div>
  );
}

function parseExcelDate(raw) {
  if (!raw) return "";
  // Excel serial number
  if (typeof raw === "number") {
    const date = XLSX.SSF.parse_date_code(raw);
    if (date) {
      const y = date.y;
      const m = String(date.m).padStart(2, "0");
      const d = String(date.d).padStart(2, "0");
      return `${y}-${m}-${d}`;
    }
  }
  // String like "01/10/2025" (DD/MM/YYYY)
  const str = String(raw).trim();
  const match = str.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (match) return `${match[3]}-${match[2].padStart(2, "0")}-${match[1].padStart(2, "0")}`;
  // Already ISO-ish
  if (str.match(/^\d{4}-\d{2}-\d{2}/)) return str.slice(0, 10);
  return str;
}

const TONE_MAP = {
  positif: "Positive",
  positive: "Positive",
  negatif: "Negative",
  negative: "Negative",
  netral: "Neutral",
  neutral: "Neutral",
};

function col(row, ...keys) {
  for (const k of keys) {
    const found = Object.keys(row).find((rk) => rk.trim().toLowerCase() === k.toLowerCase());
    if (found && row[found] !== undefined && row[found] !== "") return String(row[found]).trim();
  }
  return "";
}

function parseSheet(worksheet, kategori) {
  const rows = XLSX.utils.sheet_to_json(worksheet, { defval: "" });
  return rows
    .filter((row) => col(row, "headline"))
    .map((row, i) => {
      const toneRaw = col(row, "tone").toLowerCase();
      const sentimen = TONE_MAP[toneRaw] || "Neutral";
      const link = col(row, "link") || col(row, "url");
      return {
        id: `import-${Date.now()}-${i}`,
        judul: col(row, "headline"),
        sumber: col(row, "media"),
        tanggal: parseExcelDate(col(row, "tanggal")),
        summary: col(row, "summary"),
        jenis: col(row, "jenis"),
        scope: col(row, "scope"),
        mainframe: col(row, "mainframe"),
        topik: col(row, "topik"),
        sentimen,
        url: link || null,
        kategori,
        approvedAt: new Date().toISOString(),
      };
    });
}

function Step2({ importData, onImport }) {
  const fileRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  function processFile(file) {
    if (!file) return;
    const ext = file.name.split(".").pop().toLowerCase();
    if (!["xlsx", "xls", "csv"].includes(ext)) {
      setError("Format tidak didukung. Gunakan file Excel (.xlsx/.xls) atau CSV.");
      return;
    }
    setLoading(true);
    setError(null);

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: "array", cellDates: false });

        const allArticles = [];
        const summary = [];

        for (const sheetName of workbook.SheetNames) {
          const upper = sheetName.toUpperCase().trim();
          const kategori = SHEET_MAP[upper];
          if (!kategori) continue; // skip Sosmed, Instagram, etc.

          const ws = workbook.Sheets[sheetName];
          const articles = parseSheet(ws, kategori);
          allArticles.push(...articles);
          summary.push({ sheet: sheetName, kategori, count: articles.length });
        }

        onImport({ articles: allArticles, summary, fileName: file.name });
      } catch (err) {
        setError("Gagal membaca file. Pastikan format kolom sesuai.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    reader.readAsArrayBuffer(file);
  }

  function handleDrop(e) {
    e.preventDefault();
    setDragOver(false);
    processFile(e.dataTransfer.files[0]);
  }

  const KATEGORI_COLORS = {
    Internal: "bg-[#eff8ff] text-[#175cd3]",
    Industri: "bg-[#f4f3ff] text-[#5925dc]",
    Kompetitor: "bg-[#fff0f2] text-[#f97587]",
    SOV: "bg-[#ecfdf3] text-[#027a48]",
  };

  return (
    <div className="flex flex-col gap-5 p-8">
      

     

      {/* Drop zone */}
      {!importData && (
        <div
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-xl p-10 flex flex-col items-center justify-center gap-3 text-center transition-colors ${
            dragOver ? "border-[#f97587] bg-[#fff5f6]" : "border-[#e9eaeb] bg-white"
          }`}
        >
          {loading ? (
            <svg className="animate-spin w-8 h-8 text-[#f97587]" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth={2.5} strokeOpacity={0.2} />
              <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" />
            </svg>
          ) : (
            <>
              <svg viewBox="0 0 40 40" fill="none" className="w-10 h-10 text-[#a4a7ae]">
                <path d="M20 27V13M13 20l7-7 7 7" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
                <path d="M8 30a6 6 0 01-.17-12A8 8 0 1128 17.26 5 5 0 0132 27" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" />
              </svg>
              <div>
                <p className="text-sm font-medium text-[#181d27]">Upload file atau drag & drop</p>
                <p className="text-xs text-[#717680] mt-1">Excel (.xlsx / .xls) hingga 10MB</p>
              </div>
              <button
                onClick={() => fileRef.current?.click()}
                className="mt-1 text-sm font-semibold text-[#f97587] hover:underline"
              >
                Browse file
              </button>
              <input ref={fileRef} type="file" accept=".xlsx,.xls,.csv" className="hidden" onChange={(e) => processFile(e.target.files[0])} />
            </>
          )}
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="flex items-start gap-2 bg-[#fef3f2] border border-[#fca49a] rounded-lg px-4 py-3 text-sm text-[#b42318]">
          <svg viewBox="0 0 20 20" fill="none" className="w-4 h-4 shrink-0 mt-0.5">
            <path d="M10 6v4M10 14h.01M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
          </svg>
          {error}
        </div>
      )}

      {/* Result summary */}
      {importData && (
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <svg viewBox="0 0 20 20" fill="none" className="w-4 h-4 text-[#027a48]">
                <path d="M7 10l2.5 2.5L13 7M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span className="text-sm font-semibold text-[#181d27]">{importData.fileName}</span>
              <span className="text-sm text-[#717680]">— {importData.articles.length} artikel berhasil dibaca</span>
            </div>
            <button onClick={() => { onImport(null); fileRef.current && (fileRef.current.value = ""); }} className="text-xs text-[#717680] hover:text-[#b42318] transition-colors">
              Ganti file
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {importData.summary.map(({ sheet, kategori, count }) => (
              <div key={sheet} className="bg-white border border-[#e9eaeb] rounded-lg px-4 py-3 flex items-center justify-between">
                <div>
                  <p className="text-xs text-[#717680]">{sheet}</p>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium mt-1 inline-block ${KATEGORI_COLORS[kategori]}`}>
                    {kategori}
                  </span>
                </div>
                <p className="text-2xl font-bold text-[#181d27]">{count}</p>
              </div>
            ))}
          </div>

          {/* Preview tabel */}
          <div className="border border-[#e9eaeb] rounded-lg overflow-hidden">
            <div className="px-4 py-2.5 bg-[#f8f8f8] border-b border-[#e9eaeb]">
              <p className="text-xs font-semibold text-[#535862]">Preview 5 artikel pertama</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-[#e9eaeb]">
                    {["Tanggal", "Media", "Headline", "Kategori"].map((h) => (
                      <th key={h} className="px-3 py-2 text-left font-medium text-[#535862] whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {importData.articles.slice(0, 5).map((a) => (
                    <tr key={a.id} className="border-b border-[#e9eaeb] last:border-0">
                      <td className="px-3 py-2 text-[#535862] whitespace-nowrap">{a.tanggal || "—"}</td>
                      <td className="px-3 py-2 text-[#535862] whitespace-nowrap">{a.sumber || "—"}</td>
                      <td className="px-3 py-2 text-[#181d27] max-w-60">
                        <p className="line-clamp-1">{a.judul}</p>
                      </td>
                      <td className="px-3 py-2">
                        <span className={`px-1.5 py-0.5 rounded-full font-medium ${KATEGORI_COLORS[a.kategori]}`}>{a.kategori}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {!importData && !loading && (
        <p className="text-sm text-[#717680] text-center">Atau lewati langkah ini jika belum ada data.</p>
      )}
    </div>
  );
}

function Step3({ form, onChange }) {
  return (
    <div className="flex flex-col gap-6 p-8">
      <div>
        <p className="text-sm font-semibold text-[#181d27]">Keyword & crawler</p>
        <p className="text-sm text-[#535862] mt-0.5">Tentukan kata kunci yang akan dipantau crawler.</p>
      </div>
      <div className="flex flex-col gap-3">
        <label className="text-sm font-medium text-[#181d27]">Keywords</label>
        <textarea
          className="w-full border border-[#d5d7da] rounded-lg px-3.5 py-2.5 text-sm placeholder:text-[#717680] outline-none focus:border-[#f97587] transition-colors bg-white shadow-[0px_1px_2px_0px_rgba(10,13,18,0.05)] resize-none h-28"
          placeholder="Pisahkan keyword dengan koma. Contoh: BEI, IDX, bursa efek"
          value={form.keywordsRaw || ""}
          onChange={(e) => onChange({ ...form, keywordsRaw: e.target.value })}
        />
        <p className="text-sm text-[#717680]">Pisahkan dengan koma untuk multiple keyword.</p>
      </div>
    </div>
  );
}

function Step4() {
  return (
    <div className="flex flex-col gap-6 p-8">
      <div>
        <p className="text-sm font-semibold text-[#181d27]">Modul & assign user</p>
        <p className="text-sm text-[#535862] mt-0.5">Pilih modul yang aktif dan assign user ke project ini.</p>
      </div>
      <div className="flex flex-col gap-4">
        {["Artikel", "Media Sosial", "Review Queue", "Rangkuman Harian"].map((modul) => (
          <label key={modul} className="flex items-center gap-3 cursor-pointer">
            <input type="checkbox" defaultChecked className="w-4 h-4 accent-[#f97587]" />
            <span className="text-sm font-medium text-[#181d27]">{modul}</span>
          </label>
        ))}
      </div>
    </div>
  );
}

const INITIAL_FORM = {
  nama: "",
  slug: "",
  deskripsi: "",
  bahasa: "id",
  tanggalMulai: new Date().toISOString().split("T")[0],
  keywordsRaw: "",
};

export default function TambahProyekWizard({ onClose, onSave }) {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState(INITIAL_FORM);
  const [importData, setImportData] = useState(null);

  const totalSteps = STEPS.length;
  const isLast = step === totalSteps;

  function handleLanjut() {
    if (isLast) {
      const keywords = (form.keywordsRaw || "")
        .split(",")
        .map((k) => k.trim())
        .filter(Boolean);
      onSave(form, keywords, importData?.articles || []);
    } else {
      setStep((s) => s + 1);
    }
  }

  function handleBack() {
    if (step > 1) setStep((s) => s - 1);
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-6">
      <div className="bg-white rounded-xl w-full max-w-3xl shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-8 py-4 border-b border-[#e9eaeb]">
          <p className="text-base font-semibold text-[#181d27]">Tambah project baru</p>
          <button onClick={onClose} className="text-sm font-semibold text-[#535862] hover:text-[#181d27] transition-colors border border-[#e9eaeb] px-3 py-1.5 rounded-lg">
            Batal
          </button>
        </div>

        <StepIndicator currentStep={step} />

        <div className="overflow-y-auto max-h-[60vh]">
          {step === 1 && <Step1 form={form} onChange={setForm} />}
          {step === 2 && <Step2 importData={importData} onImport={setImportData} />}
          {step === 3 && <Step3 form={form} onChange={setForm} />}
          {step === 4 && <Step4 />}
        </div>

        <div className="flex items-center justify-between px-8 py-4 border-t border-[#e9eaeb]">
          <p className="text-sm font-medium text-[#535862]">Step {step} dari {totalSteps}</p>
          <div className="flex items-center gap-3">
            {step > 1 && (
              <button onClick={handleBack} className="px-4 py-2 rounded-lg border border-[#e9eaeb] text-sm font-semibold text-[#535862] hover:bg-[#fafafa] transition-colors">
                Kembali
              </button>
            )}
            <button
              onClick={handleLanjut}
              disabled={step === 1 && !form.nama.trim()}
              className="px-4 py-2 rounded-lg bg-[#f97587] hover:bg-[#e55a6e] disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-semibold transition-colors"
            >
              {isLast ? "Simpan" : "Lanjut"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
