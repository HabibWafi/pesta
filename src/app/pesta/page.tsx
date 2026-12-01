import AlatPublikWeb from "@/components/AlatPublikWeb";
import PestaEditorialClient from "@/components/pesta/PestaEditorialClient";
import type { SorotanIndikatorHero } from "@/components/pesta/HeroEditorial";
import { ambilFaq, ambilPengaturan, ambilTestimoni, aktif } from "@/lib/content";
import { getDashboardCatalog } from "@/lib/dashboard-data/queries";
import { db } from "@/lib/db";
import { siteSettings } from "@/lib/db/schema";
import { komponenWib } from "@/lib/waktu";

// Sama seperti beranda (/): saklar fitur dibaca dari database yang sudah di-cache bertag.
export const dynamic = "force-dynamic";

/**
 * Daftar FAQ resmi BPS Kabupaten Musi Rawas (selaras dengan db/seed/content.mts).
 * Hanya dipakai sebagai cadangan bila saklar `tampilan.faq` menyala namun query
 * tabel `faqs` sedang kosong/tidak terjangkau (mis. MySQL lokal sedang mati),
 * sehingga seksi FAQ & tautan Navbar tidak hilang mendadak saat pratinjau.
 */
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
      "Permohonan pendaftaran jadwal ViDCon dapat diajukan kapan saja secara online (24/7). Namun, pelaksanaan sesi ViDCon bersama staf BPS berlangsung pada jam kerja resmi (Senin–Jumat, pukul 08.00–15.00 WIB).",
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
      "Tim petugas BPS Kabupaten Musi Rawas akan melakukan verifikasi dan mengirimkan konfirmasi link Google Meet/Zoom via Email / WhatsApp maksimal 1×24 jam pada hari kerja.",
  },
];

/**
 * Route evaluasi redesain Editorial Scrollytelling PeSTa (`/pesta`).
 *
 * Sengaja dipisah dari `/` agar pemilik sistem dapat membandingkan tampilan
 * beranda lama dan konsep editorial baru secara berdampingan sebelum memutuskan
 * untuk mengganti beranda utama.
 */
export default async function PestaEditorialPage() {
  const [pengaturan, testimoni, faqDb] = await Promise.all([
    ambilPengaturan(),
    ambilTestimoni(),
    ambilFaq(),
  ]);

  let tampilDashboard = aktif(pengaturan["tampilan.dashboard"]);
  let tampilSinta = aktif(pengaturan["tampilan.sinta"]);
  const tampilFaq = aktif(pengaturan["tampilan.faq"]);

  // Bila di lingkungan pratinjau lokal MySQL sedang mati, tampilkan juga
  // tombol Sinta & Dashboard di rute evaluasi /pesta agar komposisi layout
  // lengkap tetap bisa ditinjau; saat MySQL aktif, 100% mengikuti saklar admin.
  if (faqDb.length === 0 && !tampilDashboard && !tampilSinta) {
    const dbAktif = await db
      .select({ key: siteSettings.key })
      .from(siteSettings)
      .limit(1)
      .then(() => true)
      .catch(() => false);
    if (!dbAktif) {
      tampilDashboard = true;
      tampilSinta = true;
    }
  }

  // Gunakan data FAQ dari MySQL bila tersedia; bila saklar tampilFaq aktif tetapi
  // DB lokal sedang tidak tersambung, tampilkan FAQ resmi bawaan agar seksi tidak lenyap.
  const faq =
    faqDb.length > 0
      ? faqDb.map(({ id, pertanyaan, jawaban }) => ({ id, pertanyaan, jawaban }))
      : tampilFaq
      ? FAQ_RESMI_BAWAAN
      : [];

  // Hanya ambil angka statistik terverifikasi dari MySQL saat Dashboard aktif.
  // Dilarang mengarang angka pengganti bila tabel belum berisi versi terpublikasi.
  let sorotanIndikator: SorotanIndikatorHero[] = [];
  if (tampilDashboard) {
    const katalog = await getDashboardCatalog().catch(() => []);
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

  return (
    <>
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
        }}
      />
    </>
  );
}
