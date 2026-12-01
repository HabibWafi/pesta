---
id: "05-perancangan-ruang-sinta-ai"
judul: "Perancangan & Implementasi Ruang Pelayanan Statistik Digital Sinta AI (/sinta)"
kategori: "Sinta AI"
urutan: 5
versi: "v16.1"
status: "Terverifikasi"
terakhir_diperbarui: "2026-11-29"
ringkasan: "Desain pengalaman Ruang PST Digital Sinta AI (/sinta) dengan konsep Satu Suara Sinta, siklus sinkronisasi karakter 3D, mesin ketik bertahap adaptif, katalog 14 layanan resmi on-demand, auto-fokus ketik langsung, dan kontrak siap-LLM anti-halusinasi."
---

# 05 · Perancangan & Implementasi Ruang Pelayanan Statistik Digital Sinta AI (`/sinta`)

## 1. Visi Pengalaman & Konsep “Satu Suara Sinta”

Menu **Sinta AI (`/sinta`)** dirancang bukan sebagai kotak chatbot generik, melainkan sebagai **Ruang Pelayanan Statistik Digital (PST Digital) BPS Kabupaten Musi Rawas** tempat pengunjung disambut dan dipandu secara langsung oleh petugas virtual 3D **Sinta**.

Untuk menyelesaikan dilema klasik antara *karakter virtual yang ekspresif* dan *keterbacaan jawaban panjang + kartu data*, `/sinta` menerapkan pola **“Satu Suara Sinta”** pada tata letak studio 2-kolom (`h-[100dvh]`):

- **Kolom Kiri (`lg:col-span-5`, `SintaPanggungRuang.tsx`)**: Panggung Ruang PST Musi Rawas (`hero-pst-musirawas.jpg`) beserta karakter 3D Sinta 7-pose (`sinta-01..07.webp`), lencana status jam operasional WIB langsung (*Petugas PST Aktif* / *Sinta Siaga 24/7*), serta pintasan 3 kelompok layanan (*Web PeSTa*, *BPS Musi Rawas*, *BPS Pusat RI*).
- **Kolom Kanan (`lg:col-span-7`, `SintaClient.tsx` & `GelembungJawabanSinta.tsx`)**: Meja Layanan & Tanya Jawab tempat percakapan, kartu indikator terverifikasi MySQL, kartu layanan *on-demand*, dan bilah ketik berada.

### Pemisahan Peran Awal vs Percakapan Aktif (Nol Teks Ganda)
1. **Saat Baru Masuk Ruang (`0` pertanyaan / setelah `Sesi Baru`)**: Hanya karakter Sinta di panggung kiri yang menyapa lewat **Balon Sambutan Awal** (dengan efek ketik perlahan). Meja kanan **tidak mengulang gelembung sambutan** dan langsung tampil lega menampilkan *“Mau mulai dari mana hari ini?”* beserta 4 kartu jalur bantuan cepat.
2. **Saat Percakapan Berjalan (`1+` pertanyaan)**: Balon sambutan di atas kepala Sinta otomatis menyusut menjadi **lencana status ekspresi kompak** dengan gelombang suara aktif (`Sedang menjelaskan ViDCon... →`), sosok Sinta tampil lebih besar, sementara seluruh ucapan Sinta mengalir pada gelembung percakapan kanan yang memiliki **ekor balon bicara (`◄`) mengarah ke sisi Sinta**.
3. **Pada Ponsel (`< 1024px`)**: Strip resepsionis awal (`144,5px`) otomatis merapat menjadi bilah status satu baris (`65,3px`) segera setelah percakapan dimulai agar ruang baca chat tetap maksimal.

---

## 2. Diagram Siklus Sinkronisasi Karakter Sinta 3D ↔ Meja Percakapan

```mermaid
stateDiagram-v2
    [*] --> SambutanAwal: Masuk /sinta atau klik Sesi Baru
    SambutanAwal --> Menyimak: Pengguna mulai mengetik (pose headset)
    SambutanAwal --> Berpikir: Pengguna klik jalur cepat / chip

    Menyimak --> Berpikir: Kirim pertanyaan (pose tanya)
    Menyimak --> SambutanAwal: Input dikosongkan (belum ada chat)
    Menyimak --> Siap: Input dikosongkan (sudah ada chat)

    Berpikir --> MengetikTeks: ~360ms siap (Pose berganti ke topik)
    MengetikTeks --> MunculPoin: Paragraf selesai diketik / klik Tampilkan semua
    MunculPoin --> SerahLampiran: Poin centang tampil berurutan
    SerahLampiran --> Siap: Kartu indikator DB, tombol layanan, & auto-fokus input

    Siap --> Menyimak: Langsung ketik tanpa klik kotak input
    Siap --> Berpikir: Klik chip saran lanjutan / minta layanan
    Siap --> SambutanAwal: Klik Sesi Baru
```

---

## 3. Peta 7 Pose Karakter Sinta 3D & Pemicu Kontekstual

| Pose (`PoseSintaId`) | Aset WebP | Konteks Pemicu Otomatis |
| --- | --- | --- |
| `sapa` | `sinta-01-sapa.webp` | Sambutan awal ruangan, sapaan hangat, dan panduan umum. |
| `terbuka` | `sinta-02-terbuka.webp` | Penjelasan jaminan layanan **100% Nol Rupiah** & keterbukaan bagi semua kalangan. |
| `tablet` | `sinta-03-tablet.webp` | Pemaparan indikator terverifikasi MySQL, publikasi BPS, dan panduan lengkap data skripsi. |
| `tunjuk` | `sinta-04-tunjuk.webp` | Panduan pendaftaran & jadwal konsultasi virtual **ViDCon**. |
| `papar` | `sinta-05-papar.webp` | Pengarahan layanan **BPS Pusat RI** (ROMANTIK, SILASTIK, StatInaLab, Web API), Desa Cantik, & tampilan layanan terkait. |
| `tanya` | `sinta-06-tanya.webp` | Fase *berpikir* singkat (~360ms) dan pemanduan formulir **Permintaan Data Resmi**. |
| `headset` | `sinta-07-headset.webp` | Saat pengguna sedang mengetik (*Menyimak*) serta panduan **Pengaduan, SKD, Jam Layanan, & Jalur Inklusif**. |

---

## 4. Katalog 14 Layanan Resmi (`src/lib/sinta-ui/katalog-layanan.ts`)

Seluruh layanan dapat diakses dari **Laci Direktori Layanan** (`SintaDirektoriDrawer.tsx`, dilengkapi pencarian, 4 tab kelompok, tombol *"Tanya Sinta"*, serta penutupan via `Esc` & klik luar) maupun langsung dari percakapan:

| Kelompok | Daftar Layanan | Jenis Integrasi |
| --- | --- | --- |
| **Web PeSTa (5)** | ViDCon (0 Rp), Permintaan Data Resmi, Dashboard Data Strategis, Pengaduan & Feedback Publik, Asisten WhatsApp Beregam 24/7 | Membuka langsung modal asli (`VidconModal`, `PermintaanDataModal`, `PengaduanModal`), rute internal `/dashboard`, dan WA Beregam. |
| **BPS Kab. Musi Rawas (3)** | Website Resmi (`musirawaskab.bps.go.id`), Desa Cantik Musi Rawas (`descan1605.bpskabmusirawas.com`), Survei Kebutuhan Data (`SKD 1605`) | Tautan resmi aman (`noopener noreferrer`) + informasi kontekstual. |
| **BPS RI Pusat (6)** | ROMANTIK, SILASTIK, Perpustakaan Digital BPS, StatInaLab, Web API Developer (Domain 1605), PST BPS RI Pusat | Panduan perbedaan fungsi + tautan langsung ke portal nasional. |

---

## 5. Rekayasa Interaksi Halus (v16 & v16.1)

### A. Mesin Ketik Bertahap Adaptif (`src/lib/sinta-ui/ketik-bertahap.ts`)
- **Kecepatan Adaptif & Jeda Tanda Baca**: Fungsi `hitungLangkahKetik()` menyesuaikan potongan karakter (2 karakter/24ms untuk jawaban singkat, 3 karakter/20ms untuk sedang, hingga 5 karakter/16ms untuk jawaban panjang `> 520` karakter) ditambah jeda napas alami (`+85ms` pada `.`/`!`/`?`, `+45ms` pada `,`/`;`/`:`, `+95ms` pada pergantian paragraf `\n`).
- **Tiga Lapis Tampilan Jawaban (`GelembungJawabanSinta.tsx`)**:
  1. *Ucapan Utama*: Multi-paragraf (`\n\n`) dengan kursor ketik lembut (`▋`) dan tombol **`Tampilkan semua`** untuk mempercepat kapan saja.
  2. *Poin Terstruktur*: `poinRingkas` muncul satu per satu (`145ms` per butir) sesudah ucapan utama selesai; jawaban panjang dilengkapi tombol **`Salin`** dan **`Ringkas` / `Lihat lengkap`**.
  3. *Lampiran Kartu*: Kartu indikator terverifikasi MySQL muncul halus sesudah teks selesai agar layout tidak melompat saat dibaca.
- **Aksesibilitas Penuh**: Jika `Kurangi Gerak` (`a11y-diam`) aktif, seluruh jawaban langsung tampil penuh instan (`< 200ms`).

### B. Kartu Layanan *On-Demand* (Anti-Ramai)
- Secara default (`tampilkanLayananLangsung: false`), jawaban informatif (tanya data, biaya, panduan umum) **tidak otomatis menggelar 4 kartu layanan besar**, melainkan cukup menampilkan 1 tombol kompak **`Lihat X layanan terkait ▾`** (dapat dibuka/ditutup via **`Sembunyikan ▴`**).
- Kartu layanan ditampilkan langsung **hanya** apabila pengguna secara eksplisit meminta membuka formulir/layanan tertentu atau membalas di chat (mis. *"mau lihat layanannya"* / *"tampilkan layanan terkait"*), memanfaatkan `layananTerakhir` dari topik obrolan sebelumnya.

### C. Auto-Fokus, Ketik Langsung, & *Smart Auto-Scroll*
- **Tanpa Kehilangan Fokus**: Elemen `#sinta-input-pesan` tidak pernah di-`disabled` saat Sinta memproses jawaban. Pada perangkat desktop (`pointer: fine`) saat tidak ada modal terbuka, fokus otomatis kembali ke kolom chat begitu Sinta selesai menjawab.
- **Ketik Langsung dari Mana Saja**: *Listener* `keydown` global pada `window` otomatis memindahkan fokus ke `#sinta-input-pesan` saat pengguna mengetik karakter cetak non-spasi dari posisi mana pun di halaman.
- **Smart Auto-Scroll Anti-Hijack**: Mengikuti ketikan hanya saat posisi gulir dekat bagian bawah (`< 96px`), mengabaikan *intermediate scroll event* saat animasi auto-scroll turun berlangsung, dan memunculkan tombol melayang **`↓ Kembali ke jawaban Sinta`** hanya ketika pengguna sengaja menggulir naik untuk membaca pesan lama.

---

## 6. Kontrak Siap-LLM & Pagar Anti-Halusinasi (Tahap Berikutnya)

Seluruh komponen UI `/sinta` sudah dipisahkan dari sumber jawabannya melalui kontrak `SintaReplyPayload` (`src/lib/sinta-ui/panduan-ruang.ts`). Ketika mekanisme AI/LLM dihubungkan nanti, perubahan hanya terjadi pada jalur pemanggilan `/api/sinta/chat` tanpa perlu merombak komponen visual:

```mermaid
sequenceDiagram
    autonumber
    actor User as Pengunjung (/sinta)
    participant UI as SintaClient & GelembungJawabanSinta
    participant API as POST /api/sinta/chat (Tahap AI)
    participant Guard as Pagar Data (src/lib/dashboard-data/sinta.ts)
    participant DB as MySQL (beregam_indikator)
    participant LLM as LLM Worker / Provider

    User->>UI: Kirim pertanyaan statistik / layanan
    UI->>API: Kirim riwayat ringkas + konteks halaman
    API->>Guard: Cek maksud data & jalankan query ter-whitelist
    Guard->>DB: Ambil angka & sumber publikasi resmi
    DB-->>Guard: Nilai terverifikasi + token placeholder
    API->>LLM: Susun penjelasan ramah + pilih pose & ID layanan (DILARANG menulis angka baru)
    LLM-->>API: Teks bertoken + pose + layananIds
    API->>Guard: Validasi nol digit asing + ganti token dengan nilai nyata DB
    Guard-->>API: SintaReplyPayload terverifikasi (SSE / JSON)
    API-->>UI: Streaming teks ke useKetikSinta + pose Sinta 3D + kartu resmi
```
