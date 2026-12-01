---
id: "02-basis-data-dan-api"
judul: "Perancangan Basis Data (30 Tabel MySQL) & Inventaris API"
kategori: "Data & Backend"
urutan: 2
versi: "v16.1"
status: "Terverifikasi"
terakhir_diperbarui: "2026-11-29"
ringkasan: "Dokumentasi lengkap 30 tabel MySQL (Drizzle ORM), kebijakan zona waktu UTC/WIB, diagram relasi entitas (ERD), alur kurasi versi indikator BPS, daftar 52 endpoint API, serta prosedur migrasi database."
---

# 02 · Perancangan Basis Data (30 Tabel MySQL) & Inventaris API

## 1. Prinsip Pengelolaan Data & Zona Waktu

Basis data PeSTa dikelola menggunakan **Drizzle ORM (`0.45.2`)** di atas **MySQL 8** dengan konfigurasi karakter `utf8mb4_unicode_ci`.

- **Penyimpanan UTC Mutlak**: Pool koneksi di `src/lib/db/index.ts` mematok `timezone: "Z"`. Seluruh kolom `created_at` dan `updated_at` (`DATETIME(3)`) diisi eksplisit oleh aplikasi Node.js melalui `$defaultFn(() => new Date())` dan `$onUpdate(() => new Date())` sehingga tidak pernah bergeser 7 jam saat berpindah antara server lokal (WIB) dan server Hostinger (UTC).
- **Konversi WIB Hanya di Batas Tampilan**: Seluruh tampilan tanggal, jadwal ViDCon, dan jam layanan memakai satu pembantu `nowWib()` dengan `APP_TZ=Asia/Jakarta` (`src/lib/waktu.ts`).
- **Satu Antrean Kerja Multikanal**: Permohonan dari formulir web dan dari bot WhatsApp Beregam bermuara ke tabel yang sama (`vidcon_requests`, `permintaan_data`, `pengaduans`) dengan penanda kolom `sumber` (`WEB` | `WHATSAPP`), sehingga petugas PST cukup mengelola satu kotak masuk.
- **Lampiran Tersimpan dalam Backup**: Berkas lampiran permintaan data disimpan di kolom `LONGBLOB` (`lampiran_data`) agar otomatis tercakup dalam `npm run db:backup` tanpa ketergantungan sistem berkas Hostinger.

---

## 2. Diagram Relasi Entitas (ERD, 4 Domain Basis Data)

```mermaid
erDiagram
    users {
        int id PK
        varchar email UK
        varchar password
        varchar role
    }
    vidcon_requests {
        int id PK
        varchar nama
        varchar cakupan
        varchar tanggal
        varchar jam
        varchar status
        json layanan_inklusif
        varchar sumber
    }
    permintaan_data {
        int id PK
        varchar nama
        varchar jenis_data
        varchar format_diinginkan
        varchar status
        varchar sumber
        longblob lampiran_data
    }
    pengaduans {
        int id PK
        varchar nama
        varchar kategori
        varchar status
        varchar sumber
    }
    contacts {
        int id PK
        varchar nama
        varchar subjek
        varchar status
    }
    site_settings {
        int id PK
        varchar setting_key UK
        text setting_value
        varchar grup
        int updated_by FK
    }
    faqs {
        int id PK
        varchar pertanyaan
        text jawaban
        boolean is_published
    }
    testimonials {
        int id PK
        varchar nama
        text source_note
        boolean is_published
    }

    beregam_datasets {
        int id PK
        varchar slug UK
        varchar nama
        varchar tema
        int published_version_id FK
    }
    beregam_dataset_versions {
        int id PK
        int dataset_id FK
        varchar status
        int created_by FK
    }
    beregam_indikator {
        int id PK
        int dataset_id FK
        int version_id FK
        varchar dimensi_hash UK
        varchar nilai
        varchar periode
    }
    beregam_sync_runs {
        int id PK
        int dataset_id FK
        varchar status
    }
    beregam_data_audit {
        int id PK
        int dataset_id FK
        int version_id FK
        int actor_id FK
        varchar aksi
    }

    beregam_contacts {
        int id PK
        varchar wa_id UK
    }
    beregam_sessions {
        int id PK
        int contact_id FK
        varchar mode
        int assigned_to FK
    }
    beregam_messages {
        int id PK
        int session_id FK
        varchar arah
    }
    beregam_outbox {
        int id PK
        int contact_id FK
        varchar status
    }
    beregam_ai_jobs {
        int id PK
        int session_id FK
        varchar status
    }

    users ||--o{ site_settings : "mengubah"
    users ||--o{ beregam_dataset_versions : "membuat"
    users ||--o{ beregam_data_audit : "mencatat"
    users ||--o{ beregam_sessions : "menangani"
    beregam_datasets ||--o{ beregam_dataset_versions : "memiliki versi"
    beregam_dataset_versions ||--o{ beregam_indikator : "memuat observasi"
    beregam_datasets ||--o{ beregam_sync_runs : "riwayat sinkronisasi"
    beregam_datasets ||--o{ beregam_data_audit : "jejak audit"
    beregam_contacts ||--o{ beregam_sessions : "membuka sesi"
    beregam_sessions ||--o{ beregam_messages : "berisi pesan"
    beregam_contacts ||--o{ beregam_outbox : "antrean kirim"
    beregam_sessions ||--o{ beregam_ai_jobs : "antrean AI"
```

---

## 3. Daftar Lengkap 30 Tabel Basis Data

### A. Domain Inti PeSTa (`src/lib/db/schema.ts`, 10 Tabel)

| Tabel | Fungsi Utama | Catatan Penting |
| --- | --- | --- |
| `users` | Akun administrator (`ADMIN`, `SUPERADMIN`) | Password di-hash `bcryptjs`; email unik. |
| `vidcon_requests` | Antrean permohonan konsultasi daring ViDCon | Mendukung `layanan_inklusif` (JSON array) & `sumber` (`WEB`/`WHATSAPP`). |
| `permintaan_data` | Permintaan tabel statistik khusus | Mendukung lampiran opsional via `LONGBLOB` (`lampiran_data`). |
| `pengaduans` | Kanal pengaduan layanan publik | Mendukung pelapor anonim, status `PENDING`/`IN_PROGRESS`/`RESOLVED`. |
| `contacts` | Pesan kontak cepat ke PST | Status `UNREAD`/`READ`/`REPLIED`. |
| `site_settings` | Konfigurasi dinamis key-value (`kontak`, `peta`, `tampilan`, `istilah`) | Mengatur saklar tampil fitur (`/dashboard`, `/sinta`, testimoni) tanpa deploy ulang. |
| `testimonials` | Testimoni pengguna layanan | Wajib `source_note` terisi sebelum `is_published = true`. |
| `faqs` | Daftar tanya-jawab publik | Dipasangkan otomatis ke 4 karakter penanya 3D di `/pesta#faq`. |
| `analytics_events` | Log kunjungan mentah privasi-utama (retensi 90 hari) | Tanpa IP; memakai `visitor_hash` harian. |
| `analytics_daily` & `analytics_path_daily` | Rollup kunjungan harian & per rute (permanen) | Dipicu otomatis dari `/api/track` tanpa cron; penanda internal `is_seeded`. |

### B. Domain Dashboard Data & Verifikasi (`src/lib/beregam/db/schema.ts`, 5 Tabel)

| Tabel | Fungsi Utama |
| --- | --- |
| `beregam_datasets` | Katalog induk indikator strategis (slug, nama, tema, definisi, sumber publikasi, `published_version_id`). |
| `beregam_dataset_versions` | Manajemen versi data (*staging* `DRAFT` → `PUBLISHED` / `REJECTED` / `WITHDRAWN`). |
| `beregam_indikator` | Baris observasi nilai statistik terverifikasi dengan keunikan berbasis hash dimensi tetap. |
| `beregam_sync_runs` | Log riwayat penarikan otomatis dari Web API BPS RI. |
| `beregam_data_audit` | Jejak audit setiap publikasi, penolakan, penarikan, atau impor manual oleh admin. |

### C. Domain Asisten WhatsApp Beregam & AI (`src/lib/beregam/db/schema.ts`, 15 Tabel)

`beregam_contacts`, `beregam_sessions`, `beregam_messages`, `beregam_outbox`, `beregam_handovers`, `beregam_faq`, `beregam_health`, `beregam_kb`, `beregam_kb_hits`, `beregam_ai_jobs`, `beregam_alerts`, `beregam_holidays`, `beregam_sinonim`, `beregam_settings`, dan `beregam_penilaian`.

---

## 4. Alur Kurasi & Publikasi Data Terverifikasi

Data baru dari Web API BPS RI maupun impor manual tidak pernah langsung menimpa data publik, karena seluruhnya melewati proses kurasi versi bertahap:

```mermaid
sequenceDiagram
    autonumber
    actor Admin as Admin Data BPS
    participant Sync as /api/admin/data/sync atau /manual
    participant DB as beregam_dataset_versions & indikator
    participant Pub as /api/admin/data/versions/[id]/publish
    participant Public as /dashboard & /sinta

    Admin->>Sync: Tarik dari BPS API atau unggah manual tervalidasi
    Sync->>DB: Buat versi baru berstatus DRAFT + catat audit
    Admin->>DB: Tinjau angka & periode pratinjau di /admin/data
    alt Data valid & sesuai rilis resmi
        Admin->>Pub: Klik Publikasikan Versi
        Pub->>DB: Transaksi atomik ubah published_version_id + status PUBLISHED
        DB-->>Public: Langsung tampil di /dashboard, CSV, & kartu Sinta AI
    else Data bermasalah
        Admin->>DB: Tolak (REJECTED) dengan catatan review wajib
    end
```

---

## 5. Inventaris 52 Route Handler API (`src/app/api/`)

| Kelompok | Jumlah | Endpoint Utama | Proteksi |
| --- | :---: | --- | --- |
| **Publik & Analitik** | 5 | `POST /api/vidcon`, `/api/permintaan-data`, `/api/pengaduan`, `/api/contact`, `/api/track` | Validasi Zod + *rate-limit* |
| **Data Statistik Publik** | 3 | `GET /api/data/datasets`, `/api/data/datasets/[slug]`, `/api/data/datasets/[slug]/csv` | *Whitelist* filter + anti CSV formula injection |
| **Autentikasi Admin** | 3 | `POST /api/auth/login`, `/api/auth/logout`, `GET /api/auth/me` | Bcrypt + JWT cookie `httpOnly` |
| **Operasional Admin** | 29 | `/api/admin/stats`, `/notifikasi`, `/vidcon/*`, `/permintaan-data/*` (+ `/lampiran`), `/pengaduan`, `/contact`, `/konten/*` (`faq`, `testimoni`), `/data/*` (`sync`, `manual`, `versions/[id]/publish\|reject\|withdraw`), `/analytics` (+ `/csv`), `/ekspor`, `/beregam/*`, `/users` | `getAdminSession()` di baris pertama + `requireRole(SUPERADMIN)` khusus `/users` |
| **Integrasi Worker Beregam** | 12 | `/api/beregam/webhook`, `/outbox` (+ `/ack`), `/ai-jobs` (+ `/result`), `/heartbeat`, `/ai-heartbeat`, `/health`, `/status`, `/kb` (+ `/indexed`), `/indicators/query` | HMAC *raw body* & `timingSafeEqual` + `X-Contracts-Version` |

---

## 6. Riwayat Migrasi SQL (`db/migrations/`)

Seluruh perubahan skema dilacak berurutan melalui 12 berkas SQL dari `0000` hingga `0011`:
- `0000_baseline_skema_awal.sql`: Skema inti pengguna, ViDCon, pengaduan, kontak.
- `0001_layanan_inklusif.sql`: Dukungan pendampingan inklusif multi-pilihan.
- `0002_konten_landing.sql`: Tabel `site_settings`, `testimonials`, dan `faqs`.
- `0003`–`0004`: Modul analitik pengunjung privasi-utama & rollup per halaman.
- `0005`–`0007`: Fondasi Beregam WhatsApp, pesan sistem, dan penilaian layanan.
- `0008`–`0009`: Tabel `permintaan_data` serta penyimpanan lampiran `LONGBLOB`.
- `0010`–`0011`: Skema Dashboard Data terverifikasi, versi dataset, audit, & indeks lanjutan.

**Prosedur Migrasi ke Produksi (Hostinger phpMyAdmin):**
```powershell
npm run db:generate            # Bangkitkan SQL di komputer lokal
npm run db:sql -- sejak 0001   # Gabungkan berkas migrasi siap salin ke phpMyAdmin
```
