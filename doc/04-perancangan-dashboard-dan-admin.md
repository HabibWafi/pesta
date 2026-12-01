---
id: "04-perancangan-dashboard-dan-admin"
judul: "Implementasi Dashboard Data Terverifikasi (/dashboard) & Panel Operasional Admin (/admin)"
kategori: "UI/UX & Frontend"
urutan: 4
versi: "v16.1"
status: "Terverifikasi"
terakhir_diperbarui: "2026-11-29"
ringkasan: "Arsitektur antarmuka Dashboard Data terverifikasi (/dashboard) beserta grafik SVG murni & ekspor CSV aman, redesain Panel Admin (/admin/login, AdminShell, Dashboard High-Signal), serta cetak biru menu pembaca folder doc/ di /admin."
---

# 04 · Implementasi Dashboard Data Terverifikasi (`/dashboard`) & Panel Operasional Admin (`/admin`)

## 1. Dashboard Data Strategis (`/dashboard`)

Halaman `/dashboard` (`src/app/dashboard/`) menyajikan indikator resmi Kabupaten Musi Rawas yang telah melewati verifikasi kurasi admin pada tabel `beregam_datasets`, `beregam_dataset_versions`, dan `beregam_indikator`.

### Komponen & Alur Data
- **Layout Editorial Terpadu** (`src/app/dashboard/layout.tsx` & `dashboard.module.css`): Berbagi pasangan tipografi (`Plus Jakarta Sans`, `Playfair Display`, `JetBrains Mono`), kelas `.pesta-editorial` (ikut mewarisi *Fluid Viewport Scaling*), serta bilah navigasi *sticky* `PeSTa DATA` dengan indikator progres gulir triwarna.
- **Hero 2-Kolom + Patung 3D Statistik (`DashboardClient.tsx`)**: Menampilkan **Patung 3D Three.js (`Pesta3DCanvas`)** interaktif di samping 3 telemetri nyata dari MySQL (jumlah indikator aktif, jumlah tema data, dan tahun rilis terbaru).
- **Bento KPI Cards (`#sorotan`)**: Kartu sorotan dengan angka `JetBrains Mono` besar, warna aksen per tema, *mini sparkline* otomatis bila seri historis `>= 2` periode, dan klik langsung menuju penjelajah grafik dataset tersebut.
- **Panggung Gelap Demografi (`DashboardOverview.tsx`, `#demografi`)**:
  - Panggung *Midnight Obsidian* (`#141f2e`) dengan **Piramida Penduduk** (sorotan otomatis kelompok umur terbesar) dan **Donut Ring Jenis Kelamin + Panduan Membaca Data** yang disejajarkan presisi (`685,54px === 685,54px`) serta 1 catatan metodologi bersama tanpa duplikasi.
- **Penjelajah Data & Grafik SVG Murni (`DataChart.tsx`)**:
  - Mendukung 6 mode tampilan (`Angka`, `Garis` dengan *gradient area fill*, `Batang` berpalet BPS Cobalt + Emerald, `Bertumpuk`, `Komposisi` Donut, dan `Peta` GeoJSON batas wilayah).
  - Dibangun **100% dengan SVG murni tanpa library chart tambahan** (mematuhi aturan ketergantungan ringan, SSR murni, lulus `npm run uji:dashboard-grafik`).
  - **Filter Bersama JSON/CSV (`src/lib/dashboard-data/filter.ts`)**: Memastikan tabel di layar dan berkas unduhan CSV selalu menghasilkan baris observasi identik, sekaligus menetralkan karakter awal formula (`=`, `+`, `-`, `@`) agar aman dibuka di Excel tanpa kehilangan nilai angka negatif.
  - **Deduplikasi Catatan Tabel**: Kolom `Catatan` yang identik pada seluruh baris disembunyikan dari kolom tabel dan dirangkum menjadi satu kotak **`Catatan data:`** di bawah tabel.

---

## 2. Panel Operasional Admin (`/admin`)

Seluruh panel admin didesain ulang pada v10 agar petugas PST dapat menindaklanjuti antrean layanan masuk dengan cepat, tenang, dan berpresisi tinggi (*High-Signal, Zero-Clutter*).

```mermaid
flowchart TD
    L["/admin/login\nSplit 2-Kolom Editorial BPS\nPlaceholder petugas@bps.go.id · Toggle Password · Validasi Redirect"]
    P["src/proxy.ts + /api/auth/me\nVerifikasi Cookie httpOnly pesta_admin_token"]
    SHELL["AdminShell.tsx\nSidebar Midnight Obsidian (#141f2e) · Mode Terang/Gelap · Topbar WIB"]
    BELL["LonengNotifikasi.tsx\nPolling /api/admin/notifikasi (4 Kanal: ViDCon, Permintaan Data, Pengaduan, Kontak)"]
    DASH["/admin/dashboard\n4 Kartu KPI Antrean · Tab Perlu Tindak Lanjut (Badge Prioritas Inklusif & WA) · Jadwal ViDCon Terdekat"]

    subgraph Menu["4 Kelompok Navigasi Sidebar"]
        G1["Utama: /admin/dashboard"]
        G2["Layanan Masuk: /admin/vidcon · /admin/permintaan-data · /admin/pengaduan · /admin/contact"]
        G3["Data & Publikasi: /admin/data · /admin/analytics · /admin/konten · /admin/beregam"]
        G4["Sistem: /admin/users · /admin/dokumen · /admin/arsip-beranda"]
    end

    L --> P --> SHELL
    SHELL --> BELL
    SHELL --> DASH
    SHELL --> Menu
```

### Penyempurnaan Kunci Panel Admin (v10)
1. **Halaman Login Editorial & Bersih (`src/app/admin/login/page.tsx`)**: Menghapus sisa placeholder email pribadi, menggantinya dengan `petugas@bps.go.id`, menyusun tata letak 2-kolom dengan latar arsitektur PST + garis triwarna BPS, dan menjaga proteksi *open-redirect* (`/^\/admin(\/|$)/`).
2. **Pemantauan Penuh 4 Kanal Layanan (`notifikasi/route.ts` & `LonengNotifikasi.tsx`)**: Lencana jumlah antrean pada sidebar berbagi data dari satu sumber polling notifikasi yang mencakup seluruh 4 kanal, yaitu **ViDCon**, **Permintaan Data**, **Pengaduan Publik**, dan **Pesan Kontak PST**.
3. **Dashboard Admin Berbasis Prioritas (`src/app/api/admin/stats/route.ts` & `admin/dashboard/page.tsx`)**:
   - Mengambil seluruh statistik dalam satu panggilan terproteksi `getAdminSession()` tanpa mengekspos nomor HP lengkap maupun `LONGBLOB` lampiran.
   - Menandai antrean kelompok rentan/disabilitas dengan lencana **`Prioritas`** dan sumber WhatsApp dengan **`WA`**, dilengkapi kotak **Jadwal ViDCon Terdekat** (3 sesi mendatang berdasar waktu WIB) serta ringkasan 3 riwayat terakhir saat kondisi *Inbox Zero*.

---

## 3. Implementasi Menu Dokumentasi (`/admin/dokumen`) untuk Folder `doc/`

Folder `doc/` telah terintegrasi langsung ke menu **Sistem → Dokumentasi Sistem (`/admin/dokumen`)** pada panel admin (melalui `src/lib/dokumen.ts`, `src/app/api/admin/dokumen/route.ts`, `src/components/admin/MarkdownDokumenViewer.tsx`, dan `src/components/admin/MermaidDiagramView.tsx`) tanpa menambah *dependency* baru:

```mermaid
sequenceDiagram
    autonumber
    actor Admin as Petugas / Admin BPS
    participant UI as /admin/dokumen (Client Viewer)
    participant API as GET /api/admin/dokumen
    participant Auth as getAdminSession()
    participant FS as Folder doc/*.md (Server)

    Admin->>UI: Buka menu Dokumentasi Sistem di sidebar Admin
    UI->>API: GET /api/admin/dokumen
    API->>Auth: Wajib sesi admin valid (401 bila null)
    API->>FS: Baca daftar *.md (whitelist pola /^[a-z0-9-]+\.md$/i)
    FS-->>API: Parse YAML frontmatter (id, judul, kategori, urutan, versi)
    API-->>UI: { success: true, daftar: [...] }

    Admin->>UI: Pilih dokumen (mis. 05-perancangan-ruang-sinta-ai)
    UI->>API: GET /api/admin/dokumen?id=05-perancangan-ruang-sinta-ai
    API->>FS: Resolusi path aman (path.resolve dalam DOC_ROOT, anti path-traversal)
    FS-->>API: Isi Markdown mentah + metadata
    API-->>UI: { success: true, dokumen: { meta, konten } }
    UI-->>Admin: Render Markdown + Diagram Mermaid + Tombol Unduh .md / Cetak PDF
```

### Poin Keamanan Wajib Saat Mengimplementasikan `/admin/dokumen`
1. **Proteksi Berlapis**: Wajib dilindungi `src/proxy.ts` dan panggilan `getAdminSession()` di baris pertama `/api/admin/dokumen` (membalas `401` bila belum masuk).
2. **Anti Path-Traversal**: Tolak parameter `id` yang mengandung `..`, `/`, atau `\`. Gunakan *whitelist* ketat (cocokkan terhadap daftar nama berkas `.md` aktual di dalam `path.join(process.cwd(), "doc")`) sebelum membaca berkas.
3. **Akses Baca-Saja (*Read-Only*)**: Endpoint hanya menyediakan metode `GET` dan opsional unduh `.md`, tanpa pernah membuka tulis berkas ke disk server produksi.
4. **Daftarkan di `AdminShell.tsx`**: Tambahkan item `{ name: "Dokumentasi Sistem", href: "/admin/dokumen", icon: BookOpen }` pada kelompok navigasi **`Sistem`** beserta entri judul pada peta `JUDUL_HALAMAN`.
