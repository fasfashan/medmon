# PRD — Media Monitoring Platform
**Versi:** 1.0  
**Tanggal:** April 2026  
**Status:** Draft — Prototype

> **Catatan Prototype:** Dokumen ini mendeskripsikan fitur sebagaimana berjalan di versi prototype saat ini. Bagian yang masih dilakukan secara manual di prototype (dan akan diotomatisasi di versi production) ditandai dengan label **[PROTOTYPE]**.

---

## 1. Latar Belakang & Tujuan Produk

Platform ini adalah alat bantu kerja untuk tim **media monitoring** yang mengelola pemberitaan klien di media online. Tim analis menggunakan platform ini untuk mengumpulkan artikel dari berbagai sumber, mengklasifikasikannya, dan menyajikan laporan yang siap dikonsumsi klien.

Alur kerja utamanya adalah:
1. Artikel dikumpulkan (via crawler otomatis atau import manual)
2. Artikel masuk ke antrian review
3. Analis me-review, memberi label, dan menyetujui atau menolak artikel
4. Artikel yang disetujui masuk ke database per klien, terkategori, dan siap dilaporkan

Platform ini difokuskan pada empat modul inti: **Dashboard**, **Proyek**, **Artikel**, dan **Review Queue**.

---

## 2. Pengguna & Peran

| Peran | Deskripsi |
|---|---|
| **Admin** | Mengelola proyek, user, dan seluruh konfigurasi |
| **Analis** | Me-review artikel dan menentukan klasifikasi |
| **Viewer** | Melihat hasil artikel dan laporan (read-only) |

---

## 3. Modul Dashboard

### 3.1 Tujuan
Dashboard adalah halaman pertama yang dilihat pengguna saat login. Fungsinya adalah memberikan gambaran cepat tentang kondisi seluruh proyek yang sedang berjalan — seberapa banyak artikel yang sudah diproses, berapa yang masih menunggu review, dan apakah ada proyek yang bermasalah.

### 3.2 Metrik Utama (Kartu Ringkasan)

Tiga kartu ditampilkan di bagian atas halaman, masing-masing merangkum satu aspek penting:

| Kartu | Konten | Keterangan |
|---|---|---|
| **Proyek Aktif** | Jumlah proyek dengan status Live | Ditampilkan bersama total seluruh proyek |
| **Total Artikel** | Total artikel yang sudah diverifikasi (approved) | Ditampilkan dengan indikator tren naik jika ada data |
| **Review Queue** | Total artikel yang menunggu review di seluruh proyek | Angka ini menjadi acuan prioritas kerja analis |

### 3.3 Tabel Status Crawler Per Proyek

Tabel ini menampilkan ringkasan aktivitas tiap proyek secara bersamaan, dengan kolom:

- **Nama Proyek** — Dapat diklik, langsung menuju halaman detail proyek
- **Status** — Badge *Live* (hijau) jika crawler aktif, *Pause* (kuning) jika dinonaktifkan
- **Total Artikel** — Jumlah artikel yang sudah disetujui di proyek tersebut
- **Hari Ini** — Jumlah artikel baru yang disetujui pada hari yang sama

Tabel ini membantu admin dan analis melihat sekaligus proyek mana yang aktif dan mana yang stagnan tanpa harus membuka satu per satu.

### 3.4 Panel Review Queue

Di sisi kanan dashboard, panel ini menampilkan daftar proyek yang saat ini memiliki artikel pending, disertai jumlahnya. Panel ini adalah shortcut langsung bagi analis untuk mulai bekerja. Jika total pending di atas nol, muncul banner peringatan dengan jumlah total artikel yang menunggu review.

### 3.5 Behavior

- Seluruh data di dashboard bersifat real-time, membaca langsung dari data terkini
- Klik nama proyek di tabel atau di panel review queue langsung membawa pengguna ke halaman yang relevan

---

## 4. Modul Proyek

Modul Proyek adalah jantung dari platform ini. Setiap klien memiliki satu atau lebih proyek. Semua aktivitas — crawling, review, dan pelaporan — berputar di sekitar proyek.

### 4.1 Halaman Daftar Proyek

#### Tujuan
Menampilkan semua proyek yang ada dalam satu tampilan, dengan kemampuan mencari dan membuat proyek baru.

#### Fitur

**Pencarian**
- Search box dengan real-time filtering berdasarkan nama proyek
- Hasil filter langsung muncul tanpa perlu klik tombol

**Tabel Proyek**
Setiap proyek ditampilkan sebagai satu baris tabel dengan informasi:

| Kolom | Keterangan |
|---|---|
| Nama Proyek | Nama proyek/klien |
| Status | Live atau Pause |
| Last Crawl | Waktu terakhir crawler berjalan |
| Artikel | Total artikel yang sudah diapprove |
| Keyword | Jumlah keyword yang aktif dipantau |
| Aksi | Tombol hapus proyek |

- Seluruh baris dapat diklik untuk masuk ke detail proyek
- Tombol hapus (ikon trash) hanya menghapus proyek, tidak otomatis menghapus artikel yang sudah ada

**Tambah Proyek**
- Tombol "Tambah Proyek" membuka wizard multi-langkah

---

### 4.2 Wizard Tambah Proyek (4 Langkah)

Wizard ini memandu pengguna membuat proyek baru secara terstruktur. Proses dapat dibatalkan kapan saja. Pengguna bisa maju ke langkah berikutnya atau kembali ke langkah sebelumnya.

---

#### Langkah 1: Info Dasar

Mengisi identitas proyek.

| Field | Tipe | Keterangan |
|---|---|---|
| Nama Proyek | Teks (wajib) | Nama yang akan tampil di seluruh platform |
| Slug | Teks (auto-generate) | Dibuat otomatis dari nama, bisa diedit manual |
| Deskripsi | Textarea | Deskripsi singkat tujuan monitoring proyek ini |
| Bahasa Konten | Dropdown | Bahasa Indonesia atau Inggris |
| Tanggal Mulai | Date picker | Tanggal crawler mulai aktif, default hari ini |

Slug di-generate otomatis: nama diubah ke huruf kecil, spasi diganti tanda hubung, karakter khusus dihapus. Pengguna tetap bisa mengubahnya secara manual.

Tombol "Lanjut" hanya aktif jika nama proyek sudah diisi.

---

#### Langkah 2: Import Data

Langkah opsional untuk mengimpor data historis dari file Excel sebelum proyek mulai menggunakan crawler.

**Format File yang Didukung**
- Excel (.xlsx, .xls)
- Maksimal 10MB

**Cara Upload**
- Drag & drop file ke area yang disediakan
- Atau klik "Browse file" untuk memilih file secara manual

**Struktur File Excel yang Diharapkan**

File Excel harus memiliki sheet dengan nama yang spesifik. Setiap sheet akan dipetakan ke kategori artikel yang berbeda:

| Nama Sheet di Excel | Kategori Artikel |
|---|---|
| MEDMON | Internal |
| INDUSTRI | Industri |
| KOMPETITOR | Kompetitor |
| SHARE OF VOICE | SOV |

Sheet dengan nama lain (misalnya Sosmed, Instagram) akan diabaikan.

**Kolom yang Harus Ada di Setiap Sheet**

| Kolom | Dipetakan ke Field | Keterangan |
|---|---|---|
| HEADLINE | Judul Artikel | Wajib ada, baris tanpa headline diabaikan |
| MEDIA | Nama Media/Sumber | Nama media yang menerbitkan |
| TANGGAL | Tanggal Terbit | Mendukung format DD/MM/YYYY dan ISO |
| TONE | Sentimen | Positif → Positive, Negatif → Negative, Netral → Neutral |
| LINK / URL | URL Artikel | Link ke artikel asli |
| SUMMARY | Ringkasan | Isi ringkasan artikel |
| JENIS | Jenis Media | Online, Cetak, dll |
| SCOPE | Lingkup | Nasional, Internasional, dll |
| MAINFRAME | Mainframe | Bingkai utama berita |
| TOPIK | Topik | Topik spesifik artikel |

**Pratinjau Setelah Upload**

Setelah file berhasil diproses, pengguna melihat:
- Nama file yang diupload
- Total artikel yang berhasil dibaca
- Ringkasan per sheet: nama sheet, kategori yang dipetakan, jumlah artikel
- Tabel pratinjau 5 artikel pertama (Tanggal, Media, Headline, Kategori)

Pengguna bisa mengganti file jika ingin mengulang proses import.

Langkah ini bisa dilewati jika belum ada data historis.

---

#### Langkah 3: Keyword & Crawler

Menentukan kata kunci yang akan dipantau oleh crawler secara otomatis.

| Field | Keterangan |
|---|---|
| Keywords | Daftar kata kunci, dipisahkan koma |

Contoh: `BEI, IDX, bursa efek, IHSG`

Keyword ini digunakan crawler untuk mencari artikel baru yang relevan dari berbagai sumber berita.

---

#### Langkah 4: Modul & Assign User

Memilih modul mana saja yang aktif untuk proyek ini. Secara default semua modul diaktifkan:

- Artikel
- Media Sosial
- Review Queue
- Rangkuman Harian

---

### 4.3 Halaman Detail Proyek

Setelah masuk ke sebuah proyek, pengguna melihat detail lengkap dan dapat mengelola konfigurasi proyek tersebut.

#### Panel Scraping **[PROTOTYPE]**

Di bagian paling atas halaman detail proyek, terdapat panel untuk menjalankan scraping secara manual. Pengguna memasukkan keyword dan menekan tombol **"Mulai Scraping"** untuk memulai proses pengambilan artikel dari Google News RSS Feed.

Hasil scraping langsung masuk ke review queue proyek ini, dengan batas maksimal **10 artikel per sesi scraping** (dibatasi untuk menjaga performa selama prototype).

> **[PROTOTYPE]** Proses ini dipicu secara manual via tombol. Di versi production, crawler akan berjalan secara terjadwal otomatis (misalnya setiap jam) menggunakan scheduler di server — tidak memerlukan interaksi manual.

#### Kartu Statistik

Tiga kartu statistik ditampilkan di header:

| Kartu | Keterangan |
|---|---|
| Total Artikel | Jumlah seluruh artikel yang sudah diapprove |
| Artikel Hari Ini | Artikel yang disetujui pada hari ini |
| Review Queue | Jumlah artikel pending — dapat diklik langsung ke antrian review |

Kartu Review Queue berubah warna menjadi merah jika ada artikel yang menunggu, sebagai sinyal visual prioritas.

#### Tombol Aksi

- **Pause Crawler** — Menghentikan sementara proses pengambilan artikel otomatis
- **Edit Project** — Mengubah konfigurasi proyek
- **Hapus** — Menghapus proyek secara permanen

#### Tab Navigasi

Tiga tab mengelompokkan informasi berbeda dalam satu proyek:

---

**Tab Keyword**

Menampilkan daftar keyword yang aktif dipantau oleh crawler untuk proyek ini.

| Kolom | Keterangan |
|---|---|
| Keyword | Kata kunci, bisa berupa exact match atau broad match |
| Tipe | Exact (pencarian persis) atau Broad (pencarian lebih luas) |
| Artikel (30 hr) | Jumlah artikel ditemukan dalam 30 hari terakhir |
| Status | Aktif atau Paused |

Pengguna dapat menambahkan keyword baru melalui tombol "Tambah Keyword".

---

**Tab User**

Menampilkan daftar pengguna yang di-assign ke proyek ini beserta perannya.

| Kolom | Keterangan |
|---|---|
| Nama | Nama lengkap pengguna dengan avatar/inisial |
| Username | Username login |
| Role | Admin Klien atau Viewer |

Pengguna baru bisa di-assign melalui tombol "Assign User".

---

**Tab Crawler Log**

Menampilkan riwayat aktivitas crawler secara kronologis (terbaru di atas).

Setiap entri log menampilkan:
- Waktu crawl (tanggal + jam + zona waktu)
- Status: Berhasil atau Gagal
- Detail: jumlah artikel baru ditemukan, artikel masuk review queue, duplikat yang dibuang, atau pesan error jika gagal

Filter tersedia untuk melihat log 24 jam terakhir, 7 hari, atau 30 hari.

---

## 5. Modul Artikel

### 5.1 Tujuan
Modul Artikel adalah tempat semua artikel yang sudah melewati proses review tersimpan dan dapat diakses. Hanya artikel yang sudah di-approve yang muncul di sini — bukan artikel mentah dari crawler.

### 5.2 Halaman Daftar Artikel (Per Proyek)

Halaman ini menampilkan semua proyek sebagai daftar kartu. Setiap kartu menampilkan ringkasan data artikel dari proyek tersebut.

**Informasi yang Ditampilkan per Proyek:**
- Nama proyek
- Status crawler (Live / Pause)
- Waktu update terakhir
- Jumlah keyword yang dipantau
- Total artikel yang sudah diapprove
- Artikel yang masuk hari ini
- Jumlah artikel di review queue (merah jika ada)

Pengguna bisa mencari proyek melalui search box. Klik kartu proyek untuk melihat artikel di dalamnya.

---

### 5.3 Halaman Artikel per Proyek

Halaman ini menampilkan semua artikel yang sudah diapprove dalam satu proyek, dengan sistem tab kategori dan filter yang komprehensif.

#### Tab Kategori

Artikel dikelompokkan dalam empat tab berdasarkan kategori yang ditetapkan saat review:

| Tab | Isi |
|---|---|
| **Internal** | Artikel tentang klien itu sendiri |
| **Industri** | Artikel tentang industri tempat klien beroperasi |
| **Kompetitor** | Artikel tentang pesaing klien |
| **SOV** | Share of Voice — perbandingan pemberitaan |

Setiap tab menampilkan badge angka yang menunjukkan jumlah artikel di kategori tersebut. Berpindah tab akan mereset halaman ke halaman pertama.

#### Filter Artikel

Tersedia beberapa filter yang bisa dikombinasikan:

| Filter | Opsi |
|---|---|
| **Cari Artikel** | Pencarian teks bebas berdasarkan judul |
| **Sentimen** | Semua / Positive / Negative / Neutral |
| **Sumber** | Semua / Crawler / Sheet (import manual) |
| **Jenis Media** | Semua / Online / Cetak |
| **Dari Tanggal** | Date picker tanggal mulai |
| **Sampai Tanggal** | Date picker tanggal akhir |

Semua filter bekerja secara bersamaan (AND logic). Setiap perubahan filter akan mereset tampilan ke halaman pertama.

#### Tabel Artikel

| Kolom | Keterangan |
|---|---|
| Tanggal | Format DD Bulan YYYY (misal: 02 Apr 2026) |
| Judul | Judul artikel, maksimal 2 baris |
| Media | Nama media yang menerbitkan + jenis (online/cetak) |
| Tone | Badge sentimen: Positive (hijau), Negative (merah), Neutral (abu) |
| Sumber | Asal data: Crawler atau Sheet |
| Aksi | Tombol buka link, hapus, edit |

**Aksi per Artikel:**
- **Buka Link** — Membuka artikel asli di tab baru
- **Hapus** — Menghapus artikel dari database proyek
- **Edit** — Mengubah metadata artikel (judul, sentimen, kategori, dll)

#### Empty State

- Jika belum ada artikel sama sekali: ditampilkan pesan dan saran untuk mulai dari review queue
- Jika ada artikel tapi tidak ada yang cocok dengan filter aktif: ditampilkan pesan filter tidak menemukan hasil

---

## 6. Modul Review Queue

### 6.1 Tujuan

Review Queue adalah antrian kerja utama analis. Semua artikel yang dikumpulkan crawler — sebelum masuk ke database klien — harus melewati proses review di sini. Analis memastikan artikel relevan, memberi label sentimen dan kategori, lalu memutuskan apakah artikel layak disetujui atau ditolak.

### 6.2 Halaman Daftar Review Queue

Halaman ini menampilkan semua proyek yang memiliki artikel menunggu review.

#### Tampilan

Setiap proyek ditampilkan sebagai kartu dengan informasi:
- Nama proyek
- Badge "Menumpuk" jika artikel pending melebihi 10
- Jumlah artikel pending dan informasi artikel terlama yang menunggu
- Angka besar di sebelah kanan menunjukkan total pending secara mencolok

#### Behavior

- Proyek tanpa artikel pending ditampilkan dalam kondisi *disabled* (tidak bisa diklik, warna abu)
- Proyek dengan artikel pending bisa diklik langsung untuk masuk ke antrian review proyek tersebut
- Jumlah total artikel menunggu di seluruh proyek ditampilkan di toolbar
- Banner peringatan mengingatkan analis bahwa artikel belum tampil di dashboard klien sebelum di-review
- Badge angka di sidebar navigasi juga menampilkan total artikel pending secara real-time, selalu terlihat di semua halaman

---

### 6.3 Halaman Review Queue per Proyek

Ini adalah halaman kerja utama analis. Di sinilah proses review artikel berlangsung satu per satu.

#### Sub-Header

- Tombol kembali ke halaman detail proyek
- Nama proyek
- Progress counter: "X dari Y artikel selesai"
- Progress bar visual yang menunjukkan persentase penyelesaian hari ini

#### Daftar Artikel

Artikel yang menunggu review ditampilkan dalam daftar dengan informasi:
- Judul artikel
- Badge sentimen AI (jika sudah dianalisis): **Positif** (hijau), **Negatif** (merah), **Netral** (abu)
- Nama media + waktu terbit (relatif, misal "3 jam lalu")
- Cuplikan isi artikel (snippet) yang dimuat otomatis

Klik salah satu artikel untuk membuka modal review.

#### Modal Review Artikel

Modal ini adalah inti dari seluruh proses review. Terdiri dari dua bagian utama:

---

**Bagian 1: Konten Artikel**

- Judul artikel dan informasi sumber di header modal
- Tombol "Buka artikel asli" untuk membuka URL asli di tab baru
- Kotak konten artikel lengkap yang dapat di-scroll
  - Konten dimuat secara otomatis dari URL artikel
  - Selama memuat: tampil indikator loading
  - Jika gagal dimuat: tampil pesan error
  - Jika konten tidak tersedia: tampil keterangan

---

**Bagian 2: Form Klasifikasi**

Analis mengisi form ini untuk memberi label pada artikel sebelum memutuskan approve atau reject:

| Field | Tipe | Opsi / Keterangan |
|---|---|---|
| **Sentimen** | Dropdown (wajib) | Positive, Negative, Neutral |
| **Kategori** | Dropdown (wajib) | Internal, Industri, Kompetitor, SOV |
| **Mainframe** | Teks bebas (wajib) | Bingkai utama narasi artikel |
| **Topik** | Teks bebas (wajib) | Topik spesifik yang dibahas |
| **Spokesperson** | Teks bebas (wajib) | Nama tokoh/juru bicara yang dikutip |

Kategori yang dipilih di sini menentukan di tab mana artikel akan muncul di modul Artikel.

---

**Analisis Sentimen AI [PROTOTYPE]**

Di bawah dropdown Sentimen, terdapat tombol **"Analisis dengan AI"**. Ketika diklik, sistem mengirimkan judul dan isi artikel beserta nama proyek (sebagai subjek yang dimonitor) ke model AI (Gemini) untuk menganalisis sentimen secara otomatis.

Hasil yang dikembalikan AI:
- **Sentimen** — Positif, Negatif, atau Netral (khusus terhadap subjek proyek, bukan sentimen artikel secara umum)
- **Confidence** — Tingkat keyakinan model dalam persen (0–100)
- **Alasan** — Satu kalimat penjelasan mengapa sentimen tersebut dipilih

Hasil AI ditampilkan sebagai saran (*AI Suggestion*) di bawah tombol. Dropdown Sentimen otomatis ter-prefill mengikuti saran AI, namun analis tetap bisa mengubahnya secara manual sebelum approve.

> **[PROTOTYPE]** Analisis AI dipicu secara manual via tombol per artikel. Di versi production, analisis sentimen akan berjalan otomatis di background server segera setelah artikel masuk ke review queue — tanpa perlu interaksi manual dari analis. Analis cukup melihat hasilnya dan melakukan override jika perlu.

---

**Tombol Aksi**

- **Reject** — Artikel ditolak dan dihapus dari antrian. Tidak masuk ke database artikel
- **Approve** — Artikel disetujui dengan label yang sudah diisi, masuk ke database artikel proyek sesuai kategori

---

**Modal Konfirmasi Setelah Approve**

Setelah menekan Approve, muncul modal konfirmasi yang memberitahu:
- Artikel berhasil di-approve
- Artikel masuk ke tab kategori mana (sesuai pilihan di form)

Tombol "Kembali ke Review Queue" menutup modal dan kembali ke daftar artikel yang menunggu, dengan daftar yang langsung terupdate (artikel yang baru di-approve tidak lagi muncul).

---

**Setelah Reject**

Artikel langsung hilang dari daftar tanpa konfirmasi tambahan. Daftar langsung terupdate.

---

### 6.4 Pembaruan Real-Time

Ketika sebuah artikel di-approve atau di-reject:
- Daftar artikel di halaman review langsung berkurang
- Badge angka di sidebar navigasi langsung terupdate tanpa perlu refresh halaman
- Progress bar dan counter "X dari Y selesai" langsung mencerminkan kondisi terbaru

---

## 7. Alur Kerja Lengkap

```
Proyek dibuat
    │
    ├── Import data historis (Excel) → langsung masuk Artikel
    │
    └── Crawler berjalan [PROTOTYPE: manual trigger | PRODUCTION: otomatis terjadwal]
            │
            ▼
        Artikel masuk Review Queue
            │
            ├── Analisis sentimen AI [PROTOTYPE: manual trigger per artikel | PRODUCTION: otomatis di background]
            │
            ├── Analis buka Review Queue
            │       │
            │       ├── Baca artikel + lihat saran sentimen AI
            │       │
            │       ├── Isi/override form klasifikasi
            │       │
            │       ├── Approve → masuk Artikel (sesuai kategori)
            │       │
            │       └── Reject → dihapus dari antrian
            │
            ▼
        Artikel tersimpan di modul Artikel
            │
            ├── Tab Internal
            ├── Tab Industri
            ├── Tab Kompetitor
            └── Tab SOV
```

---

## 8. Keterhubungan Antar Modul

| Dari | Ke | Trigger |
|---|---|---|
| Dashboard | Detail Proyek | Klik nama proyek di tabel crawler |
| Dashboard | Review Queue | Klik nama proyek di panel review queue |
| Daftar Proyek | Detail Proyek | Klik baris proyek |
| Detail Proyek | Review Queue | Klik kartu statistik Review Queue |
| Review Queue (List) | Review Queue (Detail) | Klik kartu proyek |
| Artikel (List) | Artikel (Detail) | Klik kartu proyek |
| Sidebar | Semua Modul | Navigasi utama |
| Sidebar | Review Queue | Badge angka real-time |

---

## 9. Aturan Bisnis Penting

1. **Artikel tidak bisa langsung masuk ke database** — semua artikel dari crawler harus melewati review queue terlebih dahulu, kecuali artikel yang diimport via Excel pada saat pembuatan proyek
2. **Kategori menentukan penempatan** — kategori yang dipilih analis saat review menentukan tab mana artikel muncul di modul Artikel (Internal / Industri / Kompetitor / SOV)
3. **Reject bersifat permanen** — artikel yang ditolak tidak bisa dipulihkan
4. **Satu proyek, satu klien** — setiap proyek merepresentasikan satu klien atau satu subjek monitoring
5. **Badge sidebar selalu sinkron** — angka di sidebar mencerminkan total artikel pending secara real-time di seluruh proyek
6. **Import Excel hanya bisa dilakukan saat pembuatan proyek** (via wizard) — artikel hasil import langsung masuk ke Artikel tanpa melalui review queue
