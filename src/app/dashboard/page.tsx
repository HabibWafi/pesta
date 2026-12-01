import type { Metadata } from "next";
import { notFound } from "next/navigation";
import AlatPublikWeb from "@/components/AlatPublikWeb";
import { keadaanFitur, metadataFitur, PitaPratayang } from "@/components/PratayangBelumTayang";
import { aktif, ambilPengaturan } from "@/lib/content";
import { DASHBOARD_PAGE } from "@/lib/site-identity";
import { getDashboardCatalog, getDatasetDetail } from "@/lib/dashboard-data/queries";
import { MAX_QUERY_LENGTH } from "@/lib/mcp-tools";
import type { DatasetDetail } from "@/lib/schemas/dashboard-data";
import DashboardOverview from "./DashboardOverview";
import DashboardClient, {
  type DashboardInitialSelection,
  type FeaturedTrendMap,
} from "./DashboardClient";

// Wajib dinamis karena keputusan tayang/pratayang bergantung pada nilai
// database dan cookie admin. Respons ini tidak boleh menjadi 404 bersama
// yang tersimpan lalu disajikan kembali kepada petugas atau warga.
export const dynamic = "force-dynamic";

/**
 * Saklar `tampilan.dashboard` memungkinkan verifikasi internal dan rollback
 * cepat tanpa menghapus data atau riwayat publikasi.
 */
export function generateMetadata(): Promise<Metadata> {
  return metadataFitur("tampilan.dashboard", DASHBOARD_PAGE);
}

function single(value: string | string[] | undefined, max: number): string | undefined {
  const result = Array.isArray(value) ? value[0] : value;
  return result && result.length <= max ? result : undefined;
}

/**
 * Mengekstrak seri historis tunggal terverifikasi untuk mini sparkline kartu KPI.
 * Hanya mengembalikan titik bila dataset benar-benar memiliki >= 2 periode
 * tanpa mencampur wilayah atau dimensi yang berbeda (tidak pernah mengarang data).
 */
function ekstrakTrenSorotan(detail: DatasetDetail | null): { periode: string; nilai: number }[] {
  if (!detail || detail.periods.length < 2) return [];
  const defaultDims = Object.fromEntries(
    Object.entries(detail.dimensionOptions)
      .filter(([, options]) => options.includes("Total"))
      .map(([key]) => [key, "Total"])
  );

  const kandidat = detail.observations.filter((row) => {
    if (row.wilayahLevel !== "kabupaten") return false;
    if (!Number.isFinite(Number(row.nilai))) return false;
    return Object.entries(defaultDims).every(([key, val]) => row.dimensi[key] === val);
  });

  const periodeUnik = new Set(kandidat.map((row) => row.periodeKode));
  if (periodeUnik.size < 2 || periodeUnik.size !== kandidat.length) return [];

  return [...kandidat]
    .sort((a, b) => a.tahun - b.tahun || a.periodeKode.localeCompare(b.periodeKode))
    .map((row) => ({ periode: row.periode, nilai: Number(row.nilai) }));
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const keadaan = await keadaanFitur("tampilan.dashboard");
  if (keadaan === "tertutup") notFound();

  const [hasilKatalog, rawParams, pengaturan] = await Promise.all([
    getDashboardCatalog()
      .then((datasets) => ({ datasets, gagal: false }))
      .catch((error: unknown) => {
        // Halaman pratayang tetap harus bisa diperiksa walau sumber data
        // sementara bermasalah atau migration belum selesai dijalankan.
        // Jangan mengarang data pengganti; tampilkan keadaan kosong yang jelas.
        console.error("[dashboard-data] katalog halaman gagal dimuat:", error);
        return { datasets: [], gagal: true };
      }),
    searchParams,
    ambilPengaturan(),
  ]);

  const datasets = hasilKatalog.datasets;
  const tampilSinta = aktif(pengaturan["tampilan.sinta"]);

  const featuredSlugs = datasets
    .filter((item) => item.isFeatured && item.latestValue !== null)
    .sort((a, b) => a.featuredOrder - b.featuredOrder)
    .slice(0, 4)
    .map((item) => item.slug);

  const [age, sex, ...featuredDetails] = await Promise.all([
    datasets.some((item) => item.slug === "penduduk-kelompok-umur")
      ? getDatasetDetail("penduduk-kelompok-umur").catch(() => null)
      : Promise.resolve(null),
    datasets.some((item) => item.slug === "penduduk-jenis-kelamin")
      ? getDatasetDetail("penduduk-jenis-kelamin").catch(() => null)
      : Promise.resolve(null),
    ...featuredSlugs.map((slug) => getDatasetDetail(slug).catch(() => null)),
  ]);

  const featuredTrends: FeaturedTrendMap = {};
  featuredSlugs.forEach((slug, idx) => {
    const seri = ekstrakTrenSorotan(featuredDetails[idx] ?? null);
    if (seri.length >= 2) {
      featuredTrends[slug] = seri;
    }
  });

  const dimensions = Object.fromEntries(
    Object.entries(rawParams)
      .filter(
        ([key, value]) =>
          key.startsWith("dim.") && key.length > 4 && key.length <= 84 && single(value, 160)
      )
      .map(([key, value]) => [key.slice(4), single(value, 160)!])
  );
  const view = single(rawParams.view, 20);
  const allowedViews = new Set(["number", "line", "bar", "stacked", "composition", "map"]);
  const areaLevel = single(rawParams.areaLevel, 20);
  const allowedAreaLevels = new Set(["kabupaten", "kecamatan", "desa"]);
  const initialSelection: DashboardInitialSelection = {
    slug: single(rawParams.dataset, 120),
    search: single(rawParams.q, MAX_QUERY_LENGTH)?.trim(),
    period: single(rawParams.period, 40),
    areaLevel: areaLevel && allowedAreaLevels.has(areaLevel) ? areaLevel : undefined,
    areaCode: single(rawParams.areaCode, 30),
    dimensions,
    view: view && allowedViews.has(view) ? (view as DashboardInitialSelection["view"]) : undefined,
  };

  return (
    <>
      <AlatPublikWeb />
      {keadaan === "pratayang" && <PitaPratayang nama="Dashboard Data" />}
      <DashboardClient
        initialDatasets={datasets}
        initialSelection={initialSelection}
        initialLoadError={hasilKatalog.gagal}
        featuredTrends={featuredTrends}
        tampilSinta={tampilSinta}
      >
        <DashboardOverview age={age} sex={sex} tampilSinta={tampilSinta} />
      </DashboardClient>
    </>
  );
}
