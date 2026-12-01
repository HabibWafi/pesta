import type { Metadata } from "next";
import { JetBrains_Mono, Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import AlatPublikWeb from "@/components/AlatPublikWeb";
import PestaEditorialClient from "@/components/pesta/PestaEditorialClient";
import type { SorotanIndikatorHero } from "@/components/pesta/HeroEditorial";
import { ambilFaq, ambilPengaturan, ambilTestimoni, aktif } from "@/lib/content";
import { getDashboardCatalog } from "@/lib/dashboard-data/queries";
import type { IndikatorSintaRingkas } from "@/lib/sinta-ui/panduan-ruang";
import {
  BPS_PORTAL,
  CONTACT_EMAIL,
  CONTACT_PHONE,
  ORGANIZATION_NAME,
  PUBLIC_SERVICES,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_ORIGIN,
} from "@/lib/site-identity";
import { komponenWib } from "@/lib/waktu";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-pesta-sans",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-pesta-serif",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-pesta-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "PeSTa | Pelayanan Statistik Digital BPS Kabupaten Musi Rawas",
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/" },
};

// Status fitur berasal dari database dan dapat berubah dari panel admin.
// Query konten tetap memakai cache bertag agar tidak membebani MySQL.
export const dynamic = "force-dynamic";

const FAQ_RESMI_BAWAAN = [
  {
    id: -1,
    pertanyaan: "Apakah layanan ViDCon (Virtual Consultation) ini berbayar?",
    jawaban:
      "Tidak. Seluruh layanan ViDCon merupakan bagian dari komitmen Layanan Nol Rupiah BPS Kabupaten Musi Rawas dan diberikan secara 100% GRATIS kepada seluruh pengguna data dan stakeholder.",
  },
  {
    id: -2,
    pertanyaan: "Apakah layanan ViDCon dapat diakses di luar jam kerja?",
    jawaban:
      "Permohonan pendaftaran jadwal ViDCon dapat diajukan kapan saja secara online (24/7). Namun, pelaksanaan sesi ViDCon bersama staf BPS berlangsung pada jam kerja resmi (Senin-Jumat, pukul 08.00-15.00 WIB).",
  },
  {
    id: -3,
    pertanyaan: "Apa saja topik yang dapat dikonsultasikan melalui ViDCon?",
    jawaban:
      "Pengguna data dapat mengkonsultasikan berbagai topik statistik, antara lain: rilis indikator makro (sosial, ekonomi, kependudukan, inflasi), penjelasan konsep & definisi variabel, rekomendasi statistik sektoral, metodologi sensus/survei, serta bimbingan tugas akhir/penelitian mahasiswa.",
  },
  {
    id: -4,
    pertanyaan: "Apakah layanan ViDCon khusus untuk instansi pemerintah saja?",
    jawaban:
      "Tidak. Layanan ViDCon terbuka luas untuk umum, termasuk OPD/instansi pemerintah, akademisi, mahasiswa, peneliti, pelaku usaha, wartawan, dan seluruh lapisan masyarakat.",
  },
  {
    id: -5,
    pertanyaan: "Berapa lama konfirmasi jadwal ViDCon diberikan?",
    jawaban:
      "Tim petugas BPS Kabupaten Musi Rawas akan melakukan verifikasi dan mengirimkan konfirmasi link Google Meet/Zoom via Email / WhatsApp maksimal 1x24 jam pada hari kerja.",
  },
];

/**
 * Halaman utama (root `/`) Portal PeSTa BPS Kabupaten Musi Rawas.
 * Beranda versi sebelumnya diarsipkan khusus untuk evaluasi admin di `/admin/arsip-beranda`.
 */
export default async function Home() {
  const [pengaturan, testimoni, faqDb] = await Promise.all([
    ambilPengaturan(),
    ambilTestimoni(),
    ambilFaq(),
  ]);

  const tampilDashboard = aktif(pengaturan["tampilan.dashboard"]);
  const tampilSinta = aktif(pengaturan["tampilan.sinta"]);
  const tampilFaq = aktif(pengaturan["tampilan.faq"]);

  const faq =
    faqDb.length > 0
      ? faqDb.map(({ id, pertanyaan, jawaban }) => ({ id, pertanyaan, jawaban }))
      : tampilFaq
      ? FAQ_RESMI_BAWAAN
      : [];

  let sorotanIndikator: SorotanIndikatorHero[] = [];
  let katalogIndikator: IndikatorSintaRingkas[] = [];

  if (tampilDashboard || tampilSinta) {
    const katalog = await getDashboardCatalog().catch(() => []);
    if (tampilDashboard) {
      sorotanIndikator = katalog
        .filter((item) => item.isFeatured && item.latestValue !== null)
        .sort((a, b) => a.featuredOrder - b.featuredOrder)
        .slice(0, 3)
        .map((item) => ({
          slug: item.slug,
          nama: item.highlightTitle || item.nama,
          nilai: item.latestValue!,
          satuan: item.satuan,
          periode: item.latestPeriod,
        }));
    }
    katalogIndikator = katalog
      .filter((item) => item.latestValue !== null)
      .map((item) => ({
        slug: item.slug,
        nama: item.highlightTitle || item.nama,
        tema: item.tema,
        nilai: item.latestValue!,
        satuan: item.satuan,
        periode: item.latestPeriod,
        definisi: null,
        sumberPublikasi: null,
      }));
  }

  const organisasi = `${SITE_ORIGIN}/#organisasi`;
  const situs = `${SITE_ORIGIN}/#situs`;
  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["Organization", "GovernmentOrganization"],
        "@id": organisasi,
        name: ORGANIZATION_NAME,
        alternateName: "BPS Kabupaten Musi Rawas",
        url: BPS_PORTAL,
        email: CONTACT_EMAIL,
        telephone: CONTACT_PHONE,
        address: {
          "@type": "PostalAddress",
          streetAddress:
            "Kompleks Perkantoran Pemkab Musi Rawas, Kawasan Agropolitan",
          addressLocality: "Muara Beliti",
          addressRegion: "Sumatera Selatan",
          addressCountry: "ID",
        },
        sameAs: [BPS_PORTAL, "https://www.instagram.com/bpskabmusirawas/"],
      },
      {
        "@type": "WebSite",
        "@id": situs,
        name: SITE_NAME,
        url: `${SITE_ORIGIN}/`,
        inLanguage: "id",
        publisher: { "@id": organisasi },
      },
      {
        "@type": "WebPage",
        "@id": `${SITE_ORIGIN}/#beranda`,
        url: `${SITE_ORIGIN}/`,
        name: SITE_NAME,
        description: SITE_DESCRIPTION,
        inLanguage: "id",
        isPartOf: { "@id": situs },
        about: { "@id": organisasi },
      },
      ...PUBLIC_SERVICES.map(({ id, title, description, path }) => ({
        "@type": "GovernmentService",
        "@id": `${SITE_ORIGIN}/#layanan-${id}`,
        name: title,
        description,
        url: `${SITE_ORIGIN}${path}`,
        provider: { "@id": organisasi },
        areaServed: "Kabupaten Musi Rawas",
      })),
    ],
  };

  return (
    <div
      className={`${jakarta.variable} ${playfair.variable} ${jetbrains.variable} pesta-editorial min-h-screen flex flex-col selection:bg-[#0054a6] selection:text-white`}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(graph).replace(/</g, "\\u003c"),
        }}
      />
      <AlatPublikWeb />
      <PestaEditorialClient
        konten={{
          pengaturan: {
            "kontak.alamat": pengaturan["kontak.alamat"],
            "kontak.email": pengaturan["kontak.email"],
            "kontak.telepon": pengaturan["kontak.telepon"],
            "kontak.jam_layanan": pengaturan["kontak.jam_layanan"],
            "peta.lat": pengaturan["peta.lat"],
            "peta.lng": pengaturan["peta.lng"],
            "peta.zoom": pengaturan["peta.zoom"],
            "peta.judul": pengaturan["peta.judul"],
            "peta.jenis": pengaturan["peta.jenis"],
            "istilah.aduan_tab": pengaturan["istilah.aduan_tab"],
            "istilah.aduan_kartu": pengaturan["istilah.aduan_kartu"],
            "istilah.aduan_judul": pengaturan["istilah.aduan_judul"],
            "istilah.aduan_tombol": pengaturan["istilah.aduan_tombol"],
            "istilah.aduan_sukses": pengaturan["istilah.aduan_sukses"],
          },
          testimoni: testimoni.map(({ nama, peran, instansi, pesan, rating }) => ({
            nama,
            peran,
            instansi,
            pesan,
            rating,
          })),
          faq,
          tampilTestimoni: aktif(pengaturan["tampilan.testimoni"]),
          tampilFaq,
          tampilPeta: aktif(pengaturan["tampilan.peta"]),
          tampilInklusi: aktif(pengaturan["tampilan.inklusi"]),
          tampilSinta,
          tampilDashboard,
          googleMapsKey: process.env.GOOGLE_MAPS_EMBED_KEY ?? "",
          tahunSkd: komponenWib().tahun,
          sorotanIndikator,
          katalogIndikator,
        }}
      />
    </div>
  );
}
