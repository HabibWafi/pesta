"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, m } from "framer-motion";
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  POSE_SINTA_RUANG,
  type KelompokLayanan,
  type PoseSintaId,
} from "@/lib/sinta-ui/katalog-layanan";
import {
  useKetikSinta,
  type FaseBicaraSinta,
} from "@/lib/sinta-ui/ketik-bertahap";
import { useKurangiGerak } from "@/lib/use-kurangi-gerak";

interface SintaPanggungRuangProps {
  pose: PoseSintaId;
  faseBicara: FaseBicaraSinta;
  statusTeks: string;
  teksSambutan: string;
  kunciSambutan: number;
  onKlikSinta: () => void;
  onBukaDirektori: (kelompok?: KelompokLayanan) => void;
}

/**
 * Panggung visual "Ruang Pelayanan Statistik Digital" dengan karakter Sinta 3D
 * multi-pose yang hidup, ekspresif, dan sinkron penuh dengan alur bicara:
 * - Fase "sambutan" (awal sesi): balon sambutan hangat diketik perlahan di atas Sinta.
 * - Fase dialog aktif: balon sambutan menyusut menjadi lencana status & aura bicara
 *   agar hanya ada SATU suara Sinta (tanpa teks ganda) yang tersambung ke chat kanan.
 */
export default function SintaPanggungRuang({
  pose,
  faseBicara,
  statusTeks,
  teksSambutan,
  kunciSambutan,
  onKlikSinta,
  onBukaDirektori,
}: SintaPanggungRuangProps) {
  const kurangiGerak = useKurangiGerak();
  const [statusBukaWib, setStatusBukaWib] = useState<boolean | null>(null);
  const [mobileSambutanTerbuka, setMobileSambutanTerbuka] = useState(true);

  useEffect(() => {
    const hitungWib = () => {
      try {
        const bagian = new Intl.DateTimeFormat("en-GB", {
          timeZone: "Asia/Jakarta",
          weekday: "short",
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        }).formatToParts(new Date());
        const hari = bagian.find((b) => b.type === "weekday")?.value ?? "";
        const jam = Number(bagian.find((b) => b.type === "hour")?.value ?? 0);
        const menit = Number(bagian.find((b) => b.type === "minute")?.value ?? 0);
        const total = jam * 60 + menit;
        const hariKerja = ["Mon", "Tue", "Wed", "Thu", "Fri"].includes(hari);
        const tutup = hari === "Fri" ? 16 * 60 : 15 * 60 + 30;
        setStatusBukaWib(hariKerja && total >= 8 * 60 && total <= tutup);
      } catch {
        setStatusBukaWib(null);
      }
    };
    const timer = window.setTimeout(hitungWib, 0);
    return () => window.clearTimeout(timer);
  }, []);

  // Efek ketik perlahan lembut khusus balon sambutan awal Sinta
  const sambutanAktif = faseBicara === "sambutan";
  const ketikSambutan = useKetikSinta({
    idKunci: `sambutan-${kunciSambutan}-${teksSambutan.slice(0, 24)}`,
    teks: teksSambutan,
    kurangiGerak,
    aktif: sambutanAktif,
  });

  // Pose efektif bereaksi terhadap fase percakapan
  const poseEfektif: PoseSintaId =
    faseBicara === "berpikir"
      ? "tanya"
      : faseBicara === "menyimak"
      ? "headset"
      : pose;
  const infoPose = POSE_SINTA_RUANG[poseEfektif];

  const sedangAktifBicara =
    faseBicara === "mengetik" ||
    (sambutanAktif && ketikSambutan.sedangBerjalan);

  const statusEfektif =
    faseBicara === "berpikir"
      ? "Menyiapkan jawaban & rujukan..."
      : faseBicara === "menyimak"
      ? "Menyimak pertanyaan Anda..."
      : statusTeks;

  return (
    <>
      {/* =====================================================================
          VARIAN PONSEL & TABLET (< 1024px):
          - Awal sesi: strip sambutan Sinta (diketik perlahan)
          - Chat aktif: bilah status ramping satu baris agar ruang chat super lega
         ===================================================================== */}
      <div className="lg:hidden relative rounded-2xl overflow-hidden border border-slate-200/90 bg-white shadow-xs shrink-0">
        <div className="relative px-3.5 py-2.5 flex items-center justify-between gap-2.5 bg-gradient-to-r from-[#eef5fc] via-[#f7f9f7] to-[#fdf6ee]">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={onKlikSinta}
              aria-label="Sapa karakter Sinta 3D"
              className={`relative w-11 h-11 rounded-2xl bg-white border shadow-xs overflow-hidden shrink-0 transition-all ${
                sedangAktifBicara
                  ? "border-[#0054a6]/50 ring-2 ring-[#0054a6]/20"
                  : "border-[#0054a6]/20"
              }`}
            >
              <Image
                src={infoPose.src}
                alt={infoPose.alt}
                fill
                sizes="44px"
                priority
                className="object-contain object-top scale-110 pt-0.5"
              />
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: infoPose.aksenHex }}
                />
                <p className="pesta-display text-xs sm:text-sm font-extrabold text-[#131c29] truncate">
                  Sinta · Petugas PST Digital
                </p>
              </div>
              <div className="flex items-center gap-1.5 min-w-0">
                <p className="text-[11px] font-semibold text-[#0054a6] truncate">
                  {statusEfektif}
                </p>
                {sedangAktifBicara && !kurangiGerak && (
                  <span
                    aria-hidden="true"
                    className="inline-flex items-end gap-[2px] h-2.5 shrink-0"
                  >
                    <span className="pesta-eq-bar w-[2px] h-1.5 rounded-full bg-[#0054a6]" />
                    <span className="pesta-eq-bar w-[2px] h-2.5 rounded-full bg-[#16794b] [animation-delay:140ms]" />
                    <span className="pesta-eq-bar w-[2px] h-1.5 rounded-full bg-[#e07a16] [animation-delay:280ms]" />
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {!sambutanAktif && (
              <button
                type="button"
                onClick={() => onBukaDirektori()}
                className="min-h-10 px-3 rounded-xl bg-[#0054a6]/10 text-[#0054a6] text-[11px] font-bold inline-flex items-center gap-1"
              >
                <Compass className="w-3.5 h-3.5" />
                <span>Layanan</span>
              </button>
            )}
            {sambutanAktif && (
              <button
                type="button"
                onClick={() => setMobileSambutanTerbuka((v) => !v)}
                aria-expanded={mobileSambutanTerbuka}
                aria-label={
                  mobileSambutanTerbuka
                    ? "Lipat sambutan Sinta"
                    : "Tampilkan sambutan Sinta"
                }
                className="min-h-10 min-w-10 rounded-xl bg-white/90 border border-slate-200 text-slate-600 inline-flex items-center justify-center shrink-0"
              >
                {mobileSambutanTerbuka ? (
                  <ChevronUp className="w-4 h-4" />
                ) : (
                  <ChevronDown className="w-4 h-4" />
                )}
              </button>
            )}
          </div>
        </div>

        {/* Sambutan awal ponsel — hanya tampil sebelum percakapan dimulai */}
        {sambutanAktif && mobileSambutanTerbuka && (
          <div className="relative px-3.5 py-2.5 border-t border-slate-100 bg-white flex items-center gap-3">
            <p className="text-xs text-[#283548] leading-relaxed flex-1">
              &ldquo;{ketikSambutan.teksTampil}
              {ketikSambutan.sedangBerjalan && !kurangiGerak && (
                <span
                  aria-hidden="true"
                  className="inline-block w-1.5 h-3.5 align-middle ml-0.5 bg-[#0054a6] rounded-xs animate-pulse"
                />
              )}
              &rdquo;
            </p>
            <button
              type="button"
              onClick={() => onBukaDirektori()}
              className="min-h-10 px-3 rounded-xl bg-[#0054a6]/10 text-[#0054a6] text-[11px] font-bold shrink-0 inline-flex items-center gap-1"
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Layanan</span>
            </button>
          </div>
        )}
      </div>

      {/* =====================================================================
          VARIAN DESKTOP (lg+): PANGGUNG STUDIO RUANG PELAYANAN STATISTIK DIGITAL
         ===================================================================== */}
      <aside
        aria-label="Panggung Petugas Virtual Sinta AI"
        className="hidden lg:flex flex-col h-full min-h-0 rounded-[2rem] bg-white border border-slate-200/90 shadow-[0_24px_60px_-28px_rgba(19,28,41,0.16)] overflow-hidden"
      >
        {/* AREA VISUAL RUANG PST MUSI RAWAS + KARAKTER SINTA 3D */}
        <div className="relative flex-1 min-h-0 flex flex-col justify-between overflow-hidden bg-[#eef3f8]">
          {/* Latar Foto Arsitektur Ruang PST Digital Musi Rawas */}
          <Image
            src="/images/pesta-editorial/hero-pst-musirawas.jpg"
            alt="Suasana Ruang Pelayanan Statistik Terpadu Digital BPS Kabupaten Musi Rawas"
            fill
            priority
            sizes="(max-width: 1440px) 42vw, 680px"
            className="object-cover object-center scale-[1.03] opacity-90"
          />

          {/* Lapisan atmosfer kaca terang agar Sinta & elemen panggung jernih */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-[#141f2e]/55 via-[#f6f6f2]/32 to-[#f6f6f2]/96"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-52 transition-all duration-500"
            style={{
              background: `radial-gradient(ellipse at 50% 85%, ${infoPose.aksenHex}${
                sedangAktifBicara ? "3d" : "24"
              } 0%, transparent 72%)`,
            }}
          />

          {/* BAR ATAS PANGGUNG: Identitas Ruangan + Status Live WIB */}
          <div className="relative z-10 p-4 xl:p-5 [@media(max-height:740px)]:p-3.5 flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/94 backdrop-blur-md border border-white/80 shadow-sm">
              <span className="relative flex h-2 w-2 shrink-0">
                {!kurangiGerak && (
                  <span className="pesta-pulse-ring absolute inset-0 rounded-full bg-[#16794b]" />
                )}
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#16794b]" />
              </span>
              <span className="text-[11px] font-bold text-[#131c29]">
                Ruang PST Digital · BPS 1605
              </span>
            </div>

            {statusBukaWib !== null && (
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full backdrop-blur-md text-[11px] font-bold border shadow-xs ${
                  statusBukaWib
                    ? "bg-[#141f2e]/85 text-emerald-300 border-emerald-400/35"
                    : "bg-[#141f2e]/85 text-amber-300 border-amber-400/35"
                }`}
              >
                <Clock className="w-3 h-3" />
                <span>
                  {statusBukaWib ? "Petugas PST Aktif" : "Sinta Siaga 24/7"}
                </span>
              </span>
            )}
          </div>

          {/* AREA TENGAH-BAWAH:
              - Fase sambutan: Balon Sambutan Awal (diketik perlahan) di atas Sinta
              - Fase dialog: Lencana Status Ekspresi & Gelombang Suara Kompak (nol teks ganda!)
          */}
          <div className="relative z-10 flex-1 min-h-0 flex flex-col items-center justify-end px-5 pb-2">
            <AnimatePresence mode="wait">
              {sambutanAktif ? (
                <m.div
                  key="balon-sambutan-awal"
                  initial={kurangiGerak ? false : { opacity: 0, y: 8, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={kurangiGerak ? undefined : { opacity: 0, y: -8, scale: 0.96 }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  className="relative w-full max-w-[23.5rem] mb-3 [@media(max-height:740px)]:mb-2"
                >
                  <div className="rounded-2xl bg-white/96 backdrop-blur-md border border-[#0054a6]/20 shadow-[0_16px_36px_-14px_rgba(19,28,41,0.24)] px-4 py-3.5 [@media(max-height:740px)]:py-2.5 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[10.5px] font-bold ${infoPose.badgeClass}`}
                      >
                        <Sparkles className="w-3 h-3" />
                        <span>{statusEfektif}</span>
                      </span>

                      {ketikSambutan.sedangBerjalan && !kurangiGerak && (
                        <span
                          aria-hidden="true"
                          className="inline-flex items-end gap-[2px] h-3 shrink-0"
                        >
                          <span className="pesta-eq-bar w-[2.5px] h-2 rounded-full bg-[#0054a6]" />
                          <span className="pesta-eq-bar w-[2.5px] h-3 rounded-full bg-[#16794b] [animation-delay:140ms]" />
                          <span className="pesta-eq-bar w-[2.5px] h-2 rounded-full bg-[#e07a16] [animation-delay:280ms]" />
                        </span>
                      )}
                    </div>

                    <p className="text-[12.5px] leading-relaxed text-[#243245] font-medium min-h-[2.6rem]">
                      &ldquo;{ketikSambutan.teksTampil}
                      {ketikSambutan.sedangBerjalan && !kurangiGerak && (
                        <span
                          aria-hidden="true"
                          className="inline-block w-1.5 h-3.5 align-middle ml-0.5 bg-[#0054a6] rounded-xs animate-pulse"
                        />
                      )}
                      &rdquo;
                    </p>
                  </div>

                  {/* Ekor balon menunjuk lembut ke karakter Sinta */}
                  <span
                    aria-hidden="true"
                    className="block w-3.5 h-3.5 rotate-45 bg-white/96 border-r border-b border-[#0054a6]/20 mx-auto -mt-[7px]"
                  />
                </m.div>
              ) : (
                <m.div
                  key={`lencana-dialog-${faseBicara}-${statusEfektif}`}
                  initial={kurangiGerak ? false : { opacity: 0, y: 6, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={kurangiGerak ? undefined : { opacity: 0, y: -4, scale: 0.96 }}
                  transition={{ duration: 0.2 }}
                  className="mb-3 [@media(max-height:740px)]:mb-2 max-w-[23rem]"
                >
                  <div
                    className={`inline-flex items-center gap-2.5 px-3.5 py-2 rounded-full backdrop-blur-md border shadow-[0_12px_28px_-12px_rgba(19,28,41,0.22)] transition-colors ${
                      faseBicara === "mengetik"
                        ? "bg-white/96 border-[#0054a6]/35 text-[#0054a6]"
                        : faseBicara === "berpikir"
                        ? "bg-white/96 border-[#e07a16]/35 text-[#b85d08]"
                        : "bg-white/92 border-slate-200/90 text-[#131c29]"
                    }`}
                  >
                    {faseBicara === "mengetik" && !kurangiGerak ? (
                      <span
                        aria-hidden="true"
                        className="inline-flex items-end gap-[2px] h-3.5 shrink-0"
                      >
                        <span className="pesta-eq-bar w-[2.5px] h-2 rounded-full bg-[#0054a6]" />
                        <span className="pesta-eq-bar w-[2.5px] h-3.5 rounded-full bg-[#16794b] [animation-delay:120ms]" />
                        <span className="pesta-eq-bar w-[2.5px] h-2.5 rounded-full bg-[#e07a16] [animation-delay:240ms]" />
                      </span>
                    ) : faseBicara === "berpikir" ? (
                      <span
                        aria-hidden="true"
                        className="inline-flex items-center gap-1 shrink-0"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-[#0054a6] animate-bounce" />
                        <span className="w-1.5 h-1.5 rounded-full bg-[#16794b] animate-bounce [animation-delay:120ms]" />
                        <span className="w-1.5 h-1.5 rounded-full bg-[#e07a16] animate-bounce [animation-delay:240ms]" />
                      </span>
                    ) : (
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: infoPose.aksenHex }}
                      />
                    )}

                    <span className="text-xs font-bold leading-none truncate">
                      {statusEfektif}
                    </span>

                    {faseBicara === "mengetik" && (
                      <ArrowRight
                        aria-hidden="true"
                        className="w-3.5 h-3.5 text-[#0054a6] shrink-0"
                      />
                    )}
                  </div>
                </m.div>
              )}
            </AnimatePresence>

            {/* KARAKTER SINTA 3D MULTI-POSE BERDIRI DI RUANG PELAYANAN */}
            <button
              type="button"
              onClick={onKlikSinta}
              aria-label={`Karakter 3D Sinta (${infoPose.label}). Klik untuk sapaan atau ganti ekspresi.`}
              className={`group relative shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0054a6] rounded-3xl transition-all duration-300 ${
                sambutanAktif
                  ? "w-[16.5rem] h-[18.2rem] xl:w-[18.25rem] xl:h-[20.25rem] [@media(max-height:780px)]:w-[13.5rem] [@media(max-height:780px)]:h-[14.8rem] [@media(max-height:660px)]:w-[11.5rem] [@media(max-height:660px)]:h-[12.6rem]"
                  : "w-[18rem] h-[20.2rem] xl:w-[20.25rem] xl:h-[22.5rem] [@media(max-height:780px)]:w-[15rem] [@media(max-height:780px)]:h-[16.5rem] [@media(max-height:660px)]:w-[12.5rem] [@media(max-height:660px)]:h-[13.8rem]"
              }`}
            >
              {/* Cincin hologram pedestal + aura berbicara lembut di bawah Sinta */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-x-4 bottom-2 h-8 rounded-full border transition-all duration-500 blur-[1px] ${
                  sedangAktifBicara
                    ? "border-[#0054a6]/55 bg-gradient-to-r from-[#0054a6]/24 via-[#16794b]/24 to-[#e07a16]/24 scale-105"
                    : "border-[#0054a6]/30 bg-gradient-to-r from-[#0054a6]/12 via-[#16794b]/14 to-[#e07a16]/12"
                }`}
              />
              {sedangAktifBicara && !kurangiGerak && (
                <m.div
                  aria-hidden="true"
                  animate={{ opacity: [0.35, 0.7, 0.35], scale: [0.96, 1.05, 0.96] }}
                  transition={{
                    duration: 1.5,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="pointer-events-none absolute inset-x-6 bottom-1 h-10 rounded-full"
                  style={{
                    background: `radial-gradient(ellipse at center, ${infoPose.aksenHex}36 0%, transparent 70%)`,
                  }}
                />
              )}

              <AnimatePresence mode="wait">
                <m.div
                  key={poseEfektif}
                  initial={
                    kurangiGerak ? false : { opacity: 0, scale: 0.94, y: 8 }
                  }
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={
                    kurangiGerak ? undefined : { opacity: 0, scale: 0.96, y: -4 }
                  }
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="relative w-full h-full"
                >
                  <m.div
                    animate={
                      kurangiGerak
                        ? undefined
                        : sedangAktifBicara
                        ? { y: [0, -6, -1.5, -5, 0], scale: [1, 1.012, 1, 1.008, 1] }
                        : { y: [0, -4, 0] }
                    }
                    transition={{
                      duration: sedangAktifBicara ? 1.85 : 3.8,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    className="relative w-full h-full"
                  >
                    <Image
                      src={infoPose.src}
                      alt={infoPose.alt}
                      fill
                      priority
                      sizes="(max-width: 1440px) 320px, 380px"
                      className="object-contain object-bottom drop-shadow-[0_22px_28px_rgba(15,23,42,0.28)]"
                    />
                  </m.div>
                </m.div>
              </AnimatePresence>
            </button>
          </div>
        </div>

        {/* MEJA FOOTER PANGGUNG: PINTASAN 3 KELOMPOK LAYANAN & JAMINAN 0 RP */}
        <div className="shrink-0 bg-[#141f2e] text-white px-5 py-4 [@media(max-height:740px)]:py-3 space-y-2.5 border-t border-white/10">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="pesta-display text-sm font-extrabold leading-tight">
                Sinta · Asisten Digital PST
              </p>
              <p className="text-[11px] text-slate-300">
                BPS Kabupaten Musi Rawas
              </p>
            </div>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/18 border border-emerald-400/35 text-emerald-300 text-[10.5px] font-bold shrink-0">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>100% Nol Rupiah</span>
            </span>
          </div>

          <div className="grid grid-cols-3 gap-1.5 pt-0.5">
            {(
              [
                { id: "pesta" as const, label: "Web PeSTa" },
                { id: "musirawas" as const, label: "BPS Musi Rawas" },
                { id: "pusat" as const, label: "BPS Pusat RI" },
              ] as const
            ).map((grup) => (
              <button
                key={grup.id}
                type="button"
                onClick={() => onBukaDirektori(grup.id)}
                className="min-h-9 px-2.5 py-1.5 rounded-xl bg-white/8 hover:bg-white/16 border border-white/12 text-[11px] font-bold text-slate-100 transition-colors truncate"
              >
                {grup.label}
              </button>
            ))}
          </div>
        </div>
      </aside>
    </>
  );
}
