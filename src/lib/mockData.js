export const mockProyek = [
  { id: 1, nama: "Bursa Efek Indonesia", keywords: ["BEI", "bursa efek", "IDX", "saham"], status: "aktif", jumlahArtikel: 0, dibuat: "2026-01-01" },
  { id: 2, nama: "Prabowo Subianto", keywords: ["Prabowo", "presiden Prabowo"], status: "aktif", jumlahArtikel: 0, dibuat: "2026-01-01" },
  { id: 3, nama: "Luhut Binsar Pandjaitan", keywords: ["Luhut", "LBP", "Menko Marves"], status: "aktif", jumlahArtikel: 0, dibuat: "2026-01-01" },
];

export const mockArtikel = [
  { id: 1, judul: "Rupiah Menguat terhadap Dolar AS di Pembukaan Pasar", sumber: "Kompas.com", sentimen: "positif", kategori: "Ekonomi", tanggal: "2026-04-03", status: "dipublikasi", proyek: "Ekonomi Nasional" },
  { id: 2, judul: "Banjir Bandang Terjang Wilayah Jawa Tengah, Ribuan Warga Mengungsi", sumber: "Detik.com", sentimen: "negatif", kategori: "Bencana", tanggal: "2026-04-03", status: "dipublikasi", proyek: "Isu Lingkungan" },
  { id: 3, judul: "Pemerintah Percepat Pembangunan Jalan Tol IKN Tahap 2", sumber: "Tempo.co", sentimen: "positif", kategori: "Infrastruktur", tanggal: "2026-04-03", status: "review", proyek: "Infrastruktur IKN" },
  { id: 4, judul: "KPK Tetapkan Tersangka Baru dalam Kasus Korupsi Dana Desa", sumber: "CNN Indonesia", sentimen: "negatif", kategori: "Hukum", tanggal: "2026-04-02", status: "dipublikasi", proyek: "Pemilu 2024" },
  { id: 5, judul: "BI Pertahankan Suku Bunga Acuan di Level 6,25%", sumber: "Bisnis.com", sentimen: "netral", kategori: "Ekonomi", tanggal: "2026-04-02", status: "dipublikasi", proyek: "Ekonomi Nasional" },
  { id: 6, judul: "Startup Lokal Berhasil Raih Pendanaan Seri B Rp 500 Miliar", sumber: "Katadata.co.id", sentimen: "positif", kategori: "Teknologi", tanggal: "2026-04-02", status: "dipublikasi", proyek: "Teknologi & Startup" },
  { id: 7, judul: "Kualitas Udara Jakarta Masuk Kategori Tidak Sehat", sumber: "Republika.co.id", sentimen: "negatif", kategori: "Lingkungan", tanggal: "2026-04-01", status: "dipublikasi", proyek: "Isu Lingkungan" },
  { id: 8, judul: "Presiden Resmikan RS Vertikal di 4 Kota Besar", sumber: "Antara.com", sentimen: "positif", kategori: "Kesehatan", tanggal: "2026-04-01", status: "dipublikasi", proyek: "Kesehatan Publik" },
  { id: 9, judul: "Harga BBM Subsidi Dikabarkan Akan Naik Bulan Depan", sumber: "CNBC Indonesia", sentimen: "negatif", kategori: "Ekonomi", tanggal: "2026-04-01", status: "review", proyek: "Ekonomi Nasional" },
  { id: 10, judul: "Program Beasiswa LPDP Buka Kuota Lebih Besar Tahun Ini", sumber: "Tribunnews.com", sentimen: "positif", kategori: "Pendidikan", tanggal: "2026-03-31", status: "dipublikasi", proyek: "Pemilu 2024" },
  { id: 11, judul: "Investasi Asing di Sektor Manufaktur Meningkat 18%", sumber: "Kontan.co.id", sentimen: "positif", kategori: "Ekonomi", tanggal: "2026-03-31", status: "dipublikasi", proyek: "Ekonomi Nasional" },
  { id: 12, judul: "Gempa 5,8 SR Guncang NTB, Tidak Ada Korban Jiwa", sumber: "Okezone.com", sentimen: "netral", kategori: "Bencana", tanggal: "2026-03-30", status: "dipublikasi", proyek: "Isu Lingkungan" },
];

export const mockReviewQueue = [
  { id: 1, judul: "Pemerintah Percepat Pembangunan Jalan Tol IKN Tahap 2", sumber: "Tempo.co", tanggal: "2026-04-03", alasan: "Verifikasi fakta", prioritas: "tinggi", analis: "Budi Santoso" },
  { id: 2, judul: "Harga BBM Subsidi Dikabarkan Akan Naik Bulan Depan", sumber: "CNBC Indonesia", tanggal: "2026-04-01", alasan: "Sentimen ambigu", prioritas: "sedang", analis: "Siti Rahayu" },
  { id: 3, judul: "Kabar Merger Dua Bank BUMN Beredar di Medsos", sumber: "Twitter/X", tanggal: "2026-04-03", alasan: "Sumber tidak terverifikasi", prioritas: "tinggi", analis: "Ahmad Fauzi" },
  { id: 4, judul: "Demo Buruh Tolak Kenaikan Iuran BPJS", sumber: "Suara.com", tanggal: "2026-04-02", alasan: "Duplikasi konten", prioritas: "rendah", analis: "Dewi Lestari" },
  { id: 5, judul: "Viral: Video Pejabat Daerah Pesta Mewah Saat Rakyat Susah", sumber: "TikTok", tanggal: "2026-04-03", alasan: "Verifikasi fakta", prioritas: "tinggi", analis: "Budi Santoso" },
];

export const mockMediaSosial = [
  { id: 1, platform: "Twitter/X", konten: "Rupiah makin menguat! Harapan ekonomi Indonesia terus tumbuh 💪 #EkonomiIndonesia", engagement: { likes: 1243, retweet: 456, komentar: 89 }, sentimen: "positif", tanggal: "2026-04-03", akun: "@beritaekonomi_id" },
  { id: 2, platform: "Instagram", konten: "Banjir bandang melanda Jawa Tengah. Yuk bantu korban banjir! Link donasi di bio 🙏", engagement: { likes: 8923, retweet: 0, komentar: 1245 }, sentimen: "negatif", tanggal: "2026-04-03", akun: "@bantusesamaid" },
  { id: 3, platform: "Facebook", konten: "Kabar baik! Pemerintah akhirnya percepat pembangunan IKN. Kapan selesai ya?", engagement: { likes: 567, retweet: 0, komentar: 234 }, sentimen: "netral", tanggal: "2026-04-03", akun: "Berita Nusantara" },
  { id: 4, platform: "Twitter/X", konten: "KPK harus tegas! Koruptor harus dihukum berat. #AntiKorupsi #KPK", engagement: { likes: 4521, retweet: 2341, komentar: 567 }, sentimen: "negatif", tanggal: "2026-04-02", akun: "@gerakananti_korupsi" },
  { id: 5, platform: "YouTube", konten: "Review Startup Indonesia yang Raih Pendanaan Rp 500 Miliar | Analisis Mendalam", engagement: { likes: 12456, retweet: 0, komentar: 1890 }, sentimen: "positif", tanggal: "2026-04-02", akun: "TechInsider ID" },
  { id: 6, platform: "TikTok", konten: "Kondisi udara Jakarta hari ini bikin sesak napas 😷 #UdaraJakarta #Polusi", engagement: { likes: 34567, retweet: 0, komentar: 4321 }, sentimen: "negatif", tanggal: "2026-04-01", akun: "@jakartapolusi" },
  { id: 7, platform: "Instagram", konten: "Alhamdulillah! RS baru diresmikan Presiden. Semoga pelayanan kesehatan makin baik 🏥", engagement: { likes: 5678, retweet: 0, komentar: 432 }, sentimen: "positif", tanggal: "2026-04-01", akun: "@kesehatankita.id" },
];

export const mockRangkumanHarian = [
  {
    tanggal: "2026-04-03",
    totalArtikel: 47,
    sentimen: { positif: 21, negatif: 16, netral: 10 },
    topTopik: ["Ekonomi", "Bencana Alam", "Infrastruktur IKN", "Hukum"],
    headline: "Rupiah menguat dan pembangunan IKN jadi sorotan utama hari ini",
    ringkasan: "Hari ini diwarnai oleh berita positif penguatan nilai tukar rupiah dan akselerasi pembangunan IKN. Di sisi lain, banjir bandang di Jawa Tengah mendominasi berita negatif. KPK juga menetapkan tersangka baru terkait kasus korupsi.",
    trenSentimen: [
      { jam: "06:00", positif: 2, negatif: 1, netral: 1 },
      { jam: "08:00", positif: 4, negatif: 3, netral: 2 },
      { jam: "10:00", positif: 6, negatif: 5, netral: 3 },
      { jam: "12:00", positif: 10, negatif: 8, netral: 5 },
      { jam: "14:00", positif: 15, negatif: 11, netral: 7 },
      { jam: "16:00", positif: 18, negatif: 14, netral: 9 },
      { jam: "18:00", positif: 21, negatif: 16, netral: 10 },
    ],
  },
  {
    tanggal: "2026-04-02",
    totalArtikel: 52,
    sentimen: { positif: 24, negatif: 18, netral: 10 },
    topTopik: ["Hukum", "Ekonomi", "Teknologi", "Lingkungan"],
    headline: "KPK dan startup menjadi topik paling banyak dibicarakan",
    ringkasan: "Penetapan tersangka baru oleh KPK mendominasi pemberitaan. Sementara itu berita startup lokal yang berhasil meraih pendanaan besar memberi sentuhan positif.",
    trenSentimen: [],
  },
  {
    tanggal: "2026-04-01",
    totalArtikel: 39,
    sentimen: { positif: 18, negatif: 14, netral: 7 },
    topTopik: ["Lingkungan", "Kesehatan", "Ekonomi", "Bencana"],
    headline: "Polusi udara Jakarta dan peresmian RS vertikal jadi headline",
    ringkasan: "Kualitas udara Jakarta yang memburuk mendapat perhatian luas. Namun kabar baik datang dari peresmian RS vertikal oleh Presiden di 4 kota besar.",
    trenSentimen: [],
  },
];

export const mockLaporan = [
  { id: 1, judul: "Laporan Sentimen Bulanan - Maret 2026", tipe: "bulanan", tanggal: "2026-04-01", status: "selesai", ukuran: "2.4 MB" },
  { id: 2, judul: "Analisis Media Sosial - Q1 2026", tipe: "kuartalan", tanggal: "2026-04-01", status: "selesai", ukuran: "5.8 MB" },
  { id: 3, judul: "Laporan Harian - 3 April 2026", tipe: "harian", tanggal: "2026-04-03", status: "proses", ukuran: "-" },
  { id: 4, judul: "Tren Topik Mingguan - Pekan ke-13", tipe: "mingguan", tanggal: "2026-03-31", status: "selesai", ukuran: "1.2 MB" },
  { id: 5, judul: "Laporan Sentimen Bulanan - Februari 2026", tipe: "bulanan", tanggal: "2026-03-01", status: "selesai", ukuran: "2.1 MB" },
  { id: 6, judul: "Laporan Khusus: Pemilu 2024 - Ringkasan", tipe: "khusus", tanggal: "2026-02-15", status: "selesai", ukuran: "8.3 MB" },
];

export const mockPengguna = [
  { id: 1, nama: "Budi Santoso", email: "budi@medmon.id", peran: "Admin", status: "aktif", terakhirLogin: "2026-04-03" },
  { id: 2, nama: "Siti Rahayu", email: "siti@medmon.id", peran: "Analis", status: "aktif", terakhirLogin: "2026-04-03" },
  { id: 3, nama: "Ahmad Fauzi", email: "ahmad@medmon.id", peran: "Analis", status: "aktif", terakhirLogin: "2026-04-02" },
  { id: 4, nama: "Dewi Lestari", email: "dewi@medmon.id", peran: "Viewer", status: "aktif", terakhirLogin: "2026-04-01" },
  { id: 5, nama: "Reza Pratama", email: "reza@medmon.id", peran: "Analis", status: "nonaktif", terakhirLogin: "2026-03-20" },
  { id: 6, nama: "Maya Indah", email: "maya@medmon.id", peran: "Viewer", status: "aktif", terakhirLogin: "2026-04-03" },
];

export const mockDashboardStats = {
  totalArtikelHariIni: 47,
  totalArtikelMingguIni: 312,
  proyekAktif: 4,
  reviewMenunggu: 5,
  sentimenHariIni: { positif: 21, negatif: 16, netral: 10 },
  trendArtikel: [
    { hari: "Sen", jumlah: 38 },
    { hari: "Sel", jumlah: 45 },
    { hari: "Rab", jumlah: 52 },
    { hari: "Kam", jumlah: 41 },
    { hari: "Jum", jumlah: 39 },
    { hari: "Sab", jumlah: 28 },
    { hari: "Min", jumlah: 47 },
  ],
  topSumber: [
    { nama: "Kompas.com", jumlah: 89 },
    { nama: "Detik.com", jumlah: 76 },
    { nama: "Tempo.co", jumlah: 54 },
    { nama: "CNN Indonesia", jumlah: 48 },
    { nama: "CNBC Indonesia", jumlah: 45 },
  ],
};
