import {
  mockProyek,
  mockArtikel,
  mockReviewQueue,
  mockMediaSosial,
  mockRangkumanHarian,
  mockLaporan,
  mockPengguna,
  mockDashboardStats,
} from "./mockData";

const DATA_VERSION = "v2-seed-bei-prabowo-luhut";
const VERSION_KEY = "mm_data_version";

const KEYS = {
  proyek: "mm_proyek",
  artikel: "mm_artikel",
  reviewQueue: "mm_review_queue",
  mediaSosial: "mm_media_sosial",
  rangkumanHarian: "mm_rangkuman_harian",
  laporan: "mm_laporan",
  pengguna: "mm_pengguna",
  pengaturan: "mm_pengaturan",
};

const defaultPengaturan = {
  organisasi: "PT Media Monitor Indonesia",
  email: "admin@medmon.id",
  notifikasiEmail: true,
  notifikasiSentimen: true,
  ambangNegatif: 30,
  retensiData: 90,
  bahasa: "id",
  timezone: "Asia/Jakarta",
};

let _versionChecked = false;
function ensureVersion() {
  if (_versionChecked || typeof window === "undefined") return;
  _versionChecked = true;
  if (localStorage.getItem(VERSION_KEY) !== DATA_VERSION) {
    Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
    Object.keys(localStorage)
      .filter((k) => k.startsWith("mm_scrape_") || k.startsWith("mm_approved_"))
      .forEach((k) => localStorage.removeItem(k));
    localStorage.setItem(VERSION_KEY, DATA_VERSION);
  }
}

function init(key, defaultData) {
  if (typeof window === "undefined") return defaultData;
  ensureVersion();
  const stored = localStorage.getItem(key);
  if (!stored) {
    localStorage.setItem(key, JSON.stringify(defaultData));
    return defaultData;
  }
  return JSON.parse(stored);
}

function get(key, defaultData) {
  return init(key, defaultData);
}

function set(key, data) {
  if (typeof window === "undefined") return;
  localStorage.setItem(key, JSON.stringify(data));
}

export const storage = {
  getProyek: () => get(KEYS.proyek, mockProyek),
  setProyek: (data) => set(KEYS.proyek, data),

  getArtikel: () => get(KEYS.artikel, mockArtikel),
  setArtikel: (data) => set(KEYS.artikel, data),

  getReviewQueue: () => get(KEYS.reviewQueue, mockReviewQueue),
  setReviewQueue: (data) => set(KEYS.reviewQueue, data),

  getMediaSosial: () => get(KEYS.mediaSosial, mockMediaSosial),
  setMediaSosial: (data) => set(KEYS.mediaSosial, data),

  getRangkumanHarian: () => get(KEYS.rangkumanHarian, mockRangkumanHarian),
  setRangkumanHarian: (data) => set(KEYS.rangkumanHarian, data),

  getLaporan: () => get(KEYS.laporan, mockLaporan),
  setLaporan: (data) => set(KEYS.laporan, data),

  getPengguna: () => get(KEYS.pengguna, mockPengguna),
  setPengguna: (data) => set(KEYS.pengguna, data),

  getPengaturan: () => get(KEYS.pengaturan, defaultPengaturan),
  setPengaturan: (data) => set(KEYS.pengaturan, data),

  getDashboardStats: () => mockDashboardStats,

  // Per-project keywords
  getKeywords: (projectId) => {
    if (typeof window === "undefined") return [];
    const stored = localStorage.getItem(`mm_keywords_${projectId}`);
    if (stored) return JSON.parse(stored);
    // Seed from project's keywords string array
    const projects = storage.getProyek();
    const project = projects.find((p) => String(p.id) === String(projectId));
    if (project?.keywords?.length) {
      const seeded = project.keywords.map((kw, i) => ({
        id: i + 1,
        keyword: kw,
        tipe: "Exact",
        artikel30: 0,
        status: "aktif",
      }));
      localStorage.setItem(`mm_keywords_${projectId}`, JSON.stringify(seeded));
      return seeded;
    }
    return [];
  },
  setKeywords: (projectId, keywords) => {
    if (typeof window === "undefined") return;
    localStorage.setItem(`mm_keywords_${projectId}`, JSON.stringify(keywords));
  },

  // Per-project sosmed posts
  getSosmedPosts: (projectId) => {
    if (typeof window === "undefined") return [];
    const stored = localStorage.getItem(`mm_sosmed_${projectId}`);
    return stored ? JSON.parse(stored) : [];
  },
  setSosmedPosts: (projectId, data) => {
    if (typeof window === "undefined") return;
    localStorage.setItem(`mm_sosmed_${projectId}`, JSON.stringify(data));
  },

  // Per-project scrape results
  getScrapeResults: (projectId) => {
    if (typeof window === "undefined") return [];
    const stored = localStorage.getItem(`mm_scrape_${projectId}`);
    return stored ? JSON.parse(stored) : [];
  },
  setScrapeResults: (projectId, data) => {
    if (typeof window === "undefined") return;
    localStorage.setItem(`mm_scrape_${projectId}`, JSON.stringify(data));
  },

  // Per-project approved articles
  getApprovedArticles: (projectId) => {
    if (typeof window === "undefined") return [];
    const stored = localStorage.getItem(`mm_approved_${projectId}`);
    return stored ? JSON.parse(stored) : [];
  },
  addApprovedArticle: (projectId, article) => {
    if (typeof window === "undefined") return;
    const existing = storage.getApprovedArticles(projectId);
    existing.push({ ...article, approvedAt: new Date().toISOString() });
    localStorage.setItem(`mm_approved_${projectId}`, JSON.stringify(existing));
  },

  resetAll: () => {
    Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
    // Also clear scrape results and approved articles
    if (typeof window !== "undefined") {
      Object.keys(localStorage)
        .filter((k) => k.startsWith("mm_scrape_") || k.startsWith("mm_approved_") || k.startsWith("mm_keywords_"))
        .forEach((k) => localStorage.removeItem(k));
    }
  },
};
