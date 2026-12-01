"use client";

import { useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { m, useMotionValue, useSpring, useTransform } from "framer-motion";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Bot,
  CheckCircle2,
  CornerDownRight,
  FileSpreadsheet,
  LayoutDashboard,
  Lock,
  ShieldAlert,
  Video,
  Zap,
} from "lucide-react";
import {
  ObjekDualPathKanan,
  ObjekDualPathKiri,
} from "@/components/pesta/PestaMotionIllustrations";
import Sinta3DHeroStage from "@/components/pesta/Sinta3DHeroStage";
import {
  AmbientBlueprintDecor,
  ClipMaskHeading,
  KineticTickerRibbon,
  OrganicContourBackdrop,
  OutToInMotion,
  RollText,
  StickyCurtainTrack,
  TypewriterText,
} from "@/components/pesta/KineticMotionPrimitives";
import { useKurangiGerak } from "@/lib/use-kurangi-gerak";

const TAUTAN_BEREGAM =
  "https://api.whatsapp.com/message/NOQBDW2IPPY4D1?autoload=1&app_absent=0";

const PITA_IDENTITAS = [
  "BPS KABUPATEN MUSI RAWAS",
  "PELAYANAN STATISTIK NOL RUPIAH",
  "VIRTUAL DATA CONSULTATION (VIDCON)",
  "BEREGAM WHATSAPP 24/7",
  "DESA CINTA STATISTIK",
  "SATU DATA INDONESIA",
] as const;

export interface SorotanIndikatorHero {
  slug: string;
  nama: string;
  nilai: string;
  satuan: string | null;
  periode: string | null;
}

interface HeroEditorialProps {
  onOpenVidcon: () => void;
  onOpenPermintaanData: () => void;
  onOpenPengaduan: () => void;
  tampilSinta: boolean;
  tampilDashboard: boolean;
  sorotanIndikator: SorotanIndikatorHero[];
}

const formatAngka = (nilai: string) => {
  const num = Number(nilai);
  if (Number.isNaN(num)) return nilai;
  return new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 }).format(num);
};

/**
 * Hero 100svh Utuh — Visual Ruang Pelayanan Statistik Digital BPS Musi Rawas
 * disertai Karakter Sinta bergerak (non-kotak keluar bingkai), grid tombol aksi
 * proporsional setara ukuran (ViDCon, Permintaan Data, Form Aduan, Sinta AI,
 * & Dashboard Data), serta transisi StickyCurtainTrack ke Dual-Path.
 */
export default function HeroEditorial({
  onOpenVidcon,
  onOpenPermintaanData,
  onOpenPengaduan,
  tampilSinta,
  tampilDashboard,
  sorotanIndikator,
}: HeroEditorialProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const kurangiGerak = useKurangiGerak();

  // Efek paralaks kursor halus pada panggung Ruang PST Digital + Karakter Sinta (GPU-only)
  const ptrX = useMotionValue(0);
  const ptrY = useMotionValue(0);
  const smoothX = useSpring(ptrX, { stiffness: 120, damping: 24, mass: 0.35 });
  const smoothY = useSpring(ptrY, { stiffness: 120, damping: 24, mass: 0.35 });
  const tiltY = useTransform(smoothX, [-0.5, 0.5], [-4, 4]);
  const tiltX = useTransform(smoothY, [-0.5, 0.5], [3.5, -3.5]);

  const padaGerakKursor = (e: React.PointerEvent<HTMLDivElement>) => {
    if (kurangiGerak) return;
    const kotak = stageRef.current?.getBoundingClientRect();
    if (!kotak) return;
    ptrX.set((e.clientX - kotak.left) / Math.max(1, kotak.width) - 0.5);
    ptrY.set((e.clientY - kotak.top) / Math.max(1, kotak.height) - 0.5);
  };

  const resetKursor = () => {
    ptrX.set(0);
    ptrY.set(0);
  };

  const tautanPortal = [
    { nama: "SILASTIK", href: "https://silastik.bps.go.id", internal: false },
    { nama: "ROMANTIK", href: "https://romantik.web.bps.go.id", internal: false },
    { nama: "SKD", href: "https://skd.bps.go.id/skd/s/1605", internal: false },
    ...(tampilDashboard
      ? [{ nama: "Dashboard Data", href: "/dashboard", internal: true }]
      : []),
    { nama: "Desa Cantik", href: "https://descan1605.bpskabmusirawas.com", internal: false },
    { nama: "Beregam WA", href: TAUTAN_BEREGAM, internal: false },
  ];

  // Jumlah tombol baris kedua (Form Aduan + opsional Sinta AI & Dashboard Data)
  const jumlahBaris2 = 1 + (tampilSinta ? 1 : 0) + (tampilDashboard ? 1 : 0);

  const panggungHeroUtama = (
    <div className="relative w-full bg-[#f6f6f2] text-[#131c29] overflow-x-clip">
      <OrganicContourBackdrop tema="terang" className="absolute inset-0 z-0" />
      <div aria-hidden="true" className="pesta-grain pointer-events-none absolute inset-0 z-[1]" />
      <AmbientBlueprintDecor
        tema="terang"
        labelKiri="MUARA BELITI · 03°13'S 102°57'E"
        labelKanan="PESTA · BPS KAB. MUSI RAWAS"
        topOffsetClassName="pt-20 sm:pt-[84px]"
      />

      <div className="relative z-10 max-w-[85rem] mx-auto px-5 sm:px-8 pt-24 sm:pt-24 lg:pt-24 pb-20 sm:pb-20 lg:pb-[4.75rem] min-[1800px]:pb-10 lg:min-h-[100dvh] flex flex-col justify-between gap-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center my-auto">
          {/* KOLOM KIRI: Tipografi + Grid Tombol Aksi Setara Ukuran */}
          <div className="lg:col-span-6 space-y-5 text-center lg:text-left">
            <m.div
              initial={kurangiGerak ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 rounded-full bg-white border border-slate-200/90 shadow-xs"
            >
              <span className="flex items-center gap-1 shrink-0" aria-hidden="true">
                <span className="w-2 h-2 rounded-full bg-[#0054a6]" />
                <span className="w-2 h-2 rounded-full bg-[#16794b]" />
                <span className="w-2 h-2 rounded-full bg-[#e07a16]" />
              </span>
              <span className="text-[11px] sm:text-xs font-semibold tracking-wide text-slate-700 whitespace-nowrap">
                <TypewriterText
                  text="BPS Kabupaten Musi Rawas · Portal PeSTa"
                  kecepatanMs={24}
                  tundaMs={100}
                />
              </span>
            </m.div>

            <h1 className="pesta-display text-[clamp(2.2rem,4.1vw,3.75rem)] font-extrabold text-[#131c29] leading-[1.06]">
              <ClipMaskHeading segera>
                <span className="block">Pelayanan Statistik Digital</span>
              </ClipMaskHeading>
              <ClipMaskHeading segera delay={0.1}>
                <span className="pesta-serif italic font-medium text-[#0054a6] block mt-1">
                  Terbuka &amp; Nol Rupiah.
                </span>
              </ClipMaskHeading>
            </h1>

            <m.p
              initial={kurangiGerak ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.16 }}
              className="text-sm sm:text-base text-[#526073] max-w-xl mx-auto lg:mx-0 leading-relaxed"
            >
              Satu pintu resmi untuk{" "}
              <strong className="font-semibold text-[#131c29]">
                Virtual Data Consultation (ViDCon)
              </strong>
              , permohonan data statistik terverifikasi, rekomendasi survei sektoral, asisten digital Sinta, dan kanal pengaduan publik Kabupaten Musi Rawas.
            </m.p>

            {/* GRID TOMBOL AKSI PROPORSIONAL — SEMUA SAMA BESAR & SEJAJAR RAPI */}
            <m.div
              initial={kurangiGerak ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.52, delay: 0.22 }}
              className="space-y-3 pt-1 max-w-[38.75rem] mx-auto lg:mx-0"
            >
              {/* Baris 1: 2 Aksi Utama Setara — basis lebar rem ikut membesar saat Teks Besar 130% / zoom agar 0 huruf terpotong */}
              <div className="flex flex-wrap gap-2.5 xl:gap-3">
                <button
                  type="button"
                  onClick={onOpenVidcon}
                  className="pesta-roll-btn flex-[1_1_15.5rem] inline-flex items-center justify-center gap-2 min-h-12 px-4 xl:px-5 py-3 rounded-2xl bg-[#0054a6] hover:bg-[#004080] text-white text-[13px] xl:text-sm font-bold shadow-lg shadow-[#0054a6]/22 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0054a6]"
                >
                  <Video className="w-4 h-4 shrink-0" />
                  <RollText text="Jadwalkan ViDCon (0 Rp)" accentClassName="text-white" />
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={onOpenPermintaanData}
                  className="pesta-roll-btn flex-[1_1_15.5rem] inline-flex items-center justify-center gap-2 min-h-12 px-4 xl:px-5 py-3 rounded-2xl bg-white hover:bg-slate-50 text-[#131c29] border border-slate-300/90 text-[13px] xl:text-sm font-bold shadow-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0054a6]"
                >
                  <FileSpreadsheet className="w-4 h-4 text-[#0054a6] shrink-0" />
                  <RollText text="Ajukan Permintaan Data" accentClassName="text-[#0054a6]" />
                </button>
              </div>

              {/* Baris 2: Form Aduan Resmi + Sinta AI + Dashboard Data (basis rem bebas truncation di 1024px & Teks Besar) */}
              <div
                className={`flex flex-wrap gap-2.5 xl:gap-3 mx-auto lg:mx-0 ${
                  jumlahBaris2 === 1 ? "max-w-[16.25rem]" : ""
                }`}
              >
                <button
                  type="button"
                  onClick={onOpenPengaduan}
                  className="pesta-roll-btn flex-[1_1_10rem] inline-flex items-center justify-center gap-1.5 min-h-12 px-3.5 py-3 rounded-2xl bg-white hover:bg-amber-50/70 text-[#131c29] border border-[#e07a16]/45 text-[13px] xl:text-sm font-bold whitespace-nowrap shadow-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e07a16]"
                >
                  <ShieldAlert className="w-4 h-4 text-[#e07a16] shrink-0" />
                  <RollText text="Form Aduan" accentClassName="text-[#b85d08]" />
                </button>

                {tampilSinta && (
                  <Link
                    href="/sinta"
                    className="pesta-roll-btn flex-[1_1_9.5rem] inline-flex items-center justify-center gap-1.5 min-h-12 px-3.5 py-3 rounded-2xl bg-[#0054a6]/10 hover:bg-[#0054a6]/16 text-[#0054a6] border border-[#0054a6]/25 text-[13px] xl:text-sm font-bold whitespace-nowrap shadow-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0054a6]"
                  >
                    <Bot className="w-4 h-4 shrink-0" />
                    <RollText text="Sinta AI" accentClassName="text-[#004080]" />
                    <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                  </Link>
                )}

                {tampilDashboard && (
                  <Link
                    href="/dashboard"
                    className="pesta-roll-btn flex-[1_1_11rem] inline-flex items-center justify-center gap-1.5 min-h-12 px-3.5 py-3 rounded-2xl bg-[#16794b]/10 hover:bg-[#16794b]/16 text-[#16794b] border border-[#16794b]/25 text-[13px] xl:text-sm font-bold whitespace-nowrap shadow-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16794b]"
                  >
                    <LayoutDashboard className="w-4 h-4 shrink-0" />
                    <RollText text="Dashboard Data" accentClassName="text-[#115e3a]" />
                    <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                  </Link>
                )}
              </div>
            </m.div>
          </div>

          {/* KOLOM KANAN: Panggung Ruang PST Digital BPS + Karakter 3D Sinta Multi-Pose & Cloud Text */}
          <div
            ref={stageRef}
            onPointerMove={padaGerakKursor}
            onPointerLeave={resetKursor}
            className="lg:col-span-6 relative flex items-center justify-center pt-4 pb-2 sm:pt-20 lg:pt-28 xl:pt-24 lg:pb-0 [perspective:1100px]"
          >
            {/* Pendaran cahaya radial ringan triwarna BPS */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute w-[22.5rem] h-[22.5rem] sm:w-[28.75rem] sm:h-[28.75rem] rounded-full"
              style={{
                background:
                  "radial-gradient(circle, rgba(0,84,166,0.12) 0%, rgba(22,121,75,0.08) 45%, rgba(224,122,22,0.04) 70%, transparent 78%)",
              }}
            />

            {/* Bingkai Lengkung Arsitektural Ruang PST Digital BPS Musi Rawas (Tilt 3D Halus) */}
            <div className="relative w-full max-w-[33.75rem] sm:ml-10">
              <m.div
                style={
                  kurangiGerak
                    ? undefined
                    : { rotateX: tiltX, rotateY: tiltY, transformStyle: "preserve-3d" }
                }
                className="relative will-change-transform"
              >
                <div className="relative rounded-t-[6.5rem] rounded-bl-[2rem] rounded-br-[4.5rem] overflow-hidden aspect-[16/11] bg-[#e8eae4] border-4 border-white shadow-[0_26px_64px_-22px_rgba(19,28,41,0.28)] ring-1 ring-slate-200/80">
                  <Image
                    src="/images/pesta-editorial/hero-pst-musirawas.jpg"
                    alt="Ruang Pelayanan Statistik Terpadu Digital BPS Kabupaten Musi Rawas"
                    fill
                    priority
                    sizes="(max-width: 1024px) 95vw, 540px"
                    className="object-cover"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-tr from-[#141f2e]/65 via-[#141f2e]/12 to-transparent"
                  />

                  {/* Overlay garis gelombang data digital halus di kaca ruang PST */}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 500 120"
                    fill="none"
                    className="pointer-events-none absolute inset-x-0 bottom-0 w-full h-28 opacity-45"
                  >
                    <path
                      d="M0 92 C 90 50, 175 108, 270 64 C 350 28, 425 78, 500 42"
                      stroke="#38bdf8"
                      strokeWidth="2.5"
                    />
                    <path
                      d="M0 105 C 110 72, 195 114, 300 80 C 380 54, 445 92, 500 66"
                      stroke="#34d399"
                      strokeWidth="2"
                    />
                  </svg>

                  {/* Lencana Status Ruang PST di pojok kanan atas */}
                  <div className="absolute top-4 right-4 sm:top-5 sm:right-5 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/95 border border-slate-200/80 text-[11px] font-bold text-[#131c29] shadow-sm">
                    <span className="relative flex h-2 w-2">
                      <span className="pesta-pulse-ring absolute inset-0 rounded-full bg-[#16794b]" />
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-[#16794b]" />
                    </span>
                    <span>Ruang PST Digital · BPS 1605</span>
                  </div>
                </div>

                {/* Lencana PST Agropolitan di Kanan Bawah */}
                <div className="pesta-float-delayed hidden sm:flex items-center gap-3 absolute -bottom-4 right-4 z-30 px-4 py-2.5 rounded-2xl bg-[#141f2e] border border-white/15 text-white shadow-xl">
                  <div aria-hidden="true" className="flex items-end gap-0.5 h-5">
                    <span className="pesta-eq-bar w-1 h-3 rounded-full bg-sky-400" />
                    <span className="pesta-eq-bar w-1 h-5 rounded-full bg-emerald-400 [animation-delay:150ms]" />
                    <span className="pesta-eq-bar w-1 h-4 rounded-full bg-amber-400 [animation-delay:300ms]" />
                  </div>
                  <div className="text-left">
                    <p className="text-[11px] font-bold leading-none">
                      Kantor BPS Musi Rawas
                    </p>
                    <p className="text-[10px] text-sky-300 mt-0.5">
                      Agropolitan Muara Beliti
                    </p>
                  </div>
                </div>
              </m.div>

              {/* KARAKTER 3D SINTA MULTI-POSE + CLOUD SPEECH BUBBLE MENYAMBUT PENGUNJUNG */}
              <div className="relative -mt-12 sm:mt-0 sm:absolute sm:-bottom-7 sm:-left-16 lg:-left-20 z-20">
                <Sinta3DHeroStage
                  onOpenVidcon={onOpenVidcon}
                  onOpenPermintaanData={onOpenPermintaanData}
                  tampilSinta={tampilSinta}
                />
              </div>
            </div>
          </div>
        </div>

        {/* BAR BAWAH LAYAR PERTAMA */}
        <div className="pt-2">
          {sorotanIndikator.length > 0 ? (
            <div className="rounded-2xl bg-[#141f2e] border border-slate-800 px-5 py-4 text-white grid grid-cols-1 md:grid-cols-12 gap-4 items-center shadow-lg shadow-slate-900/12">
              <div className="md:col-span-3 flex items-center justify-between md:block">
                <div>
                  <p className="pesta-mono text-[10px] uppercase tracking-[0.18em] text-sky-300 font-semibold">
                    Indikator Terverifikasi
                  </p>
                  <p className="text-sm font-bold text-white mt-0.5">
                    Kabupaten Musi Rawas
                  </p>
                </div>
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-amber-300 hover:text-white md:mt-1 transition-colors"
                >
                  <span>Dashboard</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              <div className="md:col-span-9 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:divide-x sm:divide-white/15">
                {sorotanIndikator.map((ind) => (
                  <Link
                    key={ind.slug}
                    href={`/dashboard?dataset=${encodeURIComponent(ind.slug)}`}
                    className="group sm:pl-4 first:sm:pl-0 flex items-baseline justify-between sm:block"
                  >
                    <p className="text-[11px] text-slate-300 truncate">
                      {ind.nama}
                    </p>
                    <div className="flex items-baseline gap-2 mt-0.5">
                      <p className="pesta-mono text-xl sm:text-2xl font-bold text-white group-hover:text-sky-300 transition-colors">
                        {formatAngka(ind.nilai)}
                      </p>
                      <p className="text-[11px] text-slate-400 truncate">
                        {[ind.satuan, ind.periode].filter(Boolean).join(" · ")}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          ) : (
            <div className="rounded-2xl bg-white border border-slate-200/90 px-5 py-3.5 shadow-sm grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-12 gap-4 items-center">
              <div className="lg:col-span-3 flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#16794b] shrink-0" />
                <div>
                  <p className="text-xs font-bold text-[#131c29]">100% Layanan Nol Rupiah</p>
                  <p className="text-[11px] text-slate-500">Bebas biaya &amp; tanpa pungli</p>
                </div>
              </div>
              <div className="lg:col-span-4 flex items-center gap-3">
                <Zap className="w-5 h-5 text-[#e07a16] shrink-0" />
                <div>
                  <p className="text-xs font-bold text-[#131c29]">Konfirmasi Maks. 1×24 Jam</p>
                  <p className="text-[11px] text-slate-500">Senin–Jumat, 08.00–15.00 WIB</p>
                </div>
              </div>
              <div className="lg:col-span-3 flex items-center gap-3">
                <Lock className="w-5 h-5 text-[#0054a6] shrink-0" />
                <div>
                  <p className="text-xs font-bold text-[#131c29]">Data Resmi BPS RI</p>
                  <p className="text-[11px] text-slate-500">Terverifikasi &amp; akuntabel</p>
                </div>
              </div>
              <div className="hidden lg:flex lg:col-span-2 justify-end">
                <a
                  href="#inklusi"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0054a6] hover:text-[#131c29] transition-colors"
                >
                  <span>Jelajahi</span>
                  <ArrowDown className="w-3.5 h-3.5 animate-bounce" />
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const seksiDualPath = (
    <div className="w-full bg-[#ffffff]">
      <KineticTickerRibbon item={PITA_IDENTITAS} tema="terang" />

      <div className="relative w-full py-16 sm:py-24 overflow-hidden bg-white">
        <OrganicContourBackdrop tema="terang" className="absolute inset-0 z-0" />

        <OutToInMotion
          arah="kiri"
          className="hidden xl:block absolute left-4 top-1/2 -translate-y-1/2 w-52 h-60"
        >
          <div className="pesta-float-slow w-full h-full">
            <ObjekDualPathKiri />
          </div>
        </OutToInMotion>

        <OutToInMotion
          arah="kanan"
          className="hidden xl:block absolute right-4 top-1/2 -translate-y-1/2 w-52 h-60"
        >
          <div className="pesta-float-delayed w-full h-full">
            <ObjekDualPathKanan />
          </div>
        </OutToInMotion>

        <OutToInMotion arah="zoom-in" className="relative z-10 max-w-4xl mx-auto px-5 sm:px-8">
          <p className="text-center pesta-mono text-[11px] uppercase tracking-[0.2em] text-slate-500 mb-10">
            Pilih Jalur Kebutuhan Anda
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-14 items-start">
            <div className="text-center md:text-right md:pr-6 md:border-r md:border-slate-300/80 space-y-4">
              <div className="leading-[0.98]">
                <span className="pesta-serif italic text-3xl sm:text-4xl text-[#0054a6] block">
                  Jelajahi
                </span>
                <span className="pesta-display text-3xl sm:text-5xl font-extrabold text-[#131c29] uppercase tracking-tight block">
                  Data Resmi
                </span>
              </div>
              <p className="text-sm text-[#526073] max-w-xs mx-auto md:ml-auto md:mr-0 leading-relaxed">
                Publikasi BPS Musi Rawas, Dashboard interaktif, data mikro SILASTIK, dan rekomendasi survei ROMANTIK.
              </p>
              <div className="pt-1 flex justify-center md:justify-end">
                <a
                  href="#layanan"
                  aria-label="Menuju layanan data resmi"
                  className="pesta-roll-btn group inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-[#0054a6] hover:bg-[#004080] text-white text-xs font-bold shadow-sm transition-all"
                >
                  <RollText text="Lihat Layanan Utama" accentClassName="text-white" />
                  <CornerDownRight className="w-4 h-4" />
                </a>
              </div>
            </div>

            <div className="text-center md:text-left md:pl-2 space-y-4">
              <div className="leading-[0.98]">
                <span className="pesta-serif italic text-3xl sm:text-4xl text-[#16794b] block">
                  Konsultasi
                </span>
                <span className="pesta-display text-3xl sm:text-5xl font-extrabold text-[#131c29] uppercase tracking-tight block">
                  Tatap Muka
                </span>
              </div>
              <p className="text-sm text-[#526073] max-w-xs mx-auto md:mx-0 leading-relaxed">
                Jadwalkan sesi ViDCon gratis bersama ahli statistik BPS, chat WhatsApp Beregam 24/7, atau layanan inklusif.
              </p>
              <div className="pt-1 flex justify-center md:justify-start">
                <a
                  href="#vidcon"
                  aria-label="Menuju layanan konsultasi ViDCon"
                  className="pesta-roll-btn group inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-[#16794b] hover:bg-[#115e3a] text-white text-xs font-bold shadow-sm transition-all"
                >
                  <RollText text="Alur ViDCon 0 Rp" accentClassName="text-white" />
                  <CornerDownRight className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>

          <div className="mt-14 pt-6 border-t border-slate-200/90 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-semibold text-slate-600">
            <span className="pesta-mono text-[10px] uppercase tracking-widest text-slate-400">
              Akses Cepat ({tautanPortal.length} Portal):
            </span>
            {tautanPortal.map((item) =>
              item.internal ? (
                <Link
                  key={item.nama}
                  href={item.href}
                  className="inline-flex items-center gap-1 hover:text-[#0054a6] transition-colors"
                >
                  <span>{item.nama}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 opacity-60" />
                </Link>
              ) : (
                <a
                  key={item.nama}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-[#0054a6] transition-colors"
                >
                  <span>{item.nama}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 opacity-60" />
                </a>
              )
            )}
          </div>
        </OutToInMotion>
      </div>
    </div>
  );

  return (
    <section
      id="hero"
      data-pesta-chapter="hero"
      data-pesta-tema="terang"
      className="relative w-full bg-[#f6f6f2]"
    >
      <StickyCurtainTrack
        atas={panggungHeroUtama}
        bawah={seksiDualPath}
        latarAtas="#f6f6f2"
        latarBawah="#ffffff"
      />
    </section>
  );
}
