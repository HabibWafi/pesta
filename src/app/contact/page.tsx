import type { Metadata } from "next";
import Link from "next/link";
import HalamanInformasi from "@/components/HalamanInformasi";
import { ambilPengaturan } from "@/lib/content/settings";
import { BPS_PORTAL, INFO_PAGES } from "@/lib/site-identity";

const halaman = INFO_PAGES.kontak;
export const metadata: Metadata = { title: halaman.title, description: halaman.description, alternates: { canonical: halaman.path } };
export const dynamic = "force-dynamic";

export default async function Kontak() {
  const pengaturan = await ambilPengaturan();
  const email = pengaturan["kontak.email"];
  const telepon = pengaturan["kontak.telepon"];
  return (
    <HalamanInformasi {...halaman}>
      <dl className="grid gap-4 sm:grid-cols-[8rem_1fr]">
        <dt className="font-semibold text-slate-900">Kantor</dt>
        <dd>{pengaturan["kontak.alamat"]}</dd>
        <dt className="font-semibold text-slate-900">Email</dt>
        <dd><a className="text-indigo-700 underline" href={`mailto:${email}`}>{email}</a></dd>
        <dt className="font-semibold text-slate-900">Telepon</dt>
        <dd><a className="text-indigo-700 underline" href={`tel:${telepon.replace(/[^0-9+]/g, "")}`}>{telepon}</a></dd>
        <dt className="font-semibold text-slate-900">Jam layanan</dt>
        <dd className="whitespace-pre-line">{pengaturan["kontak.jam_layanan"]}</dd>
      </dl>
      <p>Gunakan <Link className="font-semibold text-indigo-700 underline" href="/#kontak">formulir pesan dan pengaduan</Link> atau kunjungi <a className="font-semibold text-indigo-700 underline" href={BPS_PORTAL}>portal resmi BPS Kabupaten Musi Rawas</a>.</p>
    </HalamanInformasi>
  );
}
