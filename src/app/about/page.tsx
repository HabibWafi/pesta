import type { Metadata } from "next";
import Link from "next/link";
import HalamanInformasi from "@/components/HalamanInformasi";
import { BPS_PORTAL, INFO_PAGES, PUBLIC_SERVICES } from "@/lib/site-identity";

const halaman = INFO_PAGES.tentang;
export const metadata: Metadata = { title: halaman.title, description: halaman.description, alternates: { canonical: halaman.path } };

export default function Tentang() {
  return (
    <HalamanInformasi {...halaman}>
      <p>PeSTa adalah portal Pelayanan Statistik Digital yang dikelola oleh BPS Kabupaten Musi Rawas. Warga dapat mencari data dan meminta bantuan petugas Pelayanan Statistik Terpadu (PST) tanpa biaya.</p>
      <ul className="list-disc space-y-3 pl-5">
        {PUBLIC_SERVICES.map((layanan) => (
          <li key={layanan.id}><Link className="font-semibold text-indigo-700 underline" href={layanan.path}>{layanan.title}</Link> — {layanan.description}</li>
        ))}
      </ul>
      <p>Temukan publikasi, tabel statistik, dan Berita Resmi Statistik di <a className="font-semibold text-indigo-700 underline" href={BPS_PORTAL}>portal resmi BPS Kabupaten Musi Rawas</a>.</p>
    </HalamanInformasi>
  );
}
