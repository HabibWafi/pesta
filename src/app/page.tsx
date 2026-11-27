import type { Metadata } from "next";
import HomeClient from "@/components/HomeClient";
import AlatPublikWeb from "@/components/AlatPublikWeb";
import { ambilPengaturan, ambilTestimoni, ambilFaq, aktif } from "@/lib/content";
import { komponenWib } from "@/lib/waktu";
import { BPS_PORTAL, CONTACT_EMAIL, CONTACT_PHONE, ORGANIZATION_NAME, PUBLIC_SERVICES, SITE_DESCRIPTION, SITE_NAME, SITE_ORIGIN } from "@/lib/site-identity";

export const metadata: Metadata = { alternates: { canonical: "/" } };

// Status fitur berasal dari database dan dapat berubah dari panel admin.
// Render per permintaan mencegah HTML halaman utama lama menahan navigasi
// Dashboard setelah saklarnya diaktifkan. Query konten tetap memakai cache
// bertag, jadi perubahan ini tidak menambah query MySQL pada tiap kunjungan.
export const dynamic = "force-dynamic";

/**
 * Halaman utama PESTA.
 *
 * Server Component: isi halaman diambil dari database di server, lalu dioper
 * ke HomeClient sebagai props. Dengan begitu konten tetap ada di HTML sumber
 * dan bisa dibaca mesin pencari maupun pembaca layar - tidak dimuat belakangan
 * lewat fetch dari browser.
 *
 * Seluruh query di lib/content di-cache dengan tag "konten" agar tiap
 * pengunjung tidak memukul MySQL. Ini penting karena Hostinger Business
 * membatasi jumlah Entry Process.
 */
export default async function Home() {
  const [pengaturan, testimoni, faq] = await Promise.all([
    ambilPengaturan(),
    ambilTestimoni(),
    ambilFaq(),
  ]);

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
          streetAddress: "Kompleks Perkantoran Pemkab Musi Rawas, Kawasan Agropolitan",
          addressLocality: "Muara Beliti",
          addressRegion: "Sumatera Selatan",
          addressCountry: "ID",
        },
        sameAs: [BPS_PORTAL, "https://www.instagram.com/bpskabmusirawas/"],
      },
      { "@type": "WebSite", "@id": situs, name: SITE_NAME, url: `${SITE_ORIGIN}/`, inLanguage: "id", publisher: { "@id": organisasi } },
      { "@type": "WebPage", "@id": `${SITE_ORIGIN}/#beranda`, url: `${SITE_ORIGIN}/`, name: SITE_NAME, description: SITE_DESCRIPTION, inLanguage: "id", isPartOf: { "@id": situs }, about: { "@id": organisasi } },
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
    <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(graph).replace(/</g, "\\u003c") }} />
    <AlatPublikWeb />
    <HomeClient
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
        testimoni: testimoni.map(({ nama, peran, instansi, pesan, rating }) => ({ nama, peran, instansi, pesan, rating })),
        faq: faq.map(({ id, pertanyaan, jawaban }) => ({ id, pertanyaan, jawaban })),
        tampilTestimoni: aktif(pengaturan["tampilan.testimoni"]),
        tampilFaq: aktif(pengaturan["tampilan.faq"]),
        tampilPeta: aktif(pengaturan["tampilan.peta"]),
        tampilInklusi: aktif(pengaturan["tampilan.inklusi"]),
        tampilSinta: aktif(pengaturan["tampilan.sinta"]),
        tampilDashboard: aktif(pengaturan["tampilan.dashboard"]),
        googleMapsKey: process.env.GOOGLE_MAPS_EMBED_KEY ?? "",
        /**
         * Tahun berjalan menurut WIB, untuk label Survei Kebutuhan Data.
         *
         * Dihitung DI SERVER lalu dioper ke bawah, bukan dipanggil langsung di
         * komponen klien. Kalau dihitung di dua tempat, halaman yang dirender
         * server tepat sebelum pergantian tahun akan berbeda dari yang
         * dihidrasi peramban sesudahnya, dan React melaporkannya sebagai
         * ketidakcocokan hidrasi. Satu nilai, satu sumber.
         *
         * Halaman ini divalidasi ulang tiap 5 menit, jadi labelnya ikut
         * berganti sendiri paling lama 5 menit setelah tahun baru - tanpa
         * perlu ada yang menyunting kode.
         */
        tahunSkd: komponenWib().tahun,
      }}
    />
    </>
  );
}
