import {
  buatKatalogLayanan,
  type LayananSintaItem,
  type PoseSintaId,
} from "./katalog-layanan";

/**
 * Ringkasan indikator terverifikasi dari database MySQL (getDashboardCatalog).
 * Sinta DILARANG mengarang angka di luar data yang dikirim dari server.
 */
export interface IndikatorSintaRingkas {
  slug: string;
  nama: string;
  tema: string;
  nilai: string;
  satuan: string | null;
  periode: string | null;
  definisi: string | null;
  sumberPublikasi: string | null;
}

export interface KonteksRuangSinta {
  katalogIndikator: IndikatorSintaRingkas[];
  tampilDashboard: boolean;
  tahunSkd: number;
  jamLayanan: string;
  alamat: string;
  email: string;
  telepon: string;
  /** Daftar layanan terkait dari pembahasan sebelumnya bila pengguna meminta melihatnya */
  layananTerakhir?: LayananSintaItem[];
}

/**
 * Kontrak respon standar Sinta AI.
 * Pada tahap UI/UX ini diisi oleh pemandu interaktif lokal; pada tahap
 * integrasi AI/LLM berikutnya tinggal diganti ke response `/api/sinta/chat`
 * tanpa mengubah struktur komponen UI sama sekali.
 */
export interface SintaReplyPayload {
  teks: string;
  poinRingkas?: string[];
  pose: PoseSintaId;
  statusPanggung: string;
  /** Label singkat saat Sinta sedang aktif mengetik jawaban di panggung kiri */
  labelSedangBicara?: string;
  captionPanggung: string;
  layananTerkait: LayananSintaItem[];
  /**
   * True hanya jika pengguna memang meminta membuka/melihat kartu layanan.
   * Default false agar percakapan tetap bersih dan tidak selalu ramai kartu.
   */
  tampilkanLayananLangsung?: boolean;
  indikatorTerkait?: IndikatorSintaRingkas[];
  saranLanjutan: string[];
}

export interface SintaChatMessage {
  id: string;
  pengirim: "sinta" | "pengguna";
  waktuLabel: string;
  teks: string;
  poinRingkas?: string[];
  pose?: PoseSintaId;
  statusPanggung?: string;
  labelSedangBicara?: string;
  layananTerkait?: LayananSintaItem[];
  tampilkanLayananLangsung?: boolean;
  indikatorTerkait?: IndikatorSintaRingkas[];
  saranLanjutan?: string[];
}

function cariLayanan(
  semua: LayananSintaItem[],
  ids: string[]
): LayananSintaItem[] {
  const peta = new Map(semua.map((item) => [item.id, item]));
  return ids
    .map((id) => peta.get(id))
    .filter((item): item is LayananSintaItem => Boolean(item));
}

function saringIndikatorCocok(
  katalog: IndikatorSintaRingkas[],
  teksRendah: string
): IndikatorSintaRingkas[] {
  if (katalog.length === 0) return [];
  const kataCari = teksRendah
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((k) => k.length >= 4);

  const cocok = katalog.filter((ind) => {
    const gab = `${ind.nama} ${ind.tema} ${ind.definisi ?? ""}`.toLowerCase();
    return kataCari.some((k) => gab.includes(k));
  });

  if (cocok.length > 0) return cocok.slice(0, 3);
  return katalog.slice(0, 3);
}

/**
 * Mesin pemandu interaktif tahap UI/UX.
 * Memetakan maksud pengunjung secara ramah ke pose Sinta 3D, kartu layanan
 * nyata (PeSTa, BPS Musi Rawas, BPS Pusat), serta indikator terverifikasi.
 */
export function buatBalasanPanduanSinta(
  pesanPengguna: string,
  konteks: KonteksRuangSinta
): SintaReplyPayload {
  const q = pesanPengguna.trim().toLowerCase();
  const semuaLayanan = buatKatalogLayanan(
    konteks.tahunSkd,
    konteks.tampilDashboard
  );

  // Deteksi apakah pengguna secara eksplisit meminta membuka/melihat tautan atau formulir layanan
  const mintaTampilkanLayananEksplisit =
    /(tampilkan|lihat|buka|kasih|berikan|mana|mau lihat|boleh lihat).*(layanan|tautan|link|formulir|form|portal|akses)/.test(
      q
    ) || /^(layanan terkait|tampilkan layanan|lihat layanan|mau lihat layanannya|boleh|ya tampilkan)$/i.test(q);

  // 0. Pengguna secara eksplisit meminta menampilkan layanan terkait dari obrolan sebelumnya
  if (
    /(layanan terkait|tampilkan layanan|lihat layanan|mau lihat layanannya|kasih tautannya|mana linknya|boleh tampilkan)/.test(
      q
    ) &&
    !/(romantik|silastik|vidcon|desa cantik|aduan|pengaduan|skd|beregam)/.test(q)
  ) {
    const layananSiap =
      konteks.layananTerakhir && konteks.layananTerakhir.length > 0
        ? konteks.layananTerakhir
        : cariLayanan(semuaLayanan, [
            "vidcon",
            "permintaan-data",
            "dashboard",
            "portal-musirawas",
          ]);

    return {
      teks:
        "Baik! Ini daftar layanan resmi yang berkaitan dengan topik kita tadi. Anda dapat langsung membuka formulir atau portal resminya di bawah ini.",
      pose: "papar",
      statusPanggung: "Menampilkan Layanan Terkait",
      labelSedangBicara: "Menyiapkan akses layanan terkait...",
      captionPanggung: "Silakan langsung pilih layanan resmi yang Anda perlukan.",
      layananTerkait: layananSiap,
      tampilkanLayananLangsung: true,
      saranLanjutan: [
        "Cara daftar ViDCon gratis (0 Rp)",
        "Lihat indikator kependudukan & kemiskinan",
        "Jam operasional petugas PST",
      ],
    };
  }

  // 1. Sapaan singkat
  if (/^(halo|hai|hi|hello|assalam|selamat (pagi|siang|sore|malam)|permisi)\b/.test(q) && q.length < 40) {
    return {
      teks:
        "Halo! Senang menyambut Anda di Ruang Pelayanan Statistik Digital BPS Kabupaten Musi Rawas. Saya Sinta, siap memandu kebutuhan data, publikasi, konsultasi ViDCon, maupun layanan BPS Pusat Anda hari ini. Ceritakan saja apa yang sedang Anda cari!",
      pose: "sapa",
      statusPanggung: "Menyambut Anda",
      labelSedangBicara: "Sinta sedang menyapa Anda...",
      captionPanggung: "Silakan pilih layanan atau ceritakan kebutuhan data Anda, saya siap memandu!",
      layananTerkait: cariLayanan(semuaLayanan, ["vidcon", "dashboard", "portal-musirawas"]),
      tampilkanLayananLangsung: false,
      saranLanjutan: [
        "Lihat indikator resmi Musi Rawas",
        "Saya mau daftar ViDCon gratis",
        "Panduan lengkap skripsi, ViDCon & layanan data BPS",
      ],
    };
  }

  // 1b. Panduan Lengkap Multi-Paragraf (Skripsi, Alur Layanan Data, atau Perbedaan PeSTa/Mura/Pusat)
  if (
    (/(lengkap|perbedaan|bedanya|alur|panduan|tahapan)/.test(q) &&
      /(skripsi|layanan|data|bps|vidcon|pesta|romantik|silastik)/.test(q)) ||
    (q.includes("romantik") && q.includes("silastik"))
  ) {
    const fokusPusat = q.includes("romantik") || q.includes("silastik");
    const indikatorTerkait = !fokusPusat
      ? saringIndikatorCocok(konteks.katalogIndikator, q).slice(0, 3)
      : undefined;

    if (fokusPusat) {
      return {
        teks:
          "ROMANTIK dan SILASTIK sama-sama portal resmi milik BPS RI Pusat, tetapi fungsi dan penggunanya sangat berbeda sehingga penting untuk memilih jalur yang tepat sejak awal.\n\nROMANTIK (Rekomendasi Kegiatan Statistik) ditujukan bagi instansi pemerintah, OPD, atau kementerian yang hendak menyelenggarakan survei statistik sektoral. Sesuai PP No. 51 Tahun 1999, penyelenggara menyampaikan rancangan kuesioner dan metodologi survei melalui ROMANTIK agar mendapat telaah serta rekomendasi resmi BPS sebelum pengumpulan data lapangan dilakukan.\n\nSementara itu, SILASTIK (Sistem Informasi Layanan Statistik) ditujukan bagi peneliti, dosen, mahasiswa pascasarjana, maupun instansi yang membutuhkan akses data mikro anonim hasil sensus/survei BPS (seperti Susenas atau Sakernas) serta peta digital Wilayah Kerja Statistik (Wilkerstat). Jika Anda ingin saya bukakan tautan portal resminya atau menjadwalkan pendampingan ViDCon, cukup klik tombol layanan terkait di bawah atau beri tahu saya ya.",
        poinRingkas: [
          "Pilih ROMANTIK bila instansi Anda ingin merancang survei sendiri dan butuh rekomendasi metodologi Satu Data Indonesia.",
          "Pilih SILASTIK bila Anda membutuhkan data mikro mentah (anonim) atau peta digital Wilkerstat untuk diolah lebih lanjut.",
          "Butuh ruang olah data mikro lanjutan yang aman? BPS RI juga menyediakan laboratorium StatInaLab.",
          "Masih ragu memilih jalur? Jadwalkan ViDCon (0 Rp) agar statistisi BPS Musi Rawas membantu memetakan kebutuhan Anda.",
        ],
        pose: "papar",
        statusPanggung: "Memaparkan Portal BPS Pusat",
        labelSedangBicara: "Sedang menguraikan ROMANTIK & SILASTIK...",
        captionPanggung: "Ini uraian lengkap perbedaan ROMANTIK & SILASTIK beserta tautan resminya.",
        layananTerkait: cariLayanan(semuaLayanan, ["romantik", "silastik", "statinalab", "vidcon"]),
        tampilkanLayananLangsung: mintaTampilkanLayananEksplisit,
        saranLanjutan: [
          "Jadwalkan ViDCon pendampingan ROMANTIK",
          "Pelajari Web API BPS Developer",
          "Lihat indikator resmi Musi Rawas",
        ],
      };
    }

    return {
      teks:
        "Untuk mahasiswa tingkat akhir, peneliti, maupun masyarakat yang sedang menyusun skripsi atau kajian berbasis data Kabupaten Musi Rawas, Anda bisa mengikuti alur tiga langkah praktis agar lebih hemat waktu dan seluruh angka yang dikutip tetap valid.\n\nLangkah pertama, telusuri terlebih dahulu indikator strategis yang sudah siap unduh (format CSV) pada Dashboard Data PeSTa, atau unduh buku publikasi resmi seperti Kabupaten Musi Rawas Dalam Angka dan Berita Resmi Statistik (BRS) melalui Website Resmi BPS Musi Rawas maupun Perpustakaan Digital BPS. Seluruh publikasi tersebut tersedia 100% gratis.\n\nLangkah kedua, apabila tabel variabel yang Anda cari belum tersedia pada publikasi umum, ajukan formulir Permintaan Data Resmi di portal PeSTa ini. Langkah ketiga, bila Anda ingin berdiskusi langsung mengenai definisi operasional variabel, penarikan sampel, atau metodologi analisis, cukup jadwalkan sesi tatap muka daring ViDCon (0 Rp). Tim statistisi BPS Musi Rawas akan mengirimkan tautan Zoom atau Google Meet maksimal 1×24 jam kerja.",
      poinRingkas: [
        "Tahap 1: Cek cepat angka resmi & grafik di Dashboard Data PeSTa serta publikasi PDF di musirawaskab.bps.go.id.",
        "Tahap 2: Jika belum ada di publikasi, ajukan rincian tabel khusus melalui tombol Permintaan Data Resmi (0 Rp).",
        "Tahap 3: Jika butuh bimbingan metodologi atau interpretasi indikator, daftar ViDCon (0 Rp, buka 24/7).",
        "Tahap Lanjutan: Bila riset memerlukan data mikro anonim per rumah tangga atau individu, lanjutkan melalui portal SILASTIK BPS RI.",
      ],
      pose: "tablet",
      statusPanggung: "Memaparkan Alur Lengkap Data",
      labelSedangBicara: "Sedang menguraikan panduan lengkap...",
      captionPanggung: "Saya susunkan panduan lengkap 3 langkah mencari data skripsi & konsultasi BPS.",
      layananTerkait: cariLayanan(semuaLayanan, [
        "dashboard",
        "portal-musirawas",
        "permintaan-data",
        "vidcon",
      ]),
      tampilkanLayananLangsung: mintaTampilkanLayananEksplisit,
      indikatorTerkait: indikatorTerkait && indikatorTerkait.length > 0 ? indikatorTerkait : undefined,
      saranLanjutan: [
        "Apa bedanya ROMANTIK & SILASTIK?",
        "Cara daftar ViDCon gratis (0 Rp)",
        "Apakah semua layanan benar-benar gratis?",
      ],
    };
  }

  // 2. ViDCon & Konsultasi Skripsi/Metodologi (prioritas di atas kata umum "gratis")
  if (/(vidcon|konsultasi|zoom|meet|skripsi|tugas akhir|metodologi|bimbingan)/.test(q)) {
    const langsungBukaForm =
      /(daftar|jadwalkan|buka|form|formulir|mau pakai|gunakan)/.test(q) ||
      mintaTampilkanLayananEksplisit;

    return {
      teks: langsungBukaForm
        ? "Tentu! Untuk konsultasi statistik, pembahasan metodologi survei, ataupun bimbingan data tugas akhir/skripsi, Anda dapat langsung mendaftar layanan ViDCon (Virtual Data Consultation) secara 100% gratis (Nol Rupiah) melalui tombol formulir di bawah ini."
        : "Untuk konsultasi statistik, pembahasan metodologi survei, ataupun bimbingan data tugas akhir/skripsi, Anda dapat menggunakan layanan ViDCon (Virtual Data Consultation) secara 100% gratis (Nol Rupiah).\n\nKalau Anda ingin langsung membuka formulir pendaftarannya atau melihat layanan terkait lainnya, klik tombol layanan terkait di bawah atau beri tahu saya ya.",
      poinRingkas: [
        "Pendaftaran jadwal daring buka 24/7 dan hanya butuh sekitar 2 menit.",
        "Konfirmasi tautan Zoom / Google Meet dikirim via WhatsApp & Email maks. 1×24 jam kerja.",
        "Sesi tatap muka daring berlangsung Senin–Jumat pukul 08.00–15.00 WIB (tersedia opsi Juru Bahasa Isyarat).",
      ],
      pose: "tunjuk",
      statusPanggung: "Memandu Layanan ViDCon",
      labelSedangBicara: "Sedang menjelaskan layanan ViDCon...",
      captionPanggung: "Anda bisa langsung membuka formulir ViDCon di sini. Gratis dengan konfirmasi maks. 1×24 jam!",
      layananTerkait: cariLayanan(
        semuaLayanan,
        langsungBukaForm ? ["vidcon", "beregam"] : ["vidcon", "permintaan-data", "beregam"]
      ),
      tampilkanLayananLangsung: langsungBukaForm,
      saranLanjutan: [
        "Panduan lengkap skripsi, ViDCon & layanan data BPS",
        "Buka formulir permintaan data khusus",
        "Lihat indikator resmi Musi Rawas",
      ],
    };
  }

  // 3. Biaya / Nol Rupiah / Gratis
  if (/(bayar|biaya|gratis|nol rupiah|0 rp|pungli|tarif)/.test(q)) {
    return {
      teks:
        "Seluruh pelayanan statistik pada portal PeSTa BPS Kabupaten Musi Rawas, termasuk konsultasi ViDCon, permintaan data resmi, dan eksplorasi Dashboard Data, diberikan 100% Nol Rupiah (GRATIS) serta terbuka untuk semua kalangan.",
      poinRingkas: [
        "Tanpa biaya konsultasi maupun pungutan tambahan apa pun.",
        "Terbuka untuk warga umum, mahasiswa, peneliti, media, hingga instansi OPD.",
        "Bila menemukan ketidaksesuaian standar layanan, Anda dapat langsung melaporkannya lewat kanal Pengaduan.",
      ],
      pose: "terbuka",
      statusPanggung: "Menjelaskan Layanan 0 Rp",
      labelSedangBicara: "Sedang menjelaskan jaminan 0 Rp...",
      captionPanggung: "Semua layanan konsultasi & data di PeSTa 100% Nol Rupiah dan terbuka bagi siapa saja.",
      layananTerkait: cariLayanan(semuaLayanan, ["vidcon", "permintaan-data", "pengaduan"]),
      tampilkanLayananLangsung: false,
      saranLanjutan: [
        "Jadwalkan ViDCon sekarang",
        "Jam operasional petugas PST",
        "Lihat indikator resmi Musi Rawas",
      ],
    };
  }

  // 4. Permintaan Data Khusus / Soft File / Tabel Khusus
  if (/(minta data|permintaan data|data khusus|soft file|tabel khusus|belum ada di publikasi)/.test(q)) {
    const langsungBukaForm =
      /(ajukan|buka|form|formulir|mau ajukan|daftar)/.test(q) ||
      mintaTampilkanLayananEksplisit;

    return {
      teks: langsungBukaForm
        ? "Silakan ajukan langsung rincian tabel statistik Kabupaten Musi Rawas yang Anda butuhkan melalui formulir Permintaan Data Resmi di bawah ini. Petugas PST kami akan segera memeriksa ketersediaannya secara gratis (0 Rp)."
        : "Jika tabel statistik Kabupaten Musi Rawas yang Anda butuhkan belum tersedia di publikasi atau Dashboard Data, Anda dapat mengajukannya secara gratis (0 Rp) melalui formulir Permintaan Data Resmi. Klik tombol layanan terkait bila ingin langsung membuka formulirnya ya.",
      poinRingkas: [
        "Cukup isi identitas, rincian tabel/variabel, dan cakupan tahun yang dibutuhkan.",
        "Permintaan dari kelompok rentan/disabilitas otomatis ditandai sebagai jalur prioritas.",
      ],
      pose: "tanya",
      statusPanggung: "Memandu Permintaan Data",
      labelSedangBicara: "Sedang memandu permintaan data...",
      captionPanggung: "Silakan tuliskan rincian tabel yang Anda cari lewat formulir Permintaan Data Resmi.",
      layananTerkait: cariLayanan(
        semuaLayanan,
        langsungBukaForm ? ["permintaan-data"] : ["permintaan-data", "dashboard", "portal-musirawas"]
      ),
      tampilkanLayananLangsung: langsungBukaForm,
      saranLanjutan: [
        "Saya juga butuh konsultasi ViDCon",
        "Apa bedanya ROMANTIK & SILASTIK?",
        "Lihat indikator resmi Musi Rawas",
      ],
    };
  }

  // 5. Layanan Instansi, OPD, Peneliti, & BPS Pusat (ROMANTIK, SILASTIK, StatInaLab, Web API, PST Pusat)
  if (/(romantik|silastik|statinalab|web\s?api|developer|mikro|wilkerstat|peta|pusat|sektoral|opd|instansi|peneliti)/.test(q)) {
    const idPilihan: string[] = [];
    if (q.includes("romantik") || q.includes("sektoral") || q.includes("opd")) idPilihan.push("romantik");
    if (q.includes("silastik") || q.includes("mikro") || q.includes("peta") || q.includes("wilkerstat")) idPilihan.push("silastik");
    if (q.includes("statinalab")) idPilihan.push("statinalab");
    if (q.includes("api") || q.includes("developer")) idPilihan.push("webapi");
    if (q.includes("pusat") || q.includes("provinsi")) idPilihan.push("pst-pusat");
    if (idPilihan.length < 3) {
      for (const fallback of ["romantik", "silastik", "webapi", "statinalab", "pst-pusat"]) {
        if (!idPilihan.includes(fallback) && idPilihan.length < 4) idPilihan.push(fallback);
      }
    }

    const langsungTampil =
      mintaTampilkanLayananEksplisit ||
      /tolong jelaskan cara menggunakan layanan/.test(q);

    return {
      teks:
        "BPS RI menyediakan beberapa portal layanan nasional khusus bagi instansi OPD, peneliti, dan pengembang aplikasi. Bila perlu pendampingan awal bersama tim BPS Musi Rawas sebelum mengakses portal pusat, Anda juga dapat menjadwalkan sesi ViDCon gratis.",
      poinRingkas: [
        "ROMANTIK: pemberitahuan & rekomendasi kegiatan statistik sektoral bagi OPD.",
        "SILASTIK & StatInaLab: akses data mikro anonim, peta Wilkerstat, serta laboratorium olah data riset.",
        "Web API BPS: integrasi otomatis indikator domain 1605 (Musi Rawas) dalam format REST JSON.",
      ],
      pose: "papar",
      statusPanggung: "Mengarahkan Portal BPS RI",
      labelSedangBicara: "Sedang memaparkan portal BPS RI...",
      captionPanggung: "Ini dia layanan nasional BPS Pusat yang terhubung untuk kebutuhan OPD, riset, & developer.",
      layananTerkait: cariLayanan(semuaLayanan, idPilihan),
      tampilkanLayananLangsung: langsungTampil,
      saranLanjutan: [
        "Apa bedanya ROMANTIK & SILASTIK?",
        "Jadwalkan ViDCon pendampingan ROMANTIK",
        "Lihat data & publikasi Musi Rawas",
      ],
    };
  }

  // 6. Desa Cantik
  if (/(desa cantik|descan|data desa|kelurahan)/.test(q)) {
    const langsungTampil =
      mintaTampilkanLayananEksplisit ||
      /tolong jelaskan cara menggunakan layanan/.test(q);

    return {
      teks:
        "Program Desa Cantik (Desa Cinta Statistik) adalah inovasi pembinaan BPS Kabupaten Musi Rawas untuk meningkatkan kapasitas pengelolaan data statistik di tingkat desa dan kelurahan agar perencanaan pembangunan desa lebih tepat sasaran.",
      pose: "papar",
      statusPanggung: "Memandu Inovasi Daerah",
      labelSedangBicara: "Sedang menjelaskan Desa Cantik...",
      captionPanggung: "Kenali inovasi Desa Cantik BPS Kabupaten Musi Rawas lewat portal resminya!",
      layananTerkait: cariLayanan(semuaLayanan, ["desa-cantik", "vidcon", "beregam"]),
      tampilkanLayananLangsung: langsungTampil,
      saranLanjutan: [
        "Lihat layanan inovasi Beregam WA",
        "Lihat indikator resmi Musi Rawas",
        "Layanan ROMANTIK untuk OPD",
      ],
    };
  }

  // 7. Data, Indikator, Statistik, & Publikasi
  if (/(data|indikator|penduduk|miskin|kemiskinan|umur|jenis kelamin|publikasi|brs|perpustakaan|buku|angka|statistik|dashboard|grafik|csv)/.test(q)) {
    const indikatorTerkait = saringIndikatorCocok(konteks.katalogIndikator, q);
    const adaIndikator = indikatorTerkait.length > 0;

    return {
      teks: adaIndikator
        ? "Berikut ringkasan indikator resmi Kabupaten Musi Rawas yang sudah terverifikasi di Dashboard Data kami. Anda dapat mengklik kartu indikator di bawah untuk membuka grafik lengkap & unduhan CSV, atau beri tahu saya jika ingin melihat tautan publikasi dan layanan terkait lainnya."
        : "Untuk menelusuri data resmi dan publikasi Kabupaten Musi Rawas, Anda dapat membuka Dashboard Data Strategis, Website Resmi BPS Musi Rawas, atau Perpustakaan Digital BPS RI. Klik tombol layanan terkait di bawah jika ingin langsung membuka tautannya.",
      poinRingkas: [
        "Seluruh angka pada kartu data bersumber langsung dari katalog terverifikasi BPS.",
        "Publikasi lengkap (PDF Kabupaten Musi Rawas Dalam Angka & BRS) dapat diunduh gratis di website resmi.",
      ],
      pose: "tablet",
      statusPanggung: "Membuka Rujukan Data",
      labelSedangBicara: "Sedang memaparkan data resmi...",
      captionPanggung: "Saya siapkan rujukan indikator terverifikasi serta akses cepat publikasi resmi BPS untuk Anda.",
      layananTerkait: cariLayanan(semuaLayanan, [
        "dashboard",
        "portal-musirawas",
        "perpustakaan",
        "permintaan-data",
      ]),
      tampilkanLayananLangsung: mintaTampilkanLayananEksplisit,
      indikatorTerkait: adaIndikator ? indikatorTerkait : undefined,
      saranLanjutan: [
        "Panduan lengkap skripsi, ViDCon & layanan data BPS",
        "Ajukan permintaan tabel khusus",
        "Jadwalkan ViDCon bahas data ini",
      ],
    };
  }

  // 8. Pengaduan, SKD, Jam Layanan, Inklusif, Kontak, Beregam
  if (/(aduan|pengaduan|lapor|keluhan|skd|kepuasan|jam|operasional|buka|tutup|alamat|kontak|beregam|whatsapp|wa|inklusif|disabilitas|lansia|isyarat)/.test(q)) {
    const langsungBukaAduan =
      /(buka form|lapor|buat aduan|sampaikan aduan|isi skd|chat beregam)/.test(q) ||
      mintaTampilkanLayananEksplisit;

    return {
      teks: `Tim Pelayanan Statistik Terpadu (PST) BPS Kabupaten Musi Rawas siap membantu Anda secara inklusif dan rahasia. Jam layanan tatap muka & ViDCon berlangsung pada ${konteks.jamLayanan.replace(/\n/g, " · ")}, sementara Beregam WhatsApp dan pengajuan formulir daring tetap dapat diakses 24/7.`,
      poinRingkas: [
        `Alamat PST: ${konteks.alamat}`,
        `Kontak resmi: ${konteks.email} · Telp. ${konteks.telepon}`,
        "Tersedia jalur layanan prioritas untuk lansia, ibu hamil, & penyandang disabilitas (termasuk Juru Bahasa Isyarat pada ViDCon).",
      ],
      pose: "headset",
      statusPanggung: "Siaga Pendampingan PST",
      labelSedangBicara: "Sedang menjelaskan info & aduan PST...",
      captionPanggung: "Saya siap menyambungkan Anda ke kanal pengaduan aman, kuesioner SKD, atau Beregam WA 24/7.",
      layananTerkait: cariLayanan(
        semuaLayanan,
        langsungBukaAduan ? ["pengaduan", "beregam"] : ["pengaduan", "beregam", "skd", "vidcon"]
      ),
      tampilkanLayananLangsung: langsungBukaAduan,
      saranLanjutan: [
        "Jadwalkan ViDCon prioritas",
        "Apakah semua layanan benar-benar gratis?",
        "Cari data & publikasi Musi Rawas",
      ],
    };
  }

  // 9. Fallback ramah & terarah untuk pertanyaan umum
  return {
    teks:
      "Terima kasih atas pertanyaannya. Saya siap membantu mengarahkan Anda ke layanan resmi PeSTa, data terverifikasi Kabupaten Musi Rawas, atau menyambungkan Anda dengan petugas PST kami. Coba sebutkan topik data atau layanan yang sedang Anda cari ya.",
    poinRingkas: [
      "Klik tombol layanan terkait di bawah kapan saja jika ingin membuka formulir ViDCon, Permintaan Data, atau Dashboard.",
      "Gunakan tombol Direktori Layanan di pojok atas untuk melihat seluruh 14 layanan PeSTa, BPS Musi Rawas, & BPS Pusat.",
    ],
    pose: "sapa",
    statusPanggung: "Siap Memandu Layanan",
    labelSedangBicara: "Sedang menyiapkan panduan layanan...",
    captionPanggung: "Klik Direktori Layanan di pojok atas atau beri tahu saya layanan yang ingin Anda buka!",
    layananTerkait: cariLayanan(semuaLayanan, [
      "vidcon",
      "dashboard",
      "permintaan-data",
      "beregam",
    ]),
    tampilkanLayananLangsung: mintaTampilkanLayananEksplisit,
    saranLanjutan: [
      "Panduan lengkap skripsi, ViDCon & layanan data BPS",
      "Lihat indikator kependudukan & kemiskinan",
      "Cara daftar ViDCon gratis (0 Rp)",
    ],
  };
}
