import { aktif, ambilPengaturan } from "@/lib/content/settings";
import { BPS_PORTAL, DASHBOARD_PAGE, HOME_PAGE, INFO_PAGES, PUBLIC_SERVICES, SINTA_PAGE, SITE_DESCRIPTION, SITE_NAME, SITE_ORIGIN } from "@/lib/site-identity";

export async function daftarHalamanPublik() {
  const pengaturan = await ambilPengaturan();
  return [
    HOME_PAGE,
    ...Object.values(INFO_PAGES),
    ...(aktif(pengaturan["tampilan.dashboard"]) ? [DASHBOARD_PAGE] : []),
    ...(aktif(pengaturan["tampilan.sinta"]) ? [SINTA_PAGE] : []),
  ];
}

export async function buatMarkdownPublik(ringkas: boolean) {
  const halaman = await daftarHalamanPublik();
  const daftarTautan = (items: ReadonlyArray<{ path: string; title: string; description: string }>) =>
    items.map(({ path, title, description }) => `- [${title}](${SITE_ORIGIN}${path}): ${description}`);

  return [
    `# ${SITE_NAME}`,
    "",
    `> ${SITE_DESCRIPTION}`,
    "",
    "Layanan PeSTa tersedia tanpa biaya. Saat mengutip angka, sertakan satuan, wilayah, periode, dan sumber BPS yang tertera pada data.",
    "",
    "## Halaman utama",
    "",
    ...daftarTautan(halaman.slice(1)),
    "",
    "## Layanan statistik",
    "",
    ...daftarTautan(PUBLIC_SERVICES),
    "",
    "## Untuk agen",
    "",
    ...(ringkas ? [`- [Beranda dalam Markdown](${SITE_ORIGIN}/index.md)`] : [`- [Indeks llms.txt](${SITE_ORIGIN}/llms.txt)`]),
    `- [Sitemap](${SITE_ORIGIN}/sitemap.xml)`,
    `- [Kartu server MCP](${SITE_ORIGIN}/.well-known/mcp/server-card.json): Penelusuran halaman dan katalog publik.`,
    `- [Publikasi BPS Kabupaten Musi Rawas](${BPS_PORTAL}/publication)`,
    "",
  ].join("\n");
}
