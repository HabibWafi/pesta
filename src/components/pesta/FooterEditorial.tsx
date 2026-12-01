import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Clock, ExternalLink, Mail, MapPin, Phone } from "lucide-react";
import { FormCariData } from "@/components/AlatPublikWeb";
import type { PengaturanLanding } from "@/components/HomeClient";
import { OrganicContourBackdrop } from "@/components/pesta/KineticMotionPrimitives";
import { INFO_PAGES } from "@/lib/site-identity";

interface FooterEditorialProps {
  tampilDashboard: boolean;
  tampilFaq: boolean;
  pengaturan: PengaturanLanding;
  onOpenVidcon: () => void;
}

/**
 * Penutup halaman bergaya Notched Framed Dark Panel — disesuaikan dengan
 * identitas resmi BPS Kabupaten Musi Rawas (bingkai lembut + panel slate-navy).
 */
export default function FooterEditorial({
  tampilDashboard,
  tampilFaq,
  pengaturan,
  onOpenVidcon,
}: FooterEditorialProps) {
  return (
    <footer className="bg-[#f6f6f2] px-3 sm:px-5 lg:px-7 pt-4 pb-6">
      <div className="max-w-[87.5rem] mx-auto">
        {/* Bingkai luar lembut beraksen biru muda BPS + Panel Gelap Ber-Notch di Atas */}
        <div className="relative rounded-[2.25rem] bg-[#dbe6f2] p-2.5 sm:p-4 shadow-sm">
          {/* Notch tengah atas yang menyatu dengan panel gelap */}
          <div className="relative rounded-[1.85rem] bg-[#141f2e] text-slate-300 pt-14 pb-10 px-6 sm:px-10 lg:px-14 overflow-hidden">
            <OrganicContourBackdrop tema="gelap" className="absolute inset-0 z-0 opacity-90" />

            {/* Lencana Logo Tengah Atas (elemen notch) */}
            <div className="relative z-10 flex flex-col items-center text-center space-y-5 pb-12 border-b border-white/10">
              <div className="w-14 h-14 rounded-2xl bg-white p-1 shadow-lg flex items-center justify-center">
                <Image
                  src="/images/pesta_logo.png"
                  alt="Logo PESTA BPS Kabupaten Musi Rawas"
                  width={56}
                  height={56}
                  className="object-contain rounded-xl w-full h-full"
                />
              </div>

              <p className="pesta-mono text-[11px] uppercase tracking-[0.22em] text-sky-300 font-semibold">
                BPS Kabupaten Musi Rawas · Pelayanan Statistik Digital
              </p>

              <h2 className="leading-[1.06] max-w-3xl">
                <span className="pesta-display text-3xl sm:text-5xl lg:text-6xl font-extrabold text-white">
                  Data Akurat{" "}
                </span>
                <span className="pesta-serif italic text-3xl sm:text-5xl lg:text-6xl font-normal text-sky-300">
                  Membangun
                </span>
                <br />
                <span className="pesta-display text-3xl sm:text-5xl lg:text-6xl font-extrabold text-white">
                  Musi Rawas{" "}
                </span>
                <span className="pesta-serif italic text-3xl sm:text-5xl lg:text-6xl font-normal text-emerald-300">
                  Lebih Maju.
                </span>
              </h2>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={onOpenVidcon}
                  className="inline-flex items-center gap-2 min-h-11 px-6 py-2.5 rounded-full bg-[#0054a6] hover:bg-[#0b66c2] text-white text-sm font-bold shadow-md transition-colors"
                >
                  <span>Jadwalkan ViDCon (0 Rp)</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-bold">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" aria-hidden="true" />
                  100% Layanan Nol Rupiah
                </span>
              </div>
            </div>

            {/* Grid 3 Kolom Simetris di Dalam Panel Gelap */}
            <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-10 py-10 border-b border-white/10">
              <div className="space-y-3.5">
                <h3 className="pesta-mono text-[11px] font-bold uppercase tracking-[0.2em] text-sky-300">
                  Navigasi Halaman
                </h3>
                <ul className="space-y-2.5 text-sm">
                  <li>
                    <a href="#hero" className="hover:text-white transition-colors">
                      Beranda
                    </a>
                  </li>
                  <li>
                    <a href="#layanan" className="hover:text-white transition-colors">
                      Layanan Utama PeSTa
                    </a>
                  </li>
                  <li>
                    <a href="#integrasi" className="hover:text-white transition-colors">
                      Integrasi Nasional BPS RI
                    </a>
                  </li>
                  <li>
                    <a href="#vidcon" className="hover:text-white transition-colors">
                      Alur Konsultasi ViDCon
                    </a>
                  </li>
                  <li>
                    <a href="#layanan-khusus" className="hover:text-white transition-colors">
                      Inovasi Beregam &amp; Desa Cantik
                    </a>
                  </li>
                  <li>
                    <a href="#nol-rupiah" className="hover:text-white transition-colors">
                      Video Integritas Nol Rupiah
                    </a>
                  </li>
                  {tampilFaq && (
                    <li>
                      <a href="#faq" className="hover:text-white transition-colors">
                        Pertanyaan Umum (FAQ)
                      </a>
                    </li>
                  )}
                  <li>
                    <a href="#kontak" className="hover:text-white transition-colors">
                      Kontak &amp; Pengaduan PST
                    </a>
                  </li>
                </ul>
              </div>

              <div className="space-y-4">
                <h3 className="pesta-mono text-[11px] font-bold uppercase tracking-[0.2em] text-sky-300">
                  Jam Operasional &amp; Pencarian
                </h3>
                <div className="rounded-2xl bg-white/[0.05] border border-white/10 p-4 flex items-start gap-3">
                  <Clock className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <p className="text-sm text-slate-200 whitespace-pre-line leading-relaxed">
                    {pengaturan["kontak.jam_layanan"]}
                  </p>
                </div>
                {tampilDashboard && <FormCariData />}
              </div>

              <div className="space-y-3.5">
                <h3 className="pesta-mono text-[11px] font-bold uppercase tracking-[0.2em] text-sky-300">
                  Kantor BPS Musi Rawas
                </h3>
                <ul className="space-y-3 text-sm text-slate-300">
                  <li className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 text-sky-400 shrink-0 mt-1" />
                    <span>{pengaturan["kontak.alamat"]}</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <Mail className="w-4 h-4 text-sky-400 shrink-0" />
                    <span>{pengaturan["kontak.email"]}</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span className="pesta-mono">{pengaturan["kontak.telepon"]}</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Baris Bawah Portal Ekosistem & Tautan Bandingkan */}
            <div className="relative z-10 pt-7 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-400">
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-4">
                <p>© {new Date().getFullYear()} BPS Kabupaten Musi Rawas.</p>
                <Link
                  href="/"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-white/20 hover:border-white/50 text-slate-200 hover:text-white transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Bandingkan Beranda Lama (/)</span>
                </Link>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
                {Object.values(INFO_PAGES).map(({ path, title }) => (
                  <Link
                    key={path}
                    href={path}
                    className="hover:text-white hover:underline transition-colors"
                  >
                    {title}
                  </Link>
                ))}
                <a
                  href="https://musirawaskab.bps.go.id"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors inline-flex items-center gap-1"
                >
                  Portal BPS Musi Rawas
                  <ExternalLink className="w-3 h-3" />
                </a>
                <a
                  href="https://pst.bps.go.id"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors inline-flex items-center gap-1"
                >
                  PST BPS RI
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
