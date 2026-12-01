"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, m, useInView } from "framer-motion";
import {
  ArrowRight,
  Award,
  Bot,
  Check,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileCheck2,
  FileSpreadsheet,
  Layers,
  LayoutDashboard,
  Map,
  MessageSquareHeart,
} from "lucide-react";
import type { KunciLayanan3D } from "@/components/pesta/Pesta3DCanvas";
import Pesta3DStage from "@/components/pesta/Pesta3DStage";
import {
  AmbientBlueprintDecor,
  ClipMaskHeading,
  OrganicContourBackdrop,
  OutToInMotion,
  RollText,
  ScrollSceneTransition,
} from "@/components/pesta/KineticMotionPrimitives";
import { useKurangiGerak } from "@/lib/use-kurangi-gerak";

interface LayananScrollytellingProps {
  onOpenPengaduan: () => void;
  onOpenPermintaanData: () => void;
  tampilSinta: boolean;
  tampilDashboard: boolean;
  tahunSkd: number;
}

interface ItemLayanan {
  id: KunciLayanan3D;
  kunci?: "sinta" | "dashboard";
  labelPendek: string;
  kategori: string;
  untukSiapa: string;
  judul: string;
  deskripsi: string;
  manfaat: string[];
  gambar: string;
  altGambar: string;
  aksen: "cobalt" | "emerald" | "amber";
  ikon: typeof Bot;
  aksiUtama:
    | { jenis: "internal"; label: string; href: string }
    | { jenis: "external"; label: string; href: string }
    | { jenis: "modal"; label: string; onClick: () => void };
  aksiSekunder?: { label: string; onClick: () => void };
}

const WARNA_AKSEN = {
  cobalt: {
    pill: "bg-[#0054a6]/10 text-[#0054a6]",
    tombol: "bg-[#0054a6] hover:bg-[#004080] text-white",
    centang: "bg-[#0054a6]",
  },
  emerald: {
    pill: "bg-[#16794b]/10 text-[#16794b]",
    tombol: "bg-[#16794b] hover:bg-[#115e3a] text-white",
    centang: "bg-[#16794b]",
  },
  amber: {
    pill: "bg-[#e07a16]/12 text-[#b85d08]",
    tombol: "bg-[#e07a16] hover:bg-[#c5680f] text-white",
    centang: "bg-[#e07a16]",
  },
} as const;

/**
 * Bab 02 — Layanan Utama: Interactive Fanned Arc Deck Buka-Otomatis Berbasis Gulir
 * + Objek 3D Interaktif Three.js Khusus Tiap Layanan di Panel Penjelasan.
 */
export default function LayananScrollytelling({
  onOpenPengaduan,
  onOpenPermintaanData,
  tampilSinta,
  tampilDashboard,
  tahunSkd,
}: LayananScrollytellingProps) {
  const deckRef = useRef<HTMLDivElement>(null);
  const kurangiGerak = useKurangiGerak();
  const kipasTerlihat = useInView(deckRef, { once: true, amount: 0.2 });

  const semuaLayanan: ItemLayanan[] = [
    {
      id: "layanan-sinta",
      kunci: "sinta",
      labelPendek: "Sinta AI",
      kategori: "Asisten Digital 24/7",
      untukSiapa: "Pengunjung yang membutuhkan panduan cepat kapan saja",
      judul: "Sinta (aSisten Digital)",
      deskripsi:
        "Asisten digital BPS Kabupaten Musi Rawas untuk menjawab panduan layanan dan mengarahkan Anda ke rujukan indikator resmi 24/7.",
      manfaat: [
        "Respon instan prosedur layanan PST tanpa menunggu jam kantor",
        "Penelusuran cepat topik PDRB, Inflasi, IPM, & Kependudukan",
      ],
      gambar: "/images/pesta-editorial/layanan-sinta.jpg",
      altGambar: "Ilustrasi editorial layanan Sinta aSisten Digital BPS",
      aksen: "cobalt",
      ikon: Bot,
      aksiUtama: { jenis: "internal", label: "Buka Sinta AI", href: "/sinta" },
    },
    {
      id: "layanan-dashboard",
      kunci: "dashboard",
      labelPendek: "Dashboard",
      kategori: "Visualisasi Data Strategis",
      untukSiapa: "Pengambil kebijakan, jurnalis, akademisi, & perencana daerah",
      judul: "Dashboard Data Strategis",
      deskripsi:
        "Eksplorasi grafik interaktif, piramida penduduk, dan rincian indikator makro terverifikasi Kabupaten Musi Rawas lengkap dengan unduhan CSV.",
      manfaat: [
        "Angka dan grafik bersumber langsung dari tabel resmi BPS",
        "Unduh data siap olah (CSV) disertai definisi dan catatan sumber",
      ],
      gambar: "/images/pesta-editorial/layanan-dashboard.jpg",
      altGambar: "Ilustrasi editorial Dashboard Data Strategis BPS Musi Rawas",
      aksen: "cobalt",
      ikon: LayoutDashboard,
      aksiUtama: { jenis: "internal", label: "Buka Dashboard Data", href: "/dashboard" },
    },
    {
      id: "layanan-data-statistik",
      labelPendek: "Data Resmi",
      kategori: "Permohonan Data & Publikasi",
      untukSiapa: "Warga, OPD, & peneliti pencari tabel statistik atau publikasi",
      judul: "Layanan Data Statistik",
      deskripsi:
        "Akses publikasi resmi, tabel statistik, dan Berita Resmi Statistik BPS Musi Rawas, atau kirim permohonan data khusus langsung ke petugas PST.",
      manfaat: [
        "Publikasi lengkap PDRB, perekonomian, kependudukan, & ketenagakerjaan",
        "Formulir permintaan data khusus (soft file) langsung ke tim PST",
      ],
      gambar: "/images/pesta-editorial/layanan-publikasi.jpg",
      altGambar: "Ilustrasi editorial arsip publikasi statistik resmi BPS",
      aksen: "emerald",
      ikon: FileSpreadsheet,
      aksiUtama: {
        jenis: "external",
        label: "Portal BPS Musi Rawas",
        href: "https://musirawaskab.bps.go.id",
      },
      aksiSekunder: {
        label: "Ajukan Permintaan Data",
        onClick: onOpenPermintaanData,
      },
    },
    {
      id: "layanan-romantik",
      labelPendek: "ROMANTIK",
      kategori: "PP No. 51 Tahun 1999",
      untukSiapa: "OPD, Kementerian, & Lembaga penyelenggara survei sektoral",
      judul: "ROMANTIK (Rekomendasi Statistik)",
      deskripsi:
        "Pemberitahuan rancangan kegiatan survei sektoral kepada BPS guna mendapatkan penjaminan mutu metodologi sesuai Satu Data Indonesia.",
      manfaat: [
        "Pendaftaran rancangan survei statistik sektoral secara daring",
        "Masukan resmi penjaminan konsep, definisi, & metodologi survei",
      ],
      gambar: "/images/pesta-editorial/layanan-romantik.jpg",
      altGambar: "Ilustrasi editorial layanan rekomendasi survei ROMANTIK",
      aksen: "cobalt",
      ikon: Award,
      aksiUtama: {
        jenis: "external",
        label: "Akses Portal ROMANTIK",
        href: "https://romantik.web.bps.go.id",
      },
    },
    {
      id: "layanan-skd",
      labelPendek: `SKD ${tahunSkd}`,
      kategori: "Evaluasi Kepuasan & Anti Korupsi",
      untukSiapa: "Seluruh pengguna layanan PST BPS Kabupaten Musi Rawas",
      judul: `Survei Kebutuhan Data (SKD ${tahunSkd})`,
      deskripsi:
        "Survei tahunan untuk mengukur kepuasan layanan PST, kualitas data BPS, serta Indeks Persepsi Anti Korupsi (IPAK) Kabupaten Musi Rawas.",
      manfaat: [
        "Menjadi dasar perbaikan nyata kualitas pelayanan publik BPS",
        "Menampung usulan indikator data daerah yang dibutuhkan masyarakat",
      ],
      gambar: "/images/pesta-editorial/layanan-skd.jpg",
      altGambar: "Ilustrasi editorial evaluasi kepuasan layanan SKD",
      aksen: "emerald",
      ikon: FileCheck2,
      aksiUtama: {
        jenis: "external",
        label: `Isi Kuesioner SKD ${tahunSkd}`,
        href: "https://skd.bps.go.id/skd/s/1605",
      },
    },
    {
      id: "layanan-silastik",
      labelPendek: "SILASTIK",
      kategori: "Data Mikro & Spasial",
      untukSiapa: "Peneliti, dosen, mahasiswa pascasarjana, & analis spasial",
      judul: "Data Mikro & Peta Wilkerstat",
      deskripsi:
        "Permohonan data mikro anonim terarsip hasil sensus/survei untuk riset akademik mendalam serta peta batas Wilayah Kerja Statistik digital.",
      manfaat: [
        "Akses data mikro anonim untuk analisis riset ilmiah & kebijakan",
        "Peta digital batas wilayah kerja statistik (Wilkerstat) BPS",
      ],
      gambar: "/images/pesta-editorial/layanan-silastik.jpg",
      altGambar: "Ilustrasi editorial peta topografi spasial Wilkerstat SILASTIK",
      aksen: "amber",
      ikon: Map,
      aksiUtama: {
        jenis: "external",
        label: "Akses Portal SILASTIK",
        href: "https://silastik.bps.go.id",
      },
    },
    {
      id: "layanan-pengaduan",
      labelPendek: "Pengaduan",
      kategori: "Masukan & Aspirasi Publik",
      untukSiapa: "Masyarakat yang ingin melapor kendala atau memberi masukan",
      judul: "Pengaduan & Feedback",
      deskripsi:
        "Kanal aman bagi warga untuk menyampaikan masukan mutu layanan atau melaporkan ketidaksesuaian. Kerahasiaan identitas pelapor dijamin penuh.",
      manfaat: [
        "Kerahasiaan identitas pelapor terjaga sesuai ketentuan",
        "Ditindaklanjuti langsung oleh Staf Pengawas BPS Musi Rawas",
      ],
      gambar: "/images/pesta-editorial/layanan-aduan.jpg",
      altGambar: "Ilustrasi editorial kanal pengaduan aman BPS Musi Rawas",
      aksen: "amber",
      ikon: MessageSquareHeart,
      aksiUtama: {
        jenis: "modal",
        label: "Kirim Pengaduan",
        onClick: onOpenPengaduan,
      },
    },
  ];

  // Filter fitur sesuai saklar admin (tidak disembunyikan lewat CSS)
  const daftar = semuaLayanan.filter((item) => {
    if (item.kunci === "sinta") return tampilSinta;
    if (item.kunci === "dashboard") return tampilDashboard;
    return true;
  });

  const tengahAwal = Math.min(2, Math.max(0, daftar.length - 1));
  const [indeksAktif, setIndeksAktif] = useState(tengahAwal);
  const aktifAman = Math.min(indeksAktif, Math.max(0, daftar.length - 1));
  const layanan = daftar[aktifAman] ?? daftar[0];
  const gaya = WARNA_AKSEN[layanan.aksen];

  const geser = (arah: -1 | 1) => {
    setIndeksAktif((i) => (i + arah + daftar.length) % daftar.length);
  };

  const faktorSebar = kurangiGerak || kipasTerlihat ? 1 : 0.25;

  return (
    <section
      id="layanan"
      data-pesta-chapter="layanan"
      data-pesta-tema="terang"
      className="relative w-full bg-[#f6f6f2] text-[#131c29] py-14 sm:py-28 overflow-x-clip"
    >
      <OrganicContourBackdrop tema="terang" className="absolute inset-0 z-0 opacity-85" />
      <AmbientBlueprintDecor
        tema="terang"
        labelKiri="EKOSISTEM LAYANAN PESTA"
        labelKanan={`${daftar.length} LAYANAN TERPADU`}
      />

      <ScrollSceneTransition className="relative z-10 max-w-[86.25rem] mx-auto px-4 sm:px-8">
        {/* TAJUK RATA TENGAH ANGGUN */}
        <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16">
          <OutToInMotion arah="zoom-in">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-slate-200 text-[#0054a6] text-xs font-bold shadow-xs mb-4">
              <Layers className="w-3.5 h-3.5" />
              <span>Pilih &amp; Eksplorasi Layanan</span>
            </div>
          </OutToInMotion>
          <h2 className="leading-[1.02]">
            <ClipMaskHeading>
              <span className="pesta-display block text-3xl sm:text-5xl font-extrabold uppercase tracking-tight text-[#131c29]">
                Layanan Utama
              </span>
            </ClipMaskHeading>
            <ClipMaskHeading delay={0.08}>
              <span className="pesta-serif italic block text-3xl sm:text-5xl font-normal text-[#0054a6] mt-1">
                PeSTa Musi Rawas
              </span>
            </ClipMaskHeading>
          </h2>
          <OutToInMotion arah="bawah" delay={0.12}>
            <p className="mt-4 text-sm sm:text-base text-[#526073]">
              Kipas layanan mengembang otomatis saat Anda menggulir. Klik salah satu kartu untuk melihat simbol 3D, manfaat, dan tombol akses langsung.
            </p>
          </OutToInMotion>
        </div>

        {/* KIPAS KARTU MELENGKUNG BUKA-OTOMATIS (FANNED ARC DECK) */}
        <div ref={deckRef} className="relative">
          {/* Tombol navigasi kiri / kanan */}
          <div className="hidden md:flex items-center justify-between pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 z-40 px-2">
            <button
              type="button"
              onClick={() => geser(-1)}
              aria-label="Layanan sebelumnya"
              className="pointer-events-auto w-12 h-12 rounded-full bg-white/95 hover:bg-[#0054a6] text-[#131c29] hover:text-white border border-slate-200 shadow-lg flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0054a6]"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => geser(1)}
              aria-label="Layanan berikutnya"
              className="pointer-events-auto w-12 h-12 rounded-full bg-white/95 hover:bg-[#0054a6] text-[#131c29] hover:text-white border border-slate-200 shadow-lg flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0054a6]"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {/* Panggung Fanned Arc (Desktop & Tablet) */}
          <div
            role="tablist"
            aria-label="Pilih layanan utama PeSTa"
            className="hidden md:flex items-center justify-center relative h-[390px] lg:h-[430px] select-none"
          >
            {daftar.map((item, idx) => {
              let offset = idx - aktifAman;
              const setengah = Math.floor(daftar.length / 2);
              if (offset > setengah) offset -= daftar.length;
              if (offset < -setengah) offset += daftar.length;

              const jarak = Math.abs(offset);
              const aktif = offset === 0;
              const rotasi = kurangiGerak ? 0 : offset * 5.2 * faktorSebar;
              const geserX = offset * 158 * faktorSebar;
              const geserY = jarak * jarak * 11 * faktorSebar;
              const skala = aktif ? 1.06 : Math.max(0.84, 1 - jarak * 0.055);
              const zIndex = 30 - jarak * 4;
              const opasitas = jarak > 3 ? 0 : Math.max(0.76, 1 - jarak * 0.08);
              const Ikon = item.ikon;

              return (
                <m.button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={aktif}
                  onClick={() => setIndeksAktif(idx)}
                  animate={{
                    x: geserX,
                    y: geserY,
                    rotate: rotasi,
                    scale: skala,
                    opacity: opasitas,
                  }}
                  transition={
                    kurangiGerak
                      ? { duration: 0.01 }
                      : { type: "spring", stiffness: 210, damping: 25 }
                  }
                  style={{ zIndex }}
                  className={`group absolute w-[13.75rem] lg:w-[15.5rem] h-[20rem] lg:h-[22.25rem] rounded-[1.75rem] overflow-hidden text-left border transition-shadow focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0054a6] ${
                    aktif
                      ? "border-[#0054a6]/55 shadow-[0_28px_60px_-20px_rgba(0,84,166,0.34)] ring-2 ring-white"
                      : "border-white/70 shadow-xl shadow-slate-900/12 hover:brightness-105"
                  }`}
                >
                  <Image
                    src={item.gambar}
                    alt={item.altGambar}
                    fill
                    sizes="260px"
                    className={`object-cover transition-transform duration-500 ${
                      aktif ? "scale-105" : "group-hover:scale-105"
                    }`}
                  />
                  <div
                    aria-hidden="true"
                    className={`absolute inset-0 transition-opacity ${
                      aktif
                        ? "bg-gradient-to-t from-[#141f2e]/90 via-[#141f2e]/20 to-transparent"
                        : "bg-gradient-to-t from-[#141f2e]/85 via-[#141f2e]/30 to-[#141f2e]/15"
                    }`}
                  />

                  <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between">
                    <span className="pesta-mono text-[10px] font-semibold px-2.5 py-1 rounded-full bg-white/90 text-[#131c29]">
                      0{idx + 1}
                    </span>
                    <span className="w-8 h-8 rounded-full bg-[#141f2e]/65 backdrop-blur-md text-white flex items-center justify-center border border-white/20">
                      <Ikon className="w-3.5 h-3.5" />
                    </span>
                  </div>

                  <div className="absolute bottom-4 left-4 right-4 text-white">
                    <p className="pesta-mono text-[10px] uppercase tracking-wider text-sky-200 opacity-90">
                      {item.labelPendek}
                    </p>
                    <p className="pesta-display text-base lg:text-lg font-bold leading-snug mt-0.5 line-clamp-2">
                      {item.judul}
                    </p>
                  </div>
                </m.button>
              );
            })}
          </div>

          {/* Pemilih Horizontal Geser Halus — MOBILE */}
          <div className="md:hidden flex items-center gap-3 overflow-x-auto pb-4 snap-x snap-mandatory -mx-4 px-4">
            {daftar.map((item, idx) => {
              const aktif = idx === aktifAman;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setIndeksAktif(idx)}
                  className={`snap-center shrink-0 relative w-44 h-56 rounded-2xl overflow-hidden text-left border-2 transition-all ${
                    aktif
                      ? "border-[#0054a6] shadow-lg scale-[1.02]"
                      : "border-transparent opacity-80"
                  }`}
                >
                  <Image
                    src={item.gambar}
                    alt={item.altGambar}
                    fill
                    sizes="180px"
                    className="object-cover"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#141f2e]/90 via-transparent to-transparent"
                  />
                  <span className="absolute top-2.5 left-2.5 pesta-mono text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/90 text-[#131c29]">
                    0{idx + 1}
                  </span>
                  <p className="absolute bottom-3 left-3 right-3 text-white font-bold text-sm leading-tight">
                    {item.labelPendek}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* PANEL PENJELASAN EDITORIAL + OBJEK 3D TERBUKA KHUSUS LAYANAN AKTIF */}
        <div className="mt-8 sm:mt-10 max-w-5xl mx-auto">
          <AnimatePresence mode="wait">
            <m.div
              key={layanan.id}
              initial={kurangiGerak ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={kurangiGerak ? undefined : { opacity: 0, y: -10 }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              className="rounded-3xl bg-white border border-slate-200/90 shadow-lg shadow-slate-900/5 p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-7 items-center"
            >
              {/* Simbol Objek 3D Interaktif Non-Kotak */}
              <div className="lg:col-span-3 flex flex-col items-center justify-center relative">
                <div
                  aria-hidden="true"
                  className="absolute w-36 h-36 rounded-full"
                  style={{
                    background:
                      "radial-gradient(circle, rgba(0,84,166,0.12) 0%, rgba(22,121,75,0.06) 55%, transparent 75%)",
                  }}
                />
                <div className="relative z-10 w-40 h-40 sm:w-44 sm:h-44">
                  <Pesta3DStage
                    mode="service-emblem"
                    serviceKey={layanan.id}
                    interaktif
                  />
                </div>
                <span className="pesta-mono text-[10px] uppercase tracking-widest text-slate-400">
                  Objek 3D · {layanan.labelPendek}
                </span>
              </div>

              <div className="lg:col-span-5 space-y-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="pesta-mono text-xs font-semibold text-slate-400">
                    0{aktifAman + 1} / 0{daftar.length}
                  </span>
                  <span
                    className={`text-xs font-bold px-3 py-1 rounded-full ${gaya.pill}`}
                  >
                    {layanan.kategori}
                  </span>
                </div>

                <h3 className="pesta-display text-2xl sm:text-3xl font-extrabold text-[#131c29]">
                  {layanan.judul}
                </h3>

                <p className="text-xs font-semibold text-slate-500">
                  Cocok untuk:{" "}
                  <span className="text-[#131c29]">{layanan.untukSiapa}</span>
                </p>

                <p className="text-sm text-[#526073] leading-relaxed">
                  {layanan.deskripsi}
                </p>
              </div>

              <div className="lg:col-span-4 lg:border-l lg:border-slate-200 lg:pl-6 space-y-5">
                <ul className="space-y-2.5">
                  {layanan.manfaat.map((poin) => (
                    <li
                      key={poin}
                      className="flex items-start gap-2.5 text-xs sm:text-sm text-[#131c29]"
                    >
                      <span
                        className={`mt-1 w-4 h-4 rounded-full ${gaya.centang} text-white flex items-center justify-center shrink-0`}
                      >
                        <Check className="w-2.5 h-2.5" strokeWidth={3} />
                      </span>
                      <span>{poin}</span>
                    </li>
                  ))}
                </ul>

                <div className="flex flex-col gap-2.5 pt-1">
                  {layanan.aksiUtama.jenis === "internal" ? (
                    <Link
                      href={layanan.aksiUtama.href}
                      className={`pesta-roll-btn inline-flex items-center justify-center gap-2 min-h-11 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold shadow-xs transition-colors ${gaya.tombol}`}
                    >
                      <RollText text={layanan.aksiUtama.label} accentClassName="text-white" />
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  ) : layanan.aksiUtama.jenis === "external" ? (
                    <a
                      href={layanan.aksiUtama.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`pesta-roll-btn inline-flex items-center justify-center gap-2 min-h-11 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold shadow-xs transition-colors ${gaya.tombol}`}
                    >
                      <RollText text={layanan.aksiUtama.label} accentClassName="text-white" />
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={layanan.aksiUtama.onClick}
                      className={`pesta-roll-btn inline-flex items-center justify-center gap-2 min-h-11 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold shadow-xs transition-colors ${gaya.tombol}`}
                    >
                      <RollText text={layanan.aksiUtama.label} accentClassName="text-white" />
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}

                  {layanan.aksiSekunder && (
                    <button
                      type="button"
                      onClick={layanan.aksiSekunder.onClick}
                      className="inline-flex items-center justify-center gap-2 min-h-11 px-5 py-2.5 rounded-full border border-[#0054a6]/30 bg-[#0054a6]/5 hover:bg-[#0054a6]/10 text-[#0054a6] text-xs sm:text-sm font-bold transition-colors"
                    >
                      <span>{layanan.aksiSekunder.label}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </m.div>
          </AnimatePresence>

          {/* Navigasi pill cepat di bawah panel */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-1.5">
            {daftar.map((item, idx) => {
              const aktif = idx === aktifAman;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setIndeksAktif(idx)}
                  className={`min-h-11 sm:min-h-9 px-3.5 sm:px-3 py-2 sm:py-1.5 rounded-full text-xs font-semibold transition-colors ${
                    aktif
                      ? "bg-[#131c29] text-white"
                      : "text-slate-500 hover:text-[#131c29] hover:bg-white"
                  }`}
                >
                  {item.labelPendek}
                </button>
              );
            })}
          </div>
        </div>
      </ScrollSceneTransition>
    </section>
  );
}
