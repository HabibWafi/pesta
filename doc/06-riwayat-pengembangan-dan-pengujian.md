---
id: "06-riwayat-pengembangan-dan-pengujian"
judul: "Log Kegiatan Pengembangan (v1–v16.1), Insiden & Solusi, serta Matriks Pengujian"
kategori: "Riwayat & QA"
urutan: 6
versi: "v16.1"
status: "Terverifikasi"
terakhir_diperbarui: "2026-11-29"
ringkasan: "Kronologi lengkap seluruh kegiatan perancangan dan implementasi PeSTa dari v1 hingga v16.1, dokumentasi akar masalah bug penting yang telah dituntaskan, matriks perintah uji otomatis, serta prosedur pemeliharaan dan deploy."
---

# 06 · Log Kegiatan Pengembangan (v1–v16.1), Insiden & Solusi, serta Matriks Pengujian

## 1. Lini Masa Evolusi Pengembangan PeSTa

```mermaid
flowchart LR
    F1["Fase 1 (v1–v7)\nFondasi Editorial /pesta\nLenis, Sticky Curtain, ViDCon Pin,\nModal Esc/Backdrop, 5 CTA Hero"]
    F2["Fase 2 (v8–v10)\nSinta 3D WebGL 7 Pose,\nRedesain /dashboard + SVG Chart,\nRedesain /admin/login & AdminShell"]
    F3["Fase 3 (v11–v14)\nAudit Mobile 390px,\nFAQ Dialog Penanya 3D × Sinta 3D,\nMulti-Scale 150% & Fluid Scaling 2K"]
    F4["Fase 4 (v15–v16.1)\nRuang Pelayanan Digital Sinta AI,\n14 Layanan Resmi, Satu Suara Sinta,\nKetik Bertahap, On-Demand & Auto-Fokus"]

    F1 --> F2 --> F3 --> F4
```

---

## 2. Catatan Kegiatan & Capaian Kronologis

| Versi | Fokus Kegiatan | Hasil & Berkas Utama |
| :---: | --- | --- |
| **v1–v6** | Pembangunan portal editorial `/pesta` terisolasi dari `/`, tata ulang 8 seksi naratif, *Lenis smooth scroll*, *Sticky Curtain*, *Horizontal Pin + Color Morph* pada `#vidcon`, penghapusan label `"Bab 0X"`, dan animasi masuk `ClipMaskHeading`/`OutToInMotion`/`TypewriterText`. | `PestaEditorialClient.tsx`, `HeroEditorial.tsx`, `IntegrasiNasionalChapter.tsx`, `VidconKineticChapter.tsx`, `KineticMotionPrimitives.tsx`, `SmoothScrollProvider.tsx` |
| **v7** | Penutupan 3 modal layanan via `Esc` & klik latar luar, visual Hero arsitektur Ruang PST Musi Rawas, serta kesetaraan tinggi (`48px`) 5 tombol CTA Hero (`ViDCon`, `Permintaan Data`, `Form Aduan`, `Sinta AI`, `Dashboard Data`). | `VidconModal.tsx`, `PermintaanDataModal.tsx`, `PengaduanModal.tsx`, `HeroEditorial.tsx` |
| **v8** | Pipeline pengolahan 7 pose Sinta 3D + 7 *depth map* anti-halo (`sharp`) dan panggung WebGL **Three.js r187** *depth-parallax* + cincin hologram triwarna + *Cloud Speech Bubble* interaktif. | `skrip/siapkan-sinta-3d.mjs`, `public/images/sinta-3d/*` (14 WebP), `Sinta3DHeroStage.tsx` |
| **v9** | Perampingan Navbar `/pesta` (8 menu bersih) & redesain editorial penuh `/dashboard` (Patung 3D Statistik, Bento KPI + *sparkline*, panggung gelap Demografi sejajar presisi, grafik `DataChart` SVG murni, deduplikasi catatan tabel). | `src/app/dashboard/layout.tsx`, `DashboardClient.tsx`, `DashboardOverview.tsx`, `DataChart.tsx`, `NavbarEditorial.tsx` |
| **v10** | Redesain `/admin/login` (hapus placeholder email pribadi → `petugas@bps.go.id`), `AdminShell` *Midnight Obsidian* terang/gelap, perluasan notifikasi 4 kanal (termasuk *Permintaan Data*), dan *Dashboard Admin High-Signal*. | `src/app/admin/login/page.tsx`, `AdminShell.tsx`, `LonengNotifikasi.tsx`, `api/admin/notifikasi/route.ts`, `api/admin/stats/route.ts`, `admin/dashboard/page.tsx` |
| **v11** | Audit & perbaikan responsivitas ponsel `390×844` pada `/dashboard` (`#jelajah-data`), `/pesta` (`amount: "some"` hilangkan ruang kosong gelap), area sentuh `>= 44px`, dan posisi `AccessibilityWidget` pojok kanan bawah di ponsel. | `DashboardClient.tsx`, `KineticMotionPrimitives.tsx`, `InovasiEkosistemChapter.tsx`, `AccessibilityWidget.tsx` |
| **v12** | Pengembangan seksi `#faq` menjadi **Panggung Dialog Interaktif** antara 4 karakter Penanya 3D transparan (Warga, Mahasiswa, OPD, Publik) × Sinta 3D multi-pose. | `skrip/siapkan-penanya-faq.mjs`, `public/images/faq-penanya/*` (4 WebP), `FaqDialogSinta.tsx`, `FaqKontakChapter.tsx` |
| **v13** | Optimasi desktop lintas skala Windows (`100%`, `125%`, `150%` pada `1024×620`–`2048×1140`) & mode **Teks Besar 130%**: jarak aman Cloud Sinta, tombol Hero berbasis `rem`, adaptasi vertikal `#vidcon`, sticky `#faq` padat, & ambang gutter rail/aksesibilitas. | `HeroEditorial.tsx`, `KineticMotionPrimitives.tsx`, `VidconKineticChapter.tsx`, `FaqDialogSinta.tsx`, `AccessibilityWidget.tsx` |
| **v14** | Implementasi *Fluid Viewport Scaling* terisolasi (`html:has(.pesta-editorial)` pada `>= 1740×880px`), variabel `--a11y-faktor-teks`, Hero `100dvh` penuh tanpa mengintip seksi bawah, serta konversi lebar kontainer & panggung 3D ke satuan `rem`. | `src/lib/aksesibilitas.ts`, `src/app/layout.tsx`, `src/app/globals.css`, seluruh komponen `/pesta` & `/dashboard` |
| **v14.1** | Perbaikan bug `#vidcon` macet horizontal setelah hidrasi (`VidconHorizontalTrack` & `StickyCurtainActive`), penghilangan kedip putih pada intro vertikal `1280×620`, dan *auto-hide* `FloatingChapterRail` saat bab aktif `vidcon`. | `VidconKineticChapter.tsx`, `KineticMotionPrimitives.tsx`, `PestaEditorialClient.tsx` |
| **v15** | Perancangan & pembangunan antarmuka **Ruang Pelayanan Statistik Digital Sinta AI (`/sinta`)**: panggung Ruang PST 3D reaktif, katalog 14 layanan resmi + laci Direktori Layanan, pemuatan indikator nyata MySQL, dan keterhubungan langsung ke 3 modal PeSTa. | `src/app/sinta/layout.tsx`, `page.tsx`, `SintaClient.tsx`, `SintaPanggungRuang.tsx`, `SintaDirektoriDrawer.tsx`, `katalog-layanan.ts`, `panduan-ruang.ts` |
| **v16** | Transformasi UX **“Satu Suara Sinta”**: efek ketik bertahap adaptif (`useKetikSinta`), penghapusan sambutan ganda di meja kanan, penyusutan balon sambutan menjadi lencana bicara aktif, kontrol jawaban panjang (`Tampilkan semua`, `Salin`, `Ringkas/Lihat lengkap`), serta *smart auto-scroll*. | `ketik-bertahap.ts`, `GelembungJawabanSinta.tsx`, `SintaPanggungRuang.tsx`, `SintaClient.tsx`, `panduan-ruang.ts` |
| **v16.1** | Penyempurnaan kartu layanan **on-demand** (`Lihat X layanan terkait ▾` & respon chat minta layanan agar tampilan tetap lega), **auto-fokus + ketik langsung** tanpa klik kotak input, serta penyelarasan animasi *smart auto-scroll*. | `panduan-ruang.ts`, `GelembungJawabanSinta.tsx`, `SintaClient.tsx` |
| **v17** | Penyiapan folder `doc/` (7 dokumen Markdown + 13 diagram Mermaid), pratinjau langsung terproteksi `/admin/dokumen`, pembersihan label `Pratinjau UI/UX` & tanda `—`, serta perbaikan guard `e.key` untuk event *autofill* Chrome/Edge. | `doc/*`, `src/lib/dokumen.ts`, `api/admin/dokumen/route.ts`, `admin/dokumen/page.tsx`, `MermaidDiagramView.tsx`, `MarkdownDokumenViewer.tsx` |
| **v18** | Promosi portal editorial ke rute utama `/`, pengarsipan beranda lama khusus admin di `/admin/arsip-beranda`, redirect 308 `/pesta` → `/`, penghapusan istilah `PeSTa`, pemindahan permanen tombol `Layanan Inklusif` ke kiri bawah, penambahan chatbot mini `FloatingSintaWidget` di kanan bawah, serta penambalan 7 kerentanan Hostinger (`mysql2@3.26.0`, `cross-spawn@7.1.2`, `flatted@3.5.0`, `npm audit` = 0). | `src/app/page.tsx`, `src/app/pesta/page.tsx`, `src/app/admin/arsip-beranda/page.tsx`, `AccessibilityWidget.tsx`, `FloatingSintaWidget.tsx`, `AdminShell.tsx`, `package.json`, `package-lock.json` |

---

## 3. Catatan Insiden Teknis & Pelajaran Penting (*Lessons Learned*)

Dokumentasi akar masalah berikut disimpan agar tim pemeliharaan tidak mengulangi jebakan teknis yang sama:

| Gejala Masalah | Akar Penyebab | Solusi Permanen |
| --- | --- | --- |
| Lintasan horizontal `#vidcon` macet di `transform: none` pada desktop (`1440×900` & `2048×1140`). | `useScroll({ target: ref })` dipasang di komponen induk yang menukar dua cabang DOM berbeda setelah hidrasi media query. | Isolasi `useScroll({ target })` ke komponen anak khusus (`VidconHorizontalTrack`, `StickyCurtainActive`) yang hanya ter-mount saat cabang tersebut aktif. |
| Tombol `Kirim` di `/sinta` tersentuh tombol mengambang `Layanan Inklusif` sejauh `7,3px` pada `1440×900`. | Pada Tailwind CSS v4, utilitas `sm:px-5` menimpa utilitas tanpa awalan `pr-16` di lebar `>= 640px`. | Pisahkan eksplisit menjadi `pl-3.5 sm:pl-5 pr-16 sm:pr-16 min-[1800px]:pr-5` (menghasilkan jarak bersih `36,67px`). |
| Peringatan ESLint React 19 `react-hooks/set-state-in-effect` saat mereset progres ketik. | Pemanggilan `setState` sinkron di dalam badan `useEffect`. | Simpan state berdasar kunci `idKunci`, turunkan nilai awal secara murni saat render bila `id` berubah, dan jalankan `setState` hanya di dalam callback `setTimeout`. |
| Kursor hilang dari kolom chat `/sinta` setiap kali selesai mengirim pesan. | Atribut `disabled={sedangBerpikir}` pada `<input>` membuat browser mencabut fokus dan tidak mengembalikannya saat `disabled` dicabut. | Jangan me-`disabled` elemen `<input>`; jaga proteksi kirim ganda pada handler submit, kembalikan fokus otomatis pada desktop (`pointer: fine`), dan pasang *keydown* global untuk ketik langsung. |
| Tombol melayang `↓ Kembali ke jawaban Sinta` berkedip palsu saat kartu layanan baru terbuka di bawah. | Event `onScroll` di tengah transisi `behavior: "smooth"` membaca jarak ke bawah sementara `> 96px`. | Simpan batas waktu `autoScrollSampaiRef` dan arah gulir (`scrollTopTerakhirRef`); abaikan penandaan keluar-bawah bila gulir sedang berjalan turun secara programatis. |
| Pencocokan kata `"Saya mau daftar ViDCon gratis"` sempat masuk ke pose umum Nol Rupiah (`terbuka`). | Aturan pencocokan kata umum `gratis` diletakkan lebih dulu dari aturan spesifik `vidcon`. | Urutkan aturan niat dari yang paling spesifik (permintaan layanan eksplisit → panduan lengkap → ViDCon → biaya umum). |

---

## 4. Matriks Pengujian Otomatis & Verifikasi Visual

### A. Perintah Pengujian Otomatis (Wajib Hijau Sebelum *Commit* / *Deploy*)

| Perintah | Cakupan Verifikasi |
| --- | --- |
| `npx tsc --noEmit` | Keamanan tipe TypeScript ketat di seluruh proyek (`strict: true`). |
| `npx eslint src/app/sinta src/components/sinta src/lib/sinta-ui` (atau `npm run lint`) | Kepatuhan aturan Next.js 16 & React 19 Hooks. |
| `npm run uji:dashboard-data` | 16 uji pagar Dashboard Data & Sinta (whitelist query, substitusi token, tolak digit asing/token asing LLM, konsistensi filter JSON/CSV, anti CSV formula injection, hash dimensi, paket 23 indikator). |
| `npm run uji:dashboard-grafik` | Pengujian struktur & render murni komponen grafik SVG `DataChart`. |
| `npm run uji:chunk` | 18 uji deteksi galat chunk Turbopack/webpack/Safari dan pagar anti-putaran muat ulang. |
| `npm run uji:beregam` · `uji:bps` · `uji:vidcon` | Pengujian modul Beregam WhatsApp, klien Web API BPS, dan undangan ViDCon. |
| `npm run build` | Validasi kompilasi produksi utuh (`node skrip/build.mjs`). |
| `npm run cek:deploy -- https://bpskabmusirawas.com` | Pengecekan kesehatan pasca-deploy pada server produksi. |

### B. Daftar Periksa Verifikasi Visual Lintas Perangkat
Setiap perubahan antarmuka publik wajib diverifikasi langsung pada kombinasi resolusi dan kondisi berikut dengan standar **HTTP 200 · 0 Console Errors · 0 Dev Overlay Issues · 0 Horizontal Overflow**:
1. **Desktop Standar (`1440×900`)**: tata letak utama, modal `Esc`/backdrop, animasi & fokus input.
2. **Laptop Skala Besar (`1280×620`, 1080p @ Scale 150%) & Teks Besar `130%`**: bebas kliping & tumpang tindih.
3. **Monitor 2K (`2048×1140`, 2560×1600 @ Scale 125%)**: memastikan *Fluid Scaling* (`1rem ≈ 18,84px`) aktif di `/pesta`, `/dashboard`, `/sinta` dan **beranda lama `/` tetap murni `16px`**.
4. **Ponsel (`390×844`)**: area sentuh minimal `44px`, strip Sinta merapat otomatis, tombol aksesibilitas bebas bentrok.
5. **Mode Aksesibilitas `Kurangi Gerak` (`a11y-diam`)**: seluruh animasi 3D/scroll/ketik bertahap otomatis tenang atau tampil instan.

---

## 5. Ringkasan Pemeliharaan & Backup Operasional

- **Kode & Dokumentasi (`doc/`)**: Diarsipkan melalui `git push` setiap selesai satu tahap terverifikasi.
- **Basis Data MySQL (termasuk lampiran `LONGBLOB` & percakapan Beregam)**: Cadangkan berkala menggunakan `npm run db:backup` lalu salin berkas cadangan ke penyimpanan di luar komputer pengembangan.
- **Kredensial (`.env`)**: Tidak pernah di-commit ke repositori; pastikan `JWT_SECRET` minimal 32 karakter dan `.env.production` tidak tertinggal di lingkungan lokal.
