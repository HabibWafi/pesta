import type { Metadata } from "next";
import { notFound } from "next/navigation";
import AlatPublikWeb from "@/components/AlatPublikWeb";
import { keadaanFitur, metadataFitur, PitaPratayang } from "@/components/PratayangBelumTayang";
import { aktif, ambilPengaturan } from "@/lib/content";
import { getDashboardCatalog } from "@/lib/dashboard-data/queries";
import { SINTA_PAGE } from "@/lib/site-identity";
import { komponenWib } from "@/lib/waktu";
import type { IndikatorSintaRingkas } from "@/lib/sinta-ui/panduan-ruang";
import SintaClient from "./SintaClient";

// Sama seperti Dashboard, akses pratayang bergantung pada cookie admin dan
// saklar database sehingga tidak aman bila HTML-nya disimpan sebagai statis.
export const dynamic = "force-dynamic";

/**
 * Ruang Pelayanan Statistik Digital bersama Sinta AI (`/sinta`).
 * Dijaga saklar `tampilan.sinta` di /admin/konten dan hanya membaca indikator
 * resmi terverifikasi dari MySQL tanpa pernah mengarang angka.
 */
export function generateMetadata(): Promise<Metadata> {
  return metadataFitur("tampilan.sinta", SINTA_PAGE);
}

export default async function SintaPage() {
  const keadaan = await keadaanFitur("tampilan.sinta");
  if (keadaan === "tertutup") notFound();

  const [pengaturan, katalogMentah] = await Promise.all([
    ambilPengaturan(),
    getDashboardCatalog().catch(() => []),
  ]);

  const tampilDashboard = aktif(pengaturan["tampilan.dashboard"]);
  const tahunSkd = komponenWib().tahun;

  // Hanya kirim indikator terpublikasi yang benar-benar memiliki nilai terverifikasi
  const katalogIndikator: IndikatorSintaRingkas[] = katalogMentah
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

  return (
    <>
      <AlatPublikWeb />
      {keadaan === "pratayang" && <PitaPratayang nama="Sinta (asisten AI)" />}
      <SintaClient
        katalogIndikator={katalogIndikator}
        tampilDashboard={tampilDashboard}
        tahunSkd={tahunSkd}
        pengaturan={{
          jamLayanan: pengaturan["kontak.jam_layanan"],
          alamat: pengaturan["kontak.alamat"],
          email: pengaturan["kontak.email"],
          telepon: pengaturan["kontak.telepon"],
          aduanTab: pengaturan["istilah.aduan_tab"],
          aduanSukses: pengaturan["istilah.aduan_sukses"],
        }}
      />
    </>
  );
}
