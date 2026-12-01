"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, m } from "framer-motion";
import {
  CheckCircle2,
  ExternalLink,
  MapPin,
  MessageCircle,
  Send,
  Sparkles,
} from "lucide-react";
import {
  KarakterBeregam,
  ObjekDesaCantik,
} from "@/components/pesta/PestaMotionIllustrations";
import {
  AmbientBlueprintDecor,
  ClipMaskHeading,
  CurvedDivider,
  OrganicContourBackdrop,
  OutToInMotion,
  ParallaxFrame,
  RollText,
  ScrollSceneTransition,
  TypewriterText,
} from "@/components/pesta/KineticMotionPrimitives";
import { useKurangiGerak } from "@/lib/use-kurangi-gerak";

const TAUTAN_BEREGAM =
  "https://api.whatsapp.com/message/NOQBDW2IPPY4D1?autoload=1&app_absent=0";

const CONTOH_BEREGAM = [
  {
    id: "data",
    label: "Tanya Data",
    pesanWarga:
      "Halo Beregam, bagaimana cara meminta tabel statistik kecamatan Musi Rawas?",
    balasanBot:
      "Halo! Anda dapat mengajukan permintaan data resmi gratis (0 Rp) langsung di chat ini. Ketik angka 2 untuk formulir Permintaan Data atau saya kirim tautan publikasi terbarunya.",
  },
  {
    id: "vidcon",
    label: "Jadwal ViDCon",
    pesanWarga:
      "Saya mahasiswa ingin konsultasi metodologi skripsi lewat ViDCon.",
    balasanBot:
      "Siap! ViDCon terbuka gratis untuk mahasiswa (Senin–Jumat, 08.00–15.00 WIB). Pilih jadwal & topik Anda, lalu tautan Zoom kami kirim langsung ke WhatsApp ini.",
  },
  {
    id: "aduan",
    label: "Pengaduan",
    pesanWarga: "Saya ingin menyampaikan masukan terkait pelayanan data.",
    balasanBot:
      "Terima kasih atas masukan Anda. Laporan Anda tercatat aman dan diteruskan langsung kepada Staf Pengawas BPS Kabupaten Musi Rawas.",
  },
] as const;

/**
 * Seksi Inovasi Daerah — Dual Flagship Spotlight murni untuk BEREGAM
 * (dengan karakter maskot melambai + animasi ketik WhatsApp nyata) dan
 * DESA CANTIK (dengan objek pulau isometrik terapung).
 */
export default function InovasiEkosistemChapter() {
  const kurangiGerak = useKurangiGerak();
  const [contohAktif, setContohAktif] = useState<string>(CONTOH_BEREGAM[0].id);
  const [sedangKetik, setSedangKetik] = useState(false);
  const [sorotInovasi, setSorotInovasi] = useState<"beregam" | "descan">("beregam");
  const timerKetikRef = useRef<number | null>(null);

  const percakapan =
    CONTOH_BEREGAM.find((c) => c.id === contohAktif) ?? CONTOH_BEREGAM[0];

  const pilihContohBeregam = (id: string) => {
    setContohAktif(id);
    if (timerKetikRef.current) {
      window.clearTimeout(timerKetikRef.current);
      timerKetikRef.current = null;
    }
    if (kurangiGerak) {
      setSedangKetik(false);
      return;
    }
    setSedangKetik(true);
    timerKetikRef.current = window.setTimeout(() => {
      setSedangKetik(false);
      timerKetikRef.current = null;
    }, 320);
  };

  useEffect(() => {
    return () => {
      if (timerKetikRef.current) window.clearTimeout(timerKetikRef.current);
    };
  }, []);

  return (
    <div
      id="layanan-khusus"
      data-pesta-chapter="layanan-khusus"
      data-pesta-tema="gelap"
    >
      <CurvedDivider atas="#f6f6f2" bawah="#141f2e" />

      <section className="relative w-full bg-[#141f2e] text-slate-100 py-12 sm:py-24 overflow-x-clip">
        <OrganicContourBackdrop tema="gelap" className="absolute inset-0 z-0" />
        <AmbientBlueprintDecor
          tema="gelap"
          labelKiri="INOVASI UNGGULAN DAERAH"
          labelKanan="BEREGAM × DESA CANTIK"
        />

        <ScrollSceneTransition className="relative z-10 max-w-[83.75rem] mx-auto px-5 sm:px-8 space-y-10 sm:space-y-16">
          {/* TAJUK EDITORIAL + PENYOROT 2 INOVASI UNGGULAN */}
          <div className="max-w-4xl mx-auto text-center space-y-5 sm:space-y-6">
            <OutToInMotion arah="zoom-in">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/8 border border-white/15 text-sky-300 text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>Dua Inovasi Unggulan BPS Kabupaten Musi Rawas</span>
              </div>
            </OutToInMotion>

            <ClipMaskHeading>
              <h2 className="pesta-serif text-2xl sm:text-4xl lg:text-[2.75rem] font-normal text-slate-100 leading-[1.24]">
                Data yang bermakna hadir lewat{" "}
                <strong className="font-semibold text-emerald-300">Beregam di genggaman warga</strong>{" "}
                dan tumbuh bersama{" "}
                <strong className="font-semibold text-amber-300">Desa Cantik di tingkat desa.</strong>
              </h2>
            </ClipMaskHeading>

            <OutToInMotion arah="bawah" delay={0.1}>
              <div className="inline-flex flex-wrap items-center justify-center gap-2 p-1.5 rounded-3xl sm:rounded-full bg-[#0e1723] border border-white/12 shadow-lg">
                <button
                  type="button"
                  onClick={() => setSorotInovasi("beregam")}
                  className={`inline-flex min-h-11 sm:min-h-9 items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all ${
                    sorotInovasi === "beregam"
                      ? "bg-emerald-500 text-[#071a12] shadow-md shadow-emerald-500/25"
                      : "text-slate-300 hover:text-white"
                  }`}
                >
                  <span className="pesta-mono text-[10px] opacity-80">01</span>
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Inovasi Beregam (WA 24/7)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSorotInovasi("descan")}
                  className={`inline-flex min-h-11 sm:min-h-9 items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all ${
                    sorotInovasi === "descan"
                      ? "bg-amber-400 text-[#1b1404] shadow-md shadow-amber-400/25"
                      : "text-slate-300 hover:text-white"
                  }`}
                >
                  <span className="pesta-mono text-[10px] opacity-80">02</span>
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Inovasi Desa Cantik</span>
                </button>
              </div>
            </OutToInMotion>
          </div>

          {/* DUAL FLAGSHIP SHOWCASE: BEREGAM (KIRI) × DESA CANTIK (KANAN) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            {/* INOVASI 01: BEREGAM WHATSAPP 24/7 + MASKOT KARAKTER + ANIMASI KETIK */}
            <OutToInMotion arah="kiri" className="lg:col-span-6 flex">
              <article
                onMouseEnter={() => setSorotInovasi("beregam")}
                className={`w-full relative rounded-[2rem] p-6 sm:p-8 flex flex-col justify-between gap-6 transition-all duration-300 border overflow-hidden ${
                  sorotInovasi === "beregam"
                    ? "bg-gradient-to-br from-[#132c2d] via-[#172838] to-[#111e2b] border-emerald-400/45 shadow-[0_24px_60px_-20px_rgba(16,185,129,0.28)]"
                    : "bg-[#1a2736]/90 border-white/12 hover:border-emerald-400/30"
                }`}
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-20 -right-20 w-72 h-72 rounded-full"
                  style={{
                    background:
                      "radial-gradient(circle, rgba(16,185,129,0.2) 0%, transparent 70%)",
                  }}
                />

                <div className="relative z-10 space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-2.5 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 pesta-mono text-[10px] font-bold uppercase tracking-wider">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                          Inovasi Unggulan 01
                        </span>
                        <span className="pesta-mono text-[10px] uppercase tracking-wider text-slate-400">
                          Bot WhatsApp 24/7
                        </span>
                      </div>
                      <h3 className="pesta-display text-2xl sm:text-3xl font-extrabold text-white">
                        Asisten WhatsApp{" "}
                        <span className="text-emerald-300">Beregam</span>
                      </h3>
                      <p className="text-sm text-slate-300 leading-relaxed">
                        Inovasi layanan percakapan WhatsApp resmi BPS Musi Rawas. Anda dapat menanyakan data, menjadwalkan ViDCon, atau mengirim pengaduan kapan saja dan terhubung langsung ke petugas PST bila perlu.
                      </p>
                    </div>

                    <div className="w-32 h-32 sm:w-36 sm:h-36 shrink-0 mx-auto sm:mx-0">
                      <KarakterBeregam />
                    </div>
                  </div>

                  <div
                    role="tablist"
                    aria-label="Contoh percakapan Beregam"
                    className="flex flex-wrap items-center gap-2"
                  >
                    <span className="pesta-mono text-[10px] uppercase tracking-wider text-slate-400 mr-1">
                      Simulasi:
                    </span>
                    {CONTOH_BEREGAM.map((item) => {
                      const aktif = item.id === percakapan.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          role="tab"
                          aria-selected={aktif}
                          onClick={() => pilihContohBeregam(item.id)}
                          className={`min-h-10 sm:min-h-8 px-3.5 py-2 sm:py-1.5 rounded-full text-xs font-bold transition-all ${
                            aktif
                              ? "bg-emerald-400 text-[#071a12] shadow-sm"
                              : "bg-white/8 text-slate-300 hover:bg-white/16"
                          }`}
                        >
                          {item.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Jendela simulasi WhatsApp dengan animasi mengetik karakter demi karakter */}
                  <div className="rounded-2xl bg-[#0d1722] border border-emerald-400/18 p-4 min-h-[192px] flex flex-col justify-center">
                    <AnimatePresence mode="wait">
                      <m.div
                        key={percakapan.id}
                        initial={kurangiGerak ? false : { opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={kurangiGerak ? undefined : { opacity: 0, y: -6 }}
                        transition={{ duration: 0.22 }}
                        className="space-y-3"
                      >
                        <div className="flex justify-end">
                          <p className="max-w-[88%] rounded-2xl rounded-tr-sm bg-[#0054a6] text-white px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed">
                            {percakapan.pesanWarga}
                          </p>
                        </div>
                        <div className="flex justify-start">
                          {sedangKetik ? (
                            <div className="inline-flex items-center gap-1.5 rounded-2xl rounded-tl-sm bg-[#1c2d3d] px-4 py-3">
                              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-bounce" />
                              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-bounce [animation-delay:120ms]" />
                              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-bounce [animation-delay:240ms]" />
                            </div>
                          ) : (
                            <div className="max-w-[92%] rounded-2xl rounded-tl-sm bg-[#1c2d3d] border border-white/8 text-slate-200 px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-300 block mb-0.5">
                                Beregam · BPS Musi Rawas
                              </span>
                              <TypewriterText
                                text={percakapan.balasanBot}
                                triggerKey={percakapan.id}
                                kecepatanMs={14}
                                tundaMs={40}
                              />
                            </div>
                          )}
                        </div>
                      </m.div>
                    </AnimatePresence>
                  </div>
                </div>

                <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10">
                  <span className="text-xs text-emerald-300/90 font-semibold">
                    Respon otomatis 24/7 · Terhubung ke PST
                  </span>
                  <a
                    href={TAUTAN_BEREGAM}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="pesta-roll-btn inline-flex items-center gap-2 min-h-11 px-5 py-2.5 rounded-full bg-emerald-400 hover:bg-emerald-300 text-[#071a12] text-xs sm:text-sm font-bold shadow-md shadow-emerald-500/20 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <RollText text="Chat dengan Beregam" accentClassName="text-[#071a12]" />
                    <Send className="w-3.5 h-3.5" />
                  </a>
                </div>
              </article>
            </OutToInMotion>

            {/* INOVASI 02: PROGRAM DESA CANTIK + OBJEK ISOMETRIK TERAPUNG */}
            <OutToInMotion arah="kanan" delay={0.08} className="lg:col-span-6 flex">
              <article
                onMouseEnter={() => setSorotInovasi("descan")}
                className={`w-full relative rounded-[2rem] p-6 sm:p-8 flex flex-col justify-between gap-6 transition-all duration-300 border overflow-hidden ${
                  sorotInovasi === "descan"
                    ? "bg-gradient-to-br from-[#23251d] via-[#1a2736] to-[#111e2b] border-amber-400/45 shadow-[0_24px_60px_-20px_rgba(245,158,11,0.24)]"
                    : "bg-[#1a2736]/90 border-white/12 hover:border-amber-400/30"
                }`}
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-20 -left-20 w-72 h-72 rounded-full"
                  style={{
                    background:
                      "radial-gradient(circle, rgba(245,158,11,0.16) 0%, transparent 70%)",
                  }}
                />

                <div className="relative z-10 space-y-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-300 pesta-mono text-[10px] font-bold uppercase tracking-wider">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-300" />
                      Inovasi Unggulan 02
                    </span>
                    <span className="pesta-mono text-[10px] uppercase tracking-wider text-slate-400">
                      Pembinaan Statistik Desa
                    </span>
                  </div>

                  <div className="relative pt-1">
                    <ParallaxFrame
                      rentangY={18}
                      className="rounded-t-[2.5rem] rounded-b-[1.5rem] overflow-hidden aspect-[16/9] bg-[#1c2a38] shadow-xl border border-white/12 group"
                    >
                      <Image
                        src="/images/pesta-editorial/desa-cantik.jpg"
                        alt="Ilustrasi Program Desa Cantik (Desa Cinta Statistik) Kabupaten Musi Rawas"
                        fill
                        sizes="(max-width: 1024px) 100vw, 46vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-[#141f2e]/90 via-[#141f2e]/20 to-transparent"
                      />
                    </ParallaxFrame>

                    <div className="hidden sm:block absolute -bottom-7 -right-3 w-44 h-32 z-20">
                      <ObjekDesaCantik />
                    </div>
                  </div>

                  <div className="space-y-2.5 pt-2">
                    <h3 className="pesta-display text-2xl sm:text-3xl font-extrabold text-white">
                      Desa Cinta Statistik{" "}
                      <span className="text-amber-300">(Desa Cantik)</span>
                    </h3>
                    <p className="text-sm text-slate-300 leading-relaxed max-w-lg">
                      Program pembinaan BPS Kabupaten Musi Rawas bagi aparatur desa dalam pengelolaan, otomatisasi, dan pemanfaatan data statistik akurat untuk perencanaan pembangunan desa.
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {[
                      "Pembinaan Aparatur Desa",
                      "Otomatisasi Monografi Data",
                      "Pembangunan Tepat Sasaran",
                    ].map((pilar) => (
                      <span
                        key={pilar}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/7 border border-white/10 text-[11px] font-semibold text-slate-200"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-amber-300" />
                        {pilar}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10">
                  <span className="text-xs text-amber-300/90 font-semibold">
                    Terintegrasi portal desa Kabupaten Musi Rawas
                  </span>
                  <a
                    href="https://descan1605.bpskabmusirawas.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="pesta-roll-btn inline-flex items-center gap-2 min-h-11 px-5 py-2.5 rounded-full bg-amber-400 hover:bg-amber-300 text-[#1b1404] text-xs sm:text-sm font-bold shadow-md shadow-amber-400/20 transition-colors shrink-0"
                  >
                    <RollText text="Buka Portal Desa Cantik" accentClassName="text-[#1b1404]" />
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </article>
            </OutToInMotion>
          </div>
        </ScrollSceneTransition>
      </section>
    </div>
  );
}
