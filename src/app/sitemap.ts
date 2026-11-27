import type { MetadataRoute } from "next";
import { daftarHalamanPublik } from "@/lib/public-site";
import { SITE_ORIGIN } from "@/lib/site-identity";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const halaman = await daftarHalamanPublik();
  return halaman.map(({ path }) => ({ url: `${SITE_ORIGIN}${path}` }));
}
