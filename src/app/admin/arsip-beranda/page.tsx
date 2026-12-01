import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Archive, ArrowLeft, ExternalLink } from "lucide-react";
import HomeClient from "@/components/HomeClient";
import { getAdminSession } from "@/lib/auth";
import { ambilFaq, ambilPengaturan, ambilTestimoni, aktif } from "@/lib/content";
import { komponenWib } from "@/lib/waktu";

export const metadata: Metadata = {
  title: "Arsip Beranda Sebelumnya | Admin PeSTa",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

/**
 * Arsip beranda lama PeSTa khusus untuk tinjauan dan evaluasi oleh administrator.
 * Dilindungi berlapis oleh src/proxy.ts (/admin/*) dan getAdminSession() di sini.
 */
export default async function ArsipBerandaAdminPage() {
  const sesi = await getAdminSession();
  if (!sesi) {
    redirect("/admin/login?lanjut=%2Fadmin%2Farsip-beranda");
  }

  const [pengaturan, testimoni, faq] = await Promise.all([
    ambilPengaturan(),
    ambilTestimoni(),
    ambilFaq(),
  ]);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Pita Evaluasi Admin (khusus sesi admin, tidak muncul untuk publik) */}
      <div className="sticky top-0 z-[70] bg-[#141f2e] text-white border-b border-white/15 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-200 text-[11px] font-bold shrink-0">
              <Archive className="w-3.5 h-3.5" />
              <span>Arsip Beranda Lama</span>
            </span>
            <p className="text-xs text-slate-200 truncate">
              Tampilan beranda sebelumnya khusus evaluasi admin ({sesi.email}).
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/admin/dashboard"
              className="inline-flex min-h-9 items-center gap-1.5 px-3 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold text-white transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali ke Admin</span>
            </Link>
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-9 items-center gap-1.5 px-3 rounded-lg bg-[#0054a6] hover:bg-[#0066cc] text-xs font-bold text-white transition-colors"
            >
              <span>Beranda Aktif</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Tampilan asli HomeClient tanpa kelas .pesta-editorial */}
      <div className="flex-1">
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
            testimoni: testimoni.map(({ nama, peran, instansi, pesan, rating }) => ({
              nama,
              peran,
              instansi,
              pesan,
              rating,
            })),
            faq: faq.map(({ id, pertanyaan, jawaban }) => ({
              id,
              pertanyaan,
              jawaban,
            })),
            tampilTestimoni: aktif(pengaturan["tampilan.testimoni"]),
            tampilFaq: aktif(pengaturan["tampilan.faq"]),
            tampilPeta: aktif(pengaturan["tampilan.peta"]),
            tampilInklusi: aktif(pengaturan["tampilan.inklusi"]),
            tampilSinta: aktif(pengaturan["tampilan.sinta"]),
            tampilDashboard: aktif(pengaturan["tampilan.dashboard"]),
            googleMapsKey: process.env.GOOGLE_MAPS_EMBED_KEY ?? "",
            tahunSkd: komponenWib().tahun,
          }}
        />
      </div>
    </div>
  );
}
