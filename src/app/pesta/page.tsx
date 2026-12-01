import { permanentRedirect } from "next/navigation";

/**
 * Portal editorial kini resmi menjadi halaman utama di `/`.
 * Rute lama `/pesta` dialihkan permanen (308) ke `/` agar tautan dan bookmark tetap berfungsi.
 */
export default function PestaLegacyRedirectPage() {
  permanentRedirect("/");
}
