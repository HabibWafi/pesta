---
id: "01-arsitektur-sistem"
judul: "Arsitektur Sistem, Stack Teknologi, & Topologi Deployment"
kategori: "Arsitektur"
urutan: 1
versi: "v16.1"
status: "Terverifikasi"
terakhir_diperbarui: "2026-11-29"
ringkasan: "Gambaran menyeluruh arsitektur PeSTa BPS Kabupaten Musi Rawas, tumpukan teknologi aktual, topologi hybrid Hostinger + PC Kantor, peta rute publik & admin, serta prinsip keamanan dan pagar integritas statistik."
---

# 01 · Arsitektur Sistem, Stack Teknologi, & Topologi Deployment

## 1. Profil & Tujuan Strategis

**PeSTa (Pelayanan Statistik Terpadu Digital)** adalah portal layanan statistik satu pintu milik **BPS Kabupaten Musi Rawas** (Kode Wilayah BPS `1605`, domain produksi `bpskabmusirawas.com`). Portal ini dirancang untuk menyatukan empat pilar utama pelayanan publik digital:

1. **Akses Layanan Nol Rupiah & Inklusif**: Pendaftaran konsultasi tatap muka daring (**ViDCon**), pengajuan **Permintaan Data Resmi** beserta lampiran, kanal **Pengaduan Publik**, dan **Kontak PST**, dilengkapi penandaan otomatis jalur prioritas bagi kelompok rentan/disabilitas (UU No. 8 Tahun 2016) serta alat aksesibilitas web bawaan.
2. **Eksplorasi Data Strategis Terverifikasi**: **Dashboard Data** interaktif bersumber langsung dari katalog terverifikasi BPS (sinkronisasi Web API BPS & impor manual bertahap kurasi), bebas angka karangan, lengkap dengan unduhan CSV aman.
3. **Asistensi Digital Multikanal**: **Ruang Pelayanan Digital Sinta AI (`/sinta`)** di web serta asisten WhatsApp 24/7 **Beregam** yang terhubung ke satu antrean kerja petugas PST.
4. **Integrasi Ekosistem BPS Nasional**: Pintu gerbang terstruktur menuju layanan **BPS Kabupaten Musi Rawas** (`musirawaskab.bps.go.id`, Desa Cantik, SKD 1605) dan **BPS RI Pusat** (ROMANTIK, SILASTIK, Perpustakaan Digital, StatInaLab, Web API Developer, PST Pusat).

---

## 2. Tumpukan Teknologi Aktual (Terverifikasi dari `package.json`)

| Lapisan | Teknologi & Versi | Peran dalam Sistem |
| --- | --- | --- |
| **Framework & Runtime** | **Next.js `16.4.6`** (App Router, Turbopack), **React `19.2.4`** | *Server Components* untuk pemuatan data aman di server, *Route Handlers* API, dan antarmuka reaktif klien. |
| **Bahasa & Validasi** | **TypeScript `5.x`** (`strict: true`), **Zod `4.6.7`**, `react-hook-form 7.83.0` | Validasi satu sumber kebenaran (*single source of truth*) antara form klien dan API server di `src/lib/schemas/`. |
| **Basis Data & ORM** | **MySQL 8** (`mysql2 3.23.4`), **Drizzle ORM `0.45.2`**, `drizzle-kit 0.31.10` | 30 tabel relasional, transaksi `SELECT ... FOR UPDATE` untuk antrean *outbox* Beregam, migrasi SQL terkendali. |
| **Gaya & Tipografi** | **Tailwind CSS `v4`** (`@tailwindcss/postcss`), `Plus Jakarta Sans`, `Playfair Display`, `JetBrains Mono` | Sistem desain editorial PeSTa + *Fluid Viewport Scaling* proporsional berbasis `rem`. |
| **Gerak & Visual 3D** | **Framer Motion `12.42.2`** (`LazyMotion strict`), **Three.js `0.187.0`**, **Lenis `1.3.29`** | Panggung 3D WebGL Sinta *depth-parallax*, patung 3D statistik, *horizontal pin scroll*, dan *smooth scrolling* sesuai *refresh rate* monitor. |
| **Grafik & Pengolahan Aset** | **SVG Murni Buatan Sendiri**, `sharp` (skrip *build-time*) | Grafik bebas *bloat* pihak ketiga, kompresi aset WebP transparan + *depth map* Sinta & karakter FAQ. |
| **Keamanan & Autentikasi** | `jsonwebtoken 9.0.3`, `bcryptjs 3.0.3`, Node `crypto.timingSafeEqual`, `src/proxy.ts` | Cookie `httpOnly` `pesta_admin_token`, proteksi RBAC (`ADMIN` / `SUPERADMIN`), HMAC *raw body* untuk integrasi worker. |

---

## 3. Topologi Sistem *Hybrid* (Hostinger Business × PC Kantor BPS)

Lingkungan produksi **Hostinger Business** adalah *shared/managed Node.js hosting* tanpa Docker, tanpa akses root, dengan batas *Entry Process* ketat, dan tidak mampu menjalankan *engine* WhatsApp atau model AI berat. Oleh karena itu PeSTa menerapkan **arsitektur hybrid berbasis antrean polling**:

```mermaid
flowchart TB
    subgraph Klien["Pengguna Eksternal & Internal"]
        Warga["Warga / Mahasiswa / OPD\n(Desktop, Scale 150%, 2K, Ponsel)"]
        WAUser["Pengguna WhatsApp\n(Beregam 24/7)"]
        Petugas["Petugas PST & Superadmin\n(/admin/*)"]
    end

    subgraph Hostinger["Server Produksi: Hostinger Business (bpskabmusirawas.com)"]
        Proxy["src/proxy.ts\nPenjaga Rute /admin/*"]
        NextApp["Next.js 16.4.6 App Router\nPublik: /, /pesta, /dashboard, /sinta\nAdmin: /admin/* · API: /api/*"]
        MySQL[("MySQL 8 Database\n30 Tabel · UTC\nPool Koneksi Kecil")]
    end

    subgraph Kantor["PC Kantor BPS Kabupaten Musi Rawas (Lokal)"]
        WAHA["WAHA Engine (NOWEB)\n127.0.0.1:3001 (Lokal Saja)"]
        Worker["Beregam Worker\nPolling Outbox & Heartbeat"]
        AIWorker["AI / LLM Worker\nPolling beregam_ai_jobs"]
    end

    subgraph BPSPusat["Ekosistem Eksternal BPS RI"]
        WebAPI["Web API BPS RI\n(Domain 1605)"]
        PortalPusat["ROMANTIK · SILASTIK · StatInaLab\nPerpustakaan Digital · SKD · Desa Cantik"]
    end

    Warga -->|"HTTPS"| NextApp
    Petugas -->|"HTTPS + Cookie httpOnly"| Proxy --> NextApp
    NextApp <-->|"Drizzle ORM (UTC)"| MySQL
    NextApp -.->|"Sinkronisasi Indikator"| WebAPI
    Warga -.->|"Tautan Terarah Sinta / PeSTa"| PortalPusat

    WAUser <-->|"Pesan WA"| WAHA
    WAHA <--> Worker
    Worker -->|"Webhook HMAC + Poll /api/beregam/outbox"| NextApp
    AIWorker -->|"Poll /api/beregam/ai-jobs + Kirim Hasil"| NextApp
```

### Prinsip Penting Arsitektur *Hybrid*
- **Server PeSTa tidak pernah mengirim WhatsApp langsung.** Server hanya menulis baris ke `beregam_outbox`, lalu *worker* di PC kantor mengambilnya memakai transaksi `FOR UPDATE` dan mengirimkannya melalui WAHA (`127.0.0.1:3001`).
- **Tidak ada model AI yang berjalan di server Hostinger.** Seluruh inferensi AI berat dipisahkan ke *worker* melalui antrean `beregam_ai_jobs` (atau API terisolasi dengan pagar angka terverifikasi).
- **Pemeliharaan tanpa ketergantungan Cron hPanel.** Rollup analitik harian dipicu tergerbang dari `/api/track`, sedangkan pemeliharaan Beregam dipicu lewat *heartbeat* worker.

---

## 4. Peta Rute Halaman & Isolasi Rute

Salah satu keputusan arsitektur penting pada PeSTa adalah promosi portal editorial ke rute utama **`/`**, pengalihan permanen rute lama `/pesta` → `/`, serta pengarsipan beranda versi sebelumnya khusus di **`/admin/arsip-beranda`** (hanya dapat diakses administrator yang sudah masuk untuk bahan tinjauan dan evaluasi).

```mermaid
flowchart LR
    subgraph Publik["Halaman Publik"]
        HomeActive["/ (Portal PeSTa Utama)\n8 Seksi, Sinta 3D WebGL, FAQ 3D,\nInklusif Kiri Bawah & Mini Chat Sinta Kanan Bawah"]
        PestaOld["/pesta (Redirect 308 → /)"]
        Dash["/dashboard\nDashboard Data Terverifikasi + 3D"]
        Sinta["/sinta\nRuang Pelayanan Digital Sinta AI"]
        Info["/about · /contact · /terms"]
    end

    subgraph Admin["Panel Operasional (/admin/*)"]
        Login["/admin/login\nSplit Editorial BPS"]
        AdminDash["/admin/dashboard\nKPI 4 Kanal & Jadwal ViDCon"]
        Antrean["/admin/vidcon · /admin/permintaan-data\n/admin/pengaduan · /admin/contact"]
        Kelola["/admin/data · /admin/analytics\n/admin/konten · /admin/beregam"]
        Sistem["/admin/users · /admin/dokumen\n/admin/arsip-beranda (Khusus Admin)"]
    end

    subgraph API["53 Route Handler (/api/*)"]
        APIPub["Publik: /api/vidcon, /api/permintaan-data,\n/api/pengaduan, /api/contact, /api/track,\n/api/data/datasets/*"]
        APIAuth["Auth: /api/auth/login, logout, me"]
        APIAdm["Admin: /api/admin/* (30 rute)"]
        APIBrg["Worker: /api/beregam/* (12 rute)"]
    end

    HomeActive --> APIPub
    Dash --> APIPub
    Sinta --> APIPub
    Login --> APIAuth
    AdminDash --> APIAdm
    Antrean --> APIAdm
    Kelola --> APIAdm
    Sistem --> APIAdm
```

---

## 5. Arsitektur Keamanan & Aturan Mutlak Integritas Data

```mermaid
sequenceDiagram
    autonumber
    actor Admin as Petugas / Superadmin
    participant Proxy as src/proxy.ts (Next 16)
    participant Route as /api/admin/* Route Handler
    participant Auth as src/lib/auth.ts
    participant DB as MySQL (Drizzle)

    Admin->>Proxy: Akses /admin/dashboard (Cookie pesta_admin_token)
    Proxy->>Proxy: Verifikasi JWT (JWT_SECRET >= 32 char)
    alt Token tidak valid / kosong
        Proxy-->>Admin: Redirect 307 ke /admin/login?lanjut=...
    else Token valid
        Proxy-->>Admin: Izinkan muat halaman AdminShell
    end

    Admin->>Route: fetch("/api/admin/stats")
    Route->>Auth: getAdminSession() (wajib di baris pertama)
    alt Sesi null
        Route-->>Admin: 401 Unauthorized
    else Butuh peran SUPERADMIN
        Route->>Auth: requireRole(ROLE.SUPERADMIN)
        Auth-->>Route: 403 Forbidden bila hanya ADMIN
    else Terotorisasi
        Route->>DB: Query terparameterisasi (tanpa kolom password)
        DB-->>Route: Data aman (nomor HP disamarkan pada log)
        Route-->>Admin: 200 OK { success: true, ... }
    end
```

### Enam Aturan Mutlak Proyek (Diwarisi dari `CLAUDE.md`)
1. **Nol Angka Karangan oleh AI**: Model AI tidak pernah diizinkan memproduksi angka statistik. Seluruh angka statistik bersumber dari tabel terverifikasi `beregam_indikator` melalui query SQL *whitelist* dan substitusi token oleh kode (`src/lib/dashboard-data/sinta.ts`).
2. **Testimoni Wajib Dapat Ditelusuri**: Sistem menolak penayangan testimoni bila kolom `source_note` kosong.
3. **Privasi Pengunjung & Pelapor**: Alamat IP tidak pernah disimpan (hanya `sha256(ip + userAgent + garam harian)`), nomor telepon disamarkan pada log (`62851****015`), dan hash password tidak pernah keluar dari server.
4. **Kriptografi Tahan Serangan Waktu**: Pembandingan secret memakai `crypto.timingSafeEqual`, tanda tangan HMAC webhook dihitung dari `await req.text()` (*raw body*) sebelum `JSON.parse`.
5. **Satu Skema Zod per Domain**: Validasi form dan API selalu mengimpor skema yang sama dari `src/lib/schemas/` (mencegah ketidaksinkronan field seperti bug `layananInklusif`).
6. **Mode Manual Beregam = Bot Diam Total**: Saat petugas mengambil alih sesi (`mode === 'manual'`), bot hanya mencatat pesan masuk lalu berhenti agar warga tidak menerima balasan ganda.

---

## 6. Struktur Direktori Utama

```text
c:\Aplikasi\PeSTa\
├── doc/                         # Dokumentasi teknis & implementasi siap-admin (folder ini)
├── docs/                        # Arsip PRD awal, panduan DEPLOY.md, & proposal KIPP 2026
├── db/
│   ├── migrations/              # 12 file migrasi Drizzle SQL (0000 s.d. 0011)
│   ├── seed/                    # Skrip seed konten, analitik, beregam, & dashboard BPS
│   ├── uji/                     # 6 rangkaian pengujian otomatis (beregam, bps, data, grafik, chunk, vidcon)
│   └── backup.ps1 / sql.mjs     # Utilitas backup database & gabung SQL untuk phpMyAdmin
├── skrip/
│   ├── build.mjs                # Pembungkus build aman produksi
│   ├── siapkan-sinta-3d.mjs     # Pipeline 7 pose WebP Sinta + 7 depth-map WebGL
│   ├── siapkan-penanya-faq.mjs  # Pipeline 4 karakter Penanya 3D transparan
│   └── siapkan-geojson.mjs      # Penyiapan peta batas wilayah Musi Rawas
├── public/images/
│   ├── sinta-3d/                # 14 file WebP (7 pose Sinta + 7 depth-map)
│   ├── faq-penanya/             # 4 file WebP karakter penanya FAQ
│   └── pesta-editorial/         # 11 karya seni & foto Ruang PST Musi Rawas
└── src/
    ├── proxy.ts                 # Guard sisi server Next.js 16 untuk /admin/*
    ├── app/                     # Halaman publik, panel admin, & 52 API Route Handlers
    ├── components/
    │   ├── pesta/               # 19 komponen editorial PeSTa & panggung WebGL 3D
    │   ├── sinta/               # 3 komponen Ruang Pelayanan Digital Sinta AI
    │   ├── admin/               # AdminShell, LonengNotifikasi, GrafikBulanan
    │   ├── modals/              # VidconModal, PermintaanDataModal, PengaduanModal
    │   ├── sections/ & layout/  # Komponen beranda asli (/) yang dijaga utuh
    │   └── AccessibilityWidget.tsx
    └── lib/
        ├── db/                  # Koneksi pool MySQL (timezone Z) & skema 10 tabel inti
        ├── beregam/             # Skema 20 tabel, contracts, drivers, & BeregamService
        ├── dashboard-data/      # Query katalog, filter bersama, sync BPS API, & pagar Sinta
        ├── sinta-ui/            # Katalog 14 layanan, panduan ruang, & mesin ketik bertahap
        ├── schemas/             # 6 skema Zod terpadu (vidcon, permintaan-data, aduan, dll.)
        └── aksesibilitas.ts     # Manajemen preferensi inklusif (--a11y-faktor-teks, a11y-diam)
```
