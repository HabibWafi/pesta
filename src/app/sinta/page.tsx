import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { keadaanFitur, metadataFitur, PitaPratayang } from "@/components/PratayangBelumTayang";
import { SINTA_PAGE } from "@/lib/site-identity";
import SintaClient from "./SintaClient";

// Sama seperti Dashboard, akses pratayang bergantung pada cookie admin dan
// saklar database sehingga tidak aman bila HTML-nya disimpan sebagai statis.
export const dynamic = "force-dynamic";

/**
 * Sinta masih dikembangkan, jadi halamannya dijaga saklar
 * `tampilan.sinta` di /admin/konten.
 *
 * Isi halamannya tetap komponen klien seperti sebelumnya (SintaClient);
 * pembungkus ini Server Component supaya saklarnya dibaca di server, bukan
 * bergantung pada JavaScript yang berjalan di peramban warga.
 */
export function generateMetadata(): Promise<Metadata> {
  return metadataFitur("tampilan.sinta", SINTA_PAGE);
}

export default async function SintaPage() {
  const keadaan = await keadaanFitur("tampilan.sinta");
  if (keadaan === "tertutup") notFound();

  return (
    <>
      {keadaan === "pratayang" && <PitaPratayang nama="Sinta (asisten AI)" />}
      <SintaClient />
    </>
  );
}
