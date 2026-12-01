---
id: "03-perancangan-uiux-pesta-editorial"
judul: "Perancangan & Implementasi Portal Editorial PeSTa 2.0 (/pesta), Visual 3D, & Responsivitas Lintas Skala"
kategori: "UI/UX & Frontend"
urutan: 3
versi: "v16.1"
status: "Terverifikasi"
terakhir_diperbarui: "2026-11-29"
ringkasan: "Sistem desain editorial PeSTa 2.0 (/pesta), struktur 8 seksi naratif, mekanisme gerak Lenis & Horizontal Pin, pipeline aset 3D Sinta WebGL serta Penanya FAQ 3D, dan rekayasa Fluid Viewport Scaling lintas resolusi & skala 100%–150%."
---

# 03 · Perancangan & Implementasi Portal Editorial PeSTa 2.0 (`/pesta`), Visual 3D, & Responsivitas Lintas Skala

## 1. Sistem Desain Editorial PeSTa 2.0

Portal editorial `/pesta` dirancang ulang dari nol dengan bahasa visual **editorial publik modern** yang hangat, berwibawa, dan jauh dari kesan templat pemerintah yang kaku. Seluruh gayanya diisolasi melalui kelas pembungkus `.pesta-editorial` sehingga **beranda lama (`/`) tetap utuh 100%**.

| Token Desain | Nilai | Peran Visual |
| --- | --- | --- |
| **Kertas Gading Hangat** | `#f6f6f2` | Latar kanvas utama yang nyaman dibaca dalam waktu lama. |
| **Midnight Obsidian** | `#141f2e` | Seksi kontras tinggi (*Indikator Hero*, *Demografi*, *Footer*, *Sidebar Admin*). |
| **BPS Cobalt (Primer)** | `#0054a6` | Aksi utama (*ViDCon*, *Direktori*), sorotan indikator, identitas BPS. |
| **BPS Emerald (Sekunder)** | `#16794b` | Komitmen 100% Nol Rupiah, status aktif WIB, jalur inklusif & Desa Cantik. |
| **BPS Amber (Aksen)** | `#e07a16` | Penanda prioritas, pengaduan publik, portal BPS Pusat RI. |
| **Tipografi** | `Plus Jakarta Sans` · `Playfair Display` (aksen miring) · `JetBrains Mono` (angka & label mikro) | Kontras editorial antara judul hangat dan angka statistik berpresisi tabular. |

---

## 2. Alur 8 Seksi Naratif & Mekanisme Gerak (`/pesta`)

Urutan seksi pada `PestaEditorialClient.tsx`, `NavbarEditorial.tsx`, `FloatingChapterRail`, dan `FooterEditorial.tsx` diselaraskan mengikuti perjalanan mental pengunjung dari orientasi hingga tindakan:

```mermaid
flowchart TD
    NAV["NavbarEditorial Sticky\n8 Menu: Beranda · Layanan · Integrasi · ViDCon · Inovasi · Nol Rupiah · FAQ · Kontak"]
    S1["01 · HeroEditorial (100dvh)\n5 CTA Setara + Sinta 3D WebGL + Bilah Indikator MySQL"]
    CURTAIN["StickyCurtainTrack\nHero menempel lembut saat layar >= 860px"]
    S2["02 · InklusiInteraktifChapter (#inklusi)\nDual-Path Kebutuhan + Panel Layanan Ramah Inklusif"]
    S3["03 · LayananScrollytelling (#layanan)\nEkosistem Layanan Utama PeSTa"]
    S4["04 · IntegrasiNasionalChapter (#integrasi)\nPortal BPS RI: Perpustakaan, StatInaLab, Web API, PST Pusat"]
    S5["05 · VidconKineticChapter (#vidcon)\nHorizontal Pin + Color Morph (Desktop) / Grid Vertikal (Scale 150% & Ponsel)"]
    S6["06 · InovasiEkosistemChapter (#layanan-khusus)\nInovasi Daerah: Beregam WA 24/7 × Desa Cantik 1605"]
    S7["07 · NolRupiahSuaraChapter (#nol-rupiah)\nKomitmen Zona Integritas 0 Rp + Suara Pengguna Terverifikasi"]
    S8["08 · FaqDialogSinta & FaqKontakChapter (#faq & #kontak)\nPanggung Dialog Penanya 3D × Sinta 3D + Peta & Form Kontak"]
    FTR["FooterEditorial + Modal Layanan (ViDCon, Permintaan Data, Pengaduan)"]

    NAV --> S1 --> CURTAIN --> S2 --> S3 --> S4 --> S5 --> S6 --> S7 --> S8 --> FTR
```

### Rekayasa Animasi & Kinerja GPU
- **`SmoothScrollProvider.tsx` (`Lenis`)**: Gulir inersia berbasis *delta-time* yang mulus mengikuti *refresh rate* monitor (`60Hz`–`144Hz+`), otomatis nonaktif pada perangkat sentuh, saat modal terbuka, dan saat mode **`Kurangi Gerak` (`a11y-diam`)** aktif.
- **Pola `StickyCurtainActive` & `VidconHorizontalTrack`**: Pemasangan `useScroll({ target })` Framer Motion diisolasi di dalam komponen anak yang hanya ter-mount ketika mode desktop lega aktif, sehingga `ref` selalu terikat ke elemen DOM hidup pasca-hidrasi React 19.
- **Auto-Hide `FloatingChapterRail` pada `#vidcon`**: Rel navigasi kanan memudar otomatis (`opacity-0 pointer-events-none`) saat pengguna berada di lintasan horizontal lebar `#vidcon` agar tidak pernah menutupi kartu `Langkah 01`.
- **Aksesibilitas Modal (`Esc` & Klik Luar)**: Ketiga popup formulir (`VidconModal`, `PermintaanDataModal`, `PengaduanModal`) mendukung penutupan via tombol `Escape` maupun klik pada latar belakang luar dengan `role="dialog" aria-modal="true"`.

---

## 3. Pipeline Aset 3D & Panggung WebGL

### A. Karakter Sinta 3D Multi-Pose & WebGL Depth-Parallax
1. **Pengolahan Aset (`skrip/siapkan-sinta-3d.mjs`)**: Memanfaatkan `sharp` untuk memproses 7 pose resmi Sinta menjadi 14 berkas WebP ringan di `public/images/sinta-3d/` (`sinta-01-sapa.webp` hingga `sinta-07-headset.webp` berukuran ~`62–80 KB` + `depth-01..07.webp` ~`1 KB`):
   - **Exterior BFS Flood-Fill + Penghapusan Celah Lengan** dengan zona proteksi wajah agar bola mata dan senyum Sinta utuh 100%.
   - **Anti-Halo Color Decontamination** dan pemudaran bawah organik `58px` agar menyatu mulus ke cincin hologram.
   - Penyelarasan skala kepala, garis mata, dan sabuk Songket pada kanvas seragam `760×850px`.
2. **Panggung WebGL (`src/components/pesta/Sinta3DHeroStage.tsx`)**:
   - Shader kustom **Three.js (`r187`)** membaca tekstur warna + `depthMap` untuk menciptakan efek *2.5D/3D parallax* saat kursor bergerak, transisi *morph* antar-pose berbasis *premultiplied-alpha*, kilau *rim-light* triwarna BPS, 3 cincin pedestal hologram 3D, serta 5 prisma mikro mengorbit dengan *clamped delta-time*.
   - Dilengkapi **Cloud Speech Bubble** interaktif (*typewriter*, equalizer bicara, jeda saat *hover*, navigasi 7 pose, dan pintasan ke Sinta AI / ViDCon / Permintaan Data).
   - Otomatis jeda saat di luar viewport/tab tersembunyi dan beralih ke gambar statis tenang saat `a11y-diam` aktif.

### B. Panggung Dialog FAQ Interaktif (`FaqDialogSinta.tsx`)
- **4 Karakter Penanya 3D (`skrip/siapkan-penanya-faq.mjs`)**: Menghasilkan `penanya-warga.webp`, `penanya-mahasiswa.webp`, `penanya-opd.webp`, dan `penanya-umum.webp` (`560×640px` transparan bebas halo di `public/images/faq-penanya/`), seluruhnya menghadap ke kanan menuju Sinta 3D.
- **Pemetaan Otomatis Dinamis**: Setiap FAQ dari tabel `faqs` di database otomatis dipasangkan ke karakter penanya yang sesuai, pose Sinta 3D, dan tombol CTA kontekstual (termasuk rotasi otomatis untuk FAQ baru dari Admin).
- **Desktop vs Ponsel**: Panggung tatap muka *sticky* di kanan pada desktop (`max-height: 820px` memadat rapi untuk layar skala 150%) dan akordeon dialog *inline* ramah sentuh (`>= 44px`) di ponsel.

---

## 4. Rekayasa Responsivitas Lintas Resolusi, Skala `100%–150%`, & *Fluid Viewport Scaling*

Salah satu tantangan terbesar portal publik adalah keragaman perangkat warga: ponsel `390×844`, laptop kerja dengan **Windows Display Scale 125%–150%** (`1280×620` – `1536×740`) atau mode **Teks Besar 130%** bagi pengguna lanjut usia, hingga monitor 2K/QHD (`2048×1140` – `2560×1440`) di mana halaman biasa tampak terlalu kecil dan membiarkan seksi bawah mengintip.

```mermaid
flowchart LR
    VP["Deteksi Viewport & Preferensi Aksesibilitas"]
    M["Ponsel < 640px\n(390×844)\n1rem = 16px × faktor\nInklusif: Kanan Bawah 44px"]
    C["Laptop / Scale 125%–150%\n(1024×620 – 1536×740)\n1rem = 16px × faktor\nViDCon: Grid Vertikal\nStickyCurtain: Nonaktif"]
    F["Desktop Besar / 2K / 4K\n(>= 1740px & tinggi >= 880px)\nFluid Scaling: 16px → 22.5px × faktor\nHero: 100dvh Penuh Tanpa Intip\nRail Kanan + Inklusif Kiri Bawah"]

    VP --> M
    VP --> C
    VP --> F
```

### Rumus *Fluid Root Scaling* Terisolasi (`src/app/globals.css`)
```css
@media (min-width: 1740px) and (min-height: 880px) {
  html:has(.pesta-editorial) {
    font-size: calc(
      clamp(16px, min(0.92vw, 1.72dvh), 22.5px) * var(--a11y-faktor-teks, 1)
    );
  }
}
```
- **Isolasi Mutlak**: Selektor `html:has(.pesta-editorial)` membuat skala dinamis **hanya berlaku** pada `/pesta`, `/dashboard`, dan `/sinta`. Beranda lama (`/`) dan `/admin` tetap murni `16px`.
- **Kompatibel Penuh dengan Widget Aksesibilitas**: `src/lib/aksesibilitas.ts` dan skrip inline di `src/app/layout.tsx` memancarkan sekaligus `--a11y-skala-teks` (`100%`–`130%`) dan `--a11y-faktor-teks` (`1`–`1.3`), sehingga mode **Teks Besar 130%** ikut mengalikan skala secara proporsional.
- **Konversi Dimensi `px` → `rem`**: Seluruh kontainer utama (`max-w-[85rem]` / `86.25rem`), tombol CTA Hero (`flex-[1_1_15.5rem]`), bingkai foto PST, kanvas 3D, dan panggung FAQ memakai satuan `rem` sehingga pada `2048×1140` (`1rem ≈ 18,84px`) maupun `2560×1440` (`1rem = 22,5px`), Hero selalu tepat `100dvh` tanpa pita ticker atau seksi bawah mengintip.
- **Penempatan Adaptif `AccessibilityWidget.tsx`**: Tampil sebagai tombol lingkaran `44×44px` di pojok kanan bawah pada `< 1800px` (tidak menutupi KPI Hero maupun sidebar katalog `/dashboard`) dan tampil penuh berlabel *Layanan Inklusif* di gutter kiri bawah pada layar lebar `>= 1800px`.
