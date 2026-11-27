import type { MetadataRoute } from "next";
import { daftarHalamanPublik } from "@/lib/public-site";
import { SITE_ORIGIN } from "@/lib/site-identity";

export const dynamic = "force-dynamic";

// Tanggal perubahan yang dipublikasikan pada tiap halaman, dalam WIB.
const perubahanHalaman: Record<string, string> = {
  "/": "2026-11-27",
  "/about": "2026-11-27",
  "/contact": "2026-11-27",
  "/terms": "2026-11-27",
  "/dashboard": "2026-11-27",
  "/sinta": "2026-11-27",
};

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const halaman = await daftarHalamanPublik();
  return halaman.map(({ path }) => ({ url: `${SITE_ORIGIN}${path}`, lastModified: perubahanHalaman[path] }));
}
