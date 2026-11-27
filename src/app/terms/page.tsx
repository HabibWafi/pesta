import type { Metadata } from "next";
import Link from "next/link";
import HalamanInformasi from "@/components/HalamanInformasi";
import { BPS_PORTAL, INFO_PAGES } from "@/lib/site-identity";

const halaman = INFO_PAGES.ketentuan;
export const metadata: Metadata = { title: halaman.title, description: halaman.description, alternates: { canonical: halaman.path } };

export default function Ketentuan() {
  return (
    <HalamanInformasi {...halaman}>
      <section>
        <h2 className="font-bold text-slate-900">Penggunaan data</h2>
        <p>Sertakan sumber BPS, indikator, wilayah, periode, dan satuan ketika mengutip angka. Periksa catatan metodologi serta ketentuan pada publikasi sumber sebelum menggunakan data kembali.</p>
      </section>
      <section>
        <h2 className="font-bold text-slate-900">Pengajuan layanan</h2>
        <p>Konsultasi dan permintaan data melalui PeSTa tidak dipungut biaya. Isi informasi yang diperlukan agar petugas dapat menindaklanjuti pengajuan. Hindari mengirim kata sandi atau informasi pribadi yang tidak berkaitan dengan layanan.</p>
      </section>
      <section>
        <h2 className="font-bold text-slate-900">Pertanyaan tentang penggunaan situs</h2>
        <p>Hubungi <Link className="font-semibold text-indigo-700 underline" href={INFO_PAGES.kontak.path}>petugas PST</Link> untuk pertanyaan tentang penggunaan layanan, informasi yang Anda kirimkan, atau rujukan ke ketentuan yang berlaku. Kebijakan diseminasi dapat ditemukan melalui <a className="font-semibold text-indigo-700 underline" href={BPS_PORTAL}>portal resmi BPS Kabupaten Musi Rawas</a>.</p>
      </section>
    </HalamanInformasi>
  );
}
