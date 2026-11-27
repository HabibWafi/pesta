export const SITE_ORIGIN = "https://bpskabmusirawas.com";
export const SITE_NAME = "PeSTa — Pelayanan Statistik Digital";
export const SITE_TITLE = "PESTA | Pelayanan Statistik Digital BPS Kabupaten Musi Rawas";
export const SITE_DESCRIPTION = "Portal pelayanan statistik BPS Kabupaten Musi Rawas untuk konsultasi ViDCon, permintaan data, pengaduan, dan eksplorasi statistik resmi.";
export const ORGANIZATION_NAME = "Badan Pusat Statistik Kabupaten Musi Rawas";
export const BPS_PORTAL = "https://musirawaskab.bps.go.id/id";
export const CONTACT_EMAIL = "bps1605@bps.go.id";
export const CONTACT_PHONE = "+627337432008";

export const SITE_LINK_HEADER = `<${SITE_ORIGIN}/index.md>; rel="alternate"; type="text/markdown", <${SITE_ORIGIN}/llms.txt>; rel="describedby"; type="text/plain"`;

export const INFO_PAGES = {
  tentang: { path: "/tentang", title: "Tentang PeSTa", description: "Kenali portal pelayanan statistik digital BPS Kabupaten Musi Rawas dan layanan yang tersedia." },
  kontak: { path: "/kontak", title: "Kontak PST", description: "Alamat, email, telepon, dan jam layanan Pelayanan Statistik Terpadu BPS Kabupaten Musi Rawas." },
  ketentuan: { path: "/ketentuan", title: "Ketentuan penggunaan", description: "Panduan penggunaan layanan, pengutipan data BPS, dan pengiriman informasi melalui PeSTa." },
} as const;

export const HOME_PAGE = { path: "/", title: SITE_NAME, description: SITE_DESCRIPTION };
export const DASHBOARD_PAGE = { path: "/dashboard", title: "Dashboard Data Strategis BPS Musi Rawas", description: "Jelajahi indikator terverifikasi, lihat sumber, dan unduh data statistik resmi dalam format CSV." };
export const SINTA_PAGE = { path: "/sinta", title: "Sinta - Asisten Digital BPS Musi Rawas", description: "Panduan layanan dan pertanyaan statistik BPS Kabupaten Musi Rawas." };

export const PUBLIC_SERVICES = [
  { id: "vidcon", path: "/#vidcon", title: "Konsultasi statistik virtual (ViDCon)", description: "Ajukan jadwal konsultasi dengan petugas PST melalui formulir di beranda." },
  { id: "permintaan-data", path: "/#layanan", title: "Permintaan data statistik", description: "Gunakan tombol Ajukan Permintaan Data di beranda untuk data yang belum ditemukan." },
  { id: "pengaduan", path: "/#kontak", title: "Pengaduan dan pertanyaan layanan", description: "Gunakan kanal pengaduan atau hubungi petugas PST untuk pertanyaan layanan." },
] as const;
