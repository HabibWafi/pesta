/**
 * Katalog terstruktur seluruh layanan PeSTa, BPS Kabupaten Musi Rawas,
 * dan BPS RI Pusat yang dipandu oleh karakter Sinta AI di Ruang PST Digital.
 */

export type PoseSintaId =
  | "sapa"
  | "terbuka"
  | "tablet"
  | "tunjuk"
  | "papar"
  | "tanya"
  | "headset";

export interface InfoPoseSinta {
  id: PoseSintaId;
  src: string;
  label: string;
  alt: string;
  aksenHex: string;
  badgeClass: string;
}

export const POSE_SINTA_RUANG: Record<PoseSintaId, InfoPoseSinta> = {
  sapa: {
    id: "sapa",
    src: "/images/sinta-3d/sinta-01-sapa.webp",
    label: "Menyambut Anda",
    alt: "Karakter 3D Sinta menyapa hangat pengunjung Ruang Pelayanan Statistik Digital BPS Musi Rawas",
    aksenHex: "#0054a6",
    badgeClass: "bg-[#0054a6]/12 text-[#0054a6] border-[#0054a6]/25",
  },
  terbuka: {
    id: "terbuka",
    src: "/images/sinta-3d/sinta-02-terbuka.webp",
    label: "Layanan 0 Rp & Terbuka",
    alt: "Karakter 3D Sinta dengan gestur terbuka menjelaskan layanan Nol Rupiah BPS",
    aksenHex: "#16794b",
    badgeClass: "bg-[#16794b]/12 text-[#16794b] border-[#16794b]/25",
  },
  tablet: {
    id: "tablet",
    src: "/images/sinta-3d/sinta-03-tablet.webp",
    label: "Membuka Rujukan Data",
    alt: "Karakter 3D Sinta memegang tablet memaparkan data dan publikasi statistik resmi",
    aksenHex: "#0054a6",
    badgeClass: "bg-[#0054a6]/12 text-[#0054a6] border-[#0054a6]/25",
  },
  tunjuk: {
    id: "tunjuk",
    src: "/images/sinta-3d/sinta-04-tunjuk.webp",
    label: "Memandu Prosedur Layanan",
    alt: "Karakter 3D Sinta menunjuk poin penting panduan konsultasi dan jadwal layanan",
    aksenHex: "#e07a16",
    badgeClass: "bg-[#e07a16]/12 text-[#b85d08] border-[#e07a16]/30",
  },
  papar: {
    id: "papar",
    src: "/images/sinta-3d/sinta-05-papar.webp",
    label: "Mengarahkan Portal Resmi",
    alt: "Karakter 3D Sinta memaparkan portal layanan resmi BPS Pusat dan Musi Rawas",
    aksenHex: "#16794b",
    badgeClass: "bg-[#16794b]/12 text-[#16794b] border-[#16794b]/25",
  },
  tanya: {
    id: "tanya",
    src: "/images/sinta-3d/sinta-06-tanya.webp",
    label: "Menyiapkan Penjelasan",
    alt: "Karakter 3D Sinta sedang menyiapkan panduan jawaban untuk pengunjung",
    aksenHex: "#e07a16",
    badgeClass: "bg-[#e07a16]/12 text-[#b85d08] border-[#e07a16]/30",
  },
  headset: {
    id: "headset",
    src: "/images/sinta-3d/sinta-07-headset.webp",
    label: "Menyimak & Siaga PST",
    alt: "Karakter 3D Sinta menggunakan headset PST siap mendengarkan kebutuhan pengunjung",
    aksenHex: "#0054a6",
    badgeClass: "bg-[#0054a6]/12 text-[#0054a6] border-[#0054a6]/25",
  },
};

export type KelompokLayanan = "pesta" | "musirawas" | "pusat";

export type AksiLayananSinta =
  | { jenis: "modal"; modal: "vidcon" | "permintaan-data" | "pengaduan"; labelTombol: string }
  | { jenis: "internal"; href: string; labelTombol: string }
  | { jenis: "external"; href: string; labelTombol: string };

export type IkonLayananId =
  | "video"
  | "file-spreadsheet"
  | "dashboard"
  | "shield-alert"
  | "message-circle"
  | "globe"
  | "map-pin"
  | "file-check"
  | "award"
  | "map"
  | "library"
  | "flask"
  | "code"
  | "building";

export interface LayananSintaItem {
  id: string;
  nama: string;
  subjudul: string;
  kelompok: KelompokLayanan;
  labelKelompok: string;
  ringkas: string;
  untukSiapa: string;
  aksen: "cobalt" | "emerald" | "amber";
  ikon: IkonLayananId;
  aksi: AksiLayananSinta;
  /** Hanya tampil bila dashboard aktif */
  butuhDashboard?: boolean;
}

export const TAUTAN_BEREGAM_WA =
  "https://api.whatsapp.com/message/NOQBDW2IPPY4D1?autoload=1&app_absent=0";

export function buatKatalogLayanan(tahunSkd: number, tampilDashboard: boolean): LayananSintaItem[] {
  const semua: LayananSintaItem[] = [
    // 1. LAYANAN WEB PESTA (LANGSUNG DI PORTAL INI)
    {
      id: "vidcon",
      nama: "ViDCon (Konsultasi Virtual)",
      subjudul: "Tatap muka daring 1-on-1 · 0 Rp",
      kelompok: "pesta",
      labelKelompok: "Layanan Web PeSTa",
      ringkas:
        "Jadwalkan sesi konsultasi statistik via Zoom/Google Meet bersama petugas ahli BPS Musi Rawas untuk skripsi, metodologi, atau indikator makro.",
      untukSiapa: "Mahasiswa, Peneliti, OPD, & Masyarakat Umum",
      aksen: "cobalt",
      ikon: "video",
      aksi: { jenis: "modal", modal: "vidcon", labelTombol: "Buka Formulir ViDCon (0 Rp)" },
    },
    {
      id: "permintaan-data",
      nama: "Permintaan Data Resmi",
      subjudul: "Tabel khusus & soft file · 0 Rp",
      kelompok: "pesta",
      labelKelompok: "Layanan Web PeSTa",
      ringkas:
        "Ajukan permintaan tabel statistik khusus Kabupaten Musi Rawas yang belum tersedia di publikasi langsung ke petugas PST.",
      untukSiapa: "OPD, Akademisi, Peneliti, & Publik",
      aksen: "emerald",
      ikon: "file-spreadsheet",
      aksi: {
        jenis: "modal",
        modal: "permintaan-data",
        labelTombol: "Ajukan Permintaan Data",
      },
    },
    {
      id: "dashboard",
      nama: "Dashboard Data Strategis",
      subjudul: "Grafik interaktif & unduh CSV",
      kelompok: "pesta",
      labelKelompok: "Layanan Web PeSTa",
      ringkas:
        "Telusuri indikator kependudukan dan sosial Kabupaten Musi Rawas lengkap dengan piramida penduduk, definisi resmi, dan unduhan CSV.",
      untukSiapa: "Perencana Daerah, Jurnalis, Mahasiswa, & Publik",
      aksen: "cobalt",
      ikon: "dashboard",
      aksi: { jenis: "internal", href: "/dashboard", labelTombol: "Buka Dashboard Data" },
      butuhDashboard: true,
    },
    {
      id: "pengaduan",
      nama: "Pengaduan & Feedback Publik",
      subjudul: "Rahasia & diawasi langsung",
      kelompok: "pesta",
      labelKelompok: "Layanan Web PeSTa",
      ringkas:
        "Sampaikan masukan mutu layanan, kendala akses, atau laporan ketidaksesuaian standar Nol Rupiah secara aman dan terlindungi.",
      untukSiapa: "Seluruh Pengguna Layanan PST",
      aksen: "amber",
      ikon: "shield-alert",
      aksi: { jenis: "modal", modal: "pengaduan", labelTombol: "Buka Form Pengaduan" },
    },
    {
      id: "beregam",
      nama: "Asisten WhatsApp Beregam",
      subjudul: "Layanan percakapan WA 24/7",
      kelompok: "pesta",
      labelKelompok: "Layanan Web PeSTa",
      ringkas:
        "Layanan otomatis WhatsApp resmi BPS Kabupaten Musi Rawas yang aktif 24 jam dan terhubung ke petugas PST pada jam kerja.",
      untukSiapa: "Warga yang nyaman berkomunikasi via WhatsApp",
      aksen: "emerald",
      ikon: "message-circle",
      aksi: {
        jenis: "external",
        href: TAUTAN_BEREGAM_WA,
        labelTombol: "Chat Beregam di WhatsApp",
      },
    },

    // 2. LAYANAN RESMI BPS KABUPATEN MUSI RAWAS
    {
      id: "portal-musirawas",
      nama: "Website Resmi BPS Musi Rawas",
      subjudul: "musirawaskab.bps.go.id",
      kelompok: "musirawas",
      labelKelompok: "BPS Kab. Musi Rawas",
      ringkas:
        "Portal resmi publikasi Kabupaten Musi Rawas Dalam Angka, Berita Resmi Statistik (BRS), infografis, dan tabel dinamis daerah.",
      untukSiapa: "Pencari buku publikasi & rilis berita statistik daerah",
      aksen: "cobalt",
      ikon: "globe",
      aksi: {
        jenis: "external",
        href: "https://musirawaskab.bps.go.id/id",
        labelTombol: "Buka Website BPS Musi Rawas",
      },
    },
    {
      id: "desa-cantik",
      nama: "Desa Cantik Musi Rawas",
      subjudul: "Desa Cinta Statistik 1605",
      kelompok: "musirawas",
      labelKelompok: "BPS Kab. Musi Rawas",
      ringkas:
        "Portal pembinaan statistik tingkat desa/kelurahan di Kabupaten Musi Rawas untuk mendukung perencanaan pembangunan berbasis data desa.",
      untukSiapa: "Perangkat Desa, Kecamatan, & Pemerhati Pembangunan Desa",
      aksen: "emerald",
      ikon: "map-pin",
      aksi: {
        jenis: "external",
        href: "https://descan1605.bpskabmusirawas.com",
        labelTombol: "Buka Portal Desa Cantik",
      },
    },
    {
      id: "skd",
      nama: `Survei Kebutuhan Data (SKD ${tahunSkd})`,
      subjudul: "Evaluasi mutu & anti-korupsi",
      kelompok: "musirawas",
      labelKelompok: "BPS Kab. Musi Rawas",
      ringkas:
        "Kuesioner resmi BPS untuk menilai kepuasan pelayanan PST, kualitas data, dan Indeks Persepsi Anti Korupsi (IPAK) Kabupaten Musi Rawas.",
      untukSiapa: "Seluruh pengunjung & pengguna data PST Musi Rawas",
      aksen: "emerald",
      ikon: "file-check",
      aksi: {
        jenis: "external",
        href: "https://skd.bps.go.id/skd/s/1605",
        labelTombol: `Isi Kuesioner SKD ${tahunSkd}`,
      },
    },

    // 3. LAYANAN NASIONAL BPS RI (PUSAT)
    {
      id: "romantik",
      nama: "ROMANTIK (Rekomendasi Statistik)",
      subjudul: "PP No. 51/1999 · Survei Sektoral",
      kelompok: "pusat",
      labelKelompok: "BPS RI Pusat",
      ringkas:
        "Portal pemberitahuan rancangan kegiatan statistik sektoral bagi OPD/instansi guna memperoleh rekomendasi metodologi sesuai Satu Data Indonesia.",
      untukSiapa: "OPD, Kementerian, & Instansi Penyelenggara Survei",
      aksen: "cobalt",
      ikon: "award",
      aksi: {
        jenis: "external",
        href: "https://romantik.web.bps.go.id",
        labelTombol: "Akses Portal ROMANTIK",
      },
    },
    {
      id: "silastik",
      nama: "SILASTIK (Data Mikro & Wilkerstat)",
      subjudul: "Data mikro anonim & peta digital",
      kelompok: "pusat",
      labelKelompok: "BPS RI Pusat",
      ringkas:
        "Layanan terpadu BPS RI untuk pengajuan data mikro anonim hasil sensus/survei serta peta batas Wilayah Kerja Statistik (Wilkerstat).",
      untukSiapa: "Peneliti, Dosen, Mahasiswa Pascasarjana, & Analis Spasial",
      aksen: "amber",
      ikon: "map",
      aksi: {
        jenis: "external",
        href: "https://silastik.bps.go.id",
        labelTombol: "Akses Portal SILASTIK",
      },
    },
    {
      id: "perpustakaan",
      nama: "Perpustakaan Digital BPS",
      subjudul: "Katalog publikasi nasional gratis",
      kelompok: "pusat",
      labelKelompok: "BPS RI Pusat",
      ringkas:
        "Koleksi lengkap buku publikasi, monografi, dan arsip statistik resmi seluruh BPS kabupaten/provinsi se-Indonesia yang dapat diunduh gratis.",
      untukSiapa: "Mahasiswa, Peneliti, & Pembaca Publikasi Statistik",
      aksen: "cobalt",
      ikon: "library",
      aksi: {
        jenis: "external",
        href: "https://perpustakaan.bps.go.id/opac/",
        labelTombol: "Buka Perpustakaan Digital",
      },
    },
    {
      id: "statinalab",
      nama: "StatInaLab",
      subjudul: "Laboratorium olah data mikro",
      kelompok: "pusat",
      labelKelompok: "BPS RI Pusat",
      ringkas:
        "Lingkungan laboratorium terkendali milik BPS RI untuk pengolahan data mikro lanjutan (Susenas, Sakernas, dll.) dalam riset kebijakan.",
      untukSiapa: "Lembaga Riset, Akademisi, & Analis Kebijakan",
      aksen: "emerald",
      ikon: "flask",
      aksi: {
        jenis: "external",
        href: "https://statinalab.bps.go.id/",
        labelTombol: "Pelajari StatInaLab",
      },
    },
    {
      id: "webapi",
      nama: "Web API BPS Developer",
      subjudul: "REST JSON · Domain 1605",
      kelompok: "pusat",
      labelKelompok: "BPS RI Pusat",
      ringkas:
        "Antarmuka pemrograman (API) resmi BPS RI bagi developer dan OPD yang ingin mengintegrasikan data statistik otomatis ke sistem/aplikasi.",
      untukSiapa: "Developer, Tim IT OPD, & Integrator Dashboard",
      aksen: "cobalt",
      ikon: "code",
      aksi: {
        jenis: "external",
        href: "https://webapi.bps.go.id/developer/",
        labelTombol: "Buka Portal Web API",
      },
    },
    {
      id: "pst-pusat",
      nama: "PST BPS RI Pusat",
      subjudul: "Layanan lintas 38 provinsi",
      kelompok: "pusat",
      labelKelompok: "BPS RI Pusat",
      ringkas:
        "Satu pintu Pelayanan Statistik Terpadu tingkat nasional BPS RI untuk perbandingan data antar-provinsi atau rujukan standar nasional.",
      untukSiapa: "Instansi Pusat, Peneliti Nasional, & Publik",
      aksen: "amber",
      ikon: "building",
      aksi: {
        jenis: "external",
        href: "https://pst.bps.go.id/",
        labelTombol: "Kunjungi PST BPS Pusat",
      },
    },
  ];

  return semua.filter((item) => !item.butuhDashboard || tampilDashboard);
}

export interface JalurPanduanAwal {
  id: string;
  judul: string;
  deskripsi: string;
  prompt: string;
  tag: string;
  aksen: "cobalt" | "emerald" | "amber";
  ikon: IkonLayananId;
}

export const JALUR_PANDUAN_AWAL: readonly JalurPanduanAwal[] = [
  {
    id: "data-publikasi",
    judul: "Cari Data & Publikasi",
    deskripsi: "Indikator resmi Musi Rawas, Dashboard Data, portal BPS, & Perpustakaan Digital.",
    prompt: "Saya ingin mencari data indikator resmi dan publikasi Kabupaten Musi Rawas",
    tag: "Data & Publikasi",
    aksen: "cobalt",
    ikon: "dashboard",
  },
  {
    id: "konsultasi-permintaan",
    judul: "Konsultasi & Permintaan Data",
    deskripsi: "Jadwalkan ViDCon 0 Rp bersama petugas, minta tabel khusus, atau chat Beregam WA.",
    prompt: "Saya butuh konsultasi statistik ViDCon atau mengajukan permintaan data khusus",
    tag: "PeSTa 0 Rp",
    aksen: "emerald",
    ikon: "video",
  },
  {
    id: "instansi-peneliti",
    judul: "Layanan Instansi & Peneliti",
    deskripsi: "Rekomendasi survei ROMANTIK, data mikro SILASTIK, StatInaLab, & Web API BPS.",
    prompt: "Apa saja layanan BPS Pusat untuk instansi OPD, peneliti, atau developer?",
    tag: "OPD & Riset",
    aksen: "cobalt",
    ikon: "award",
  },
  {
    id: "aduan-info",
    judul: "Pengaduan, SKD & Info PST",
    deskripsi: "Kanal pengaduan aman, kuesioner SKD, jam layanan WIB, serta jalur ramah inklusif.",
    prompt: "Bagaimana jam layanan PST, jalur inklusif, atau cara menyampaikan pengaduan?",
    tag: "Info & Aduan",
    aksen: "amber",
    ikon: "shield-alert",
  },
] as const;

export const SARAN_CEPAT_COMPOSER = [
  "Lihat indikator kependudukan & kemiskinan",
  "Cara daftar ViDCon gratis (0 Rp)",
  "Panduan lengkap skripsi, ViDCon & layanan data BPS",
  "Mau ajukan permintaan data khusus",
  "Apa bedanya ROMANTIK & SILASTIK?",
  "Jam operasional PST & Beregam WA",
] as const;
