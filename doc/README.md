---
id: "00-indeks-dokumentasi"
judul: "Indeks Dokumentasi Perancangan & Implementasi PeSTa"
kategori: "Indeks"
urutan: 0
versi: "v16.1"
status: "Terverifikasi"
terakhir_diperbarui: "2026-11-29"
ringkasan: "Peta induk seluruh dokumen perancangan, arsitektur sistem, skema basis data, implementasi antarmuka PeSTa 2.0, Ruang Sinta AI, serta riwayat pengembangan v1–v16.1 yang disiapkan agar dapat diakses melalui panel admin."
---

# Dokumentasi Perancangan & Implementasi Web PeSTa
**Portal Pelayanan Statistik Terpadu Digital, BPS Kabupaten Musi Rawas (Kode Wilayah `1605`)**

Folder `doc/` ini menghimpun dokumentasi lengkap mengenai bagaimana portal **PeSTa** (`bpskabmusirawas.com`) dirancang, dibangun, diuji, dan dikembangkan secara bertahap hingga versi **v16.1**. Seluruh berkas disusun dalam format **Markdown (`.md`)** dengan *YAML frontmatter* seragam sehingga dapat langsung dibaca oleh pengembang di repositori maupun ditampilkan secara dinamis melalui menu dokumentasi pada **Panel Admin (`/admin`)** di tahap selanjutnya.

---

## Daftar Dokumen

| No | Berkas | Kategori | Cakupan Utama |
| :---: | --- | --- | --- |
| 01 | [`01-arsitektur-sistem.md`](./01-arsitektur-sistem.md) | Arsitektur | Visi sistem, tumpukan teknologi aktual (`Next.js 16.4.6` + `React 19` + `Drizzle ORM` + `MySQL`), topologi *hybrid* Hostinger × PC Kantor, peta rute, lapisan keamanan, dan struktur direktori. |
| 02 | [`02-basis-data-dan-api.md`](./02-basis-data-dan-api.md) | Data & Backend | Kebijakan waktu UTC/WIB, diagram ERD 30 tabel MySQL (10 inti PeSTa + 20 Beregam/Dashboard/AI), alur kurasi publikasi data, inventaris 52 endpoint API, dan prosedur migrasi SQL. |
| 03 | [`03-perancangan-uiux-pesta-editorial.md`](./03-perancangan-uiux-pesta-editorial.md) | UI/UX & Frontend | Sistem desain editorial PeSTa 2.0 (`/pesta`), 8 seksi naratif, transisi *Lenis* + *Sticky Curtain* + *Horizontal Pin*, pipeline aset 3D Sinta & Penanya FAQ (`sharp` + `Three.js r187`), serta *Fluid Viewport Scaling* lintas skala `100%–150%` & aksesibilitas. |
| 04 | [`04-perancangan-dashboard-dan-admin.md`](./04-perancangan-dashboard-dan-admin.md) | UI/UX & Frontend | Implementasi `/dashboard` (Patung 3D, Bento KPI, Piramida/Donut Demografi, `DataChart` SVG murni, ekspor CSV aman), redesain `/admin/login`, `AdminShell`, *Dashboard Admin High-Signal*, serta cetak biru integrasi menu pembaca `doc/` di `/admin`. |
| 05 | [`05-perancangan-ruang-sinta-ai.md`](./05-perancangan-ruang-sinta-ai.md) | Sinta AI | Desain UX **“Satu Suara Sinta”** (`/sinta`), diagram siklus bicara Sinta 3D ↔ meja chat, katalog 14 layanan resmi (PeSTa, BPS Musi Rawas, BPS Pusat RI), mesin ketik bertahap adaptif, layanan *on-demand*, auto-fokus ketik langsung, dan arsitektur pagar siap-LLM. |
| 06 | [`06-riwayat-pengembangan-dan-pengujian.md`](./06-riwayat-pengembangan-dan-pengujian.md) | Riwayat & QA | Lini masa kronologis kegiatan & pengembangan (**v1 hingga v16.1**), catatan insiden teknis beserta akar masalah & solusinya, matriks pengujian otomatis & visual, serta panduan pemeliharaan & *deploy*. |

---

## Peta Keterkaitan Dokumen

```mermaid
flowchart TB
    IDX["doc/README.md\nIndeks & Konvensi Admin"]
    D1["01 · Arsitektur Sistem\nTopologi, Stack, Keamanan"]
    D2["02 · Basis Data & API\nERD 30 Tabel & 52 Route API"]
    D3["03 · UI/UX PeSTa Editorial\n/pesta, WebGL 3D, Fluid Scaling"]
    D4["04 · Dashboard & Admin\n/dashboard, /admin, Cetak Biru Doc Viewer"]
    D5["05 · Ruang Sinta AI\n/sinta, Satu Suara, Ketik Bertahap, Siap-LLM"]
    D6["06 · Riwayat & Pengujian\nLog v1–v16.1, Lessons Learned, QA"]

    IDX --> D1
    IDX --> D2
    IDX --> D3
    IDX --> D4
    IDX --> D5
    IDX --> D6

    D1 --> D2
    D1 --> D3
    D2 --> D4
    D2 --> D5
    D3 --> D5
    D4 -.->|"Rencana menu /admin/dokumen"| IDX
    D3 --> D6
    D4 --> D6
    D5 --> D6
```

---

## Panduan Pembacaan Berdasarkan Peran

- **Pimpinan BPS / Tim Penilai Inovasi (ZI, SPBE, KIPP)**: Mulai dari [`01-arsitektur-sistem.md`](./01-arsitektur-sistem.md), lanjut ke [`03-perancangan-uiux-pesta-editorial.md`](./03-perancangan-uiux-pesta-editorial.md), [`05-perancangan-ruang-sinta-ai.md`](./05-perancangan-ruang-sinta-ai.md), dan ringkasan capaian di [`06-riwayat-pengembangan-dan-pengujian.md`](./06-riwayat-pengembangan-dan-pengujian.md).
- **Administrator & Petugas PST**: Fokus pada [`04-perancangan-dashboard-dan-admin.md`](./04-perancangan-dashboard-dan-admin.md) dan [`05-perancangan-ruang-sinta-ai.md`](./05-perancangan-ruang-sinta-ai.md) untuk memahami alur layanan masuk, kurasi data, dan pengoperasian Sinta AI.
- **Tim Pengembang / Pemelihara IT**: Baca berurutan `01` → `02` → `03` → `04` → `05` → `06` bersama pedoman proyek utama pada `CLAUDE.md` dan panduan deploy di `docs/DEPLOY.md`.

---

## Konvensi Metadata (Siap Integrasi Menu `/admin`)

Setiap berkas `.md` di dalam folder `doc/` menyertakan blok *YAML frontmatter* standar pada baris paling atas:

```yaml
---
id: "01-arsitektur-sistem"
judul: "Arsitektur Sistem, Stack Teknologi, & Topologi Deployment"
kategori: "Arsitektur"
urutan: 1
versi: "v16.1"
status: "Terverifikasi"
terakhir_diperbarui: "2026-11-29"
ringkasan: "Deskripsi singkat 1–2 kalimat untuk kartu daftar di panel admin."
---
```

Rancangan lengkap rute `/admin/dokumen` dan API `GET /api/admin/dokumen` untuk menampilkan berkas-berkas ini secara aman di dalam panel admin dijelaskan pada bagian akhir [`04-perancangan-dashboard-dan-admin.md`](./04-perancangan-dashboard-dan-admin.md).

> **Catatan Relasi dengan Folder `docs/` Lama:** Folder `docs/` pada akar repositori tetap dipertahankan sebagai arsip dokumen PRD awal (`prd-dashboard.md`, `prd-sinta.md`, `prd-pesta-intelligence.md`), panduan deploy (`DEPLOY.md`), dan berkas proposal KIPP 2026 (`docs/proposal/`). Folder `doc/` ini merupakan **dokumentasi teknis dan implementasi aktual yang selalu diperbarui** sesuai kondisi kode produksi dan pengembangan terbaru.
