"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, m, useScroll, useTransform } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Play,
  Quote,
  ShieldCheck,
  Star,
  UserCheck,
} from "lucide-react";
import type { KontenLanding } from "@/components/HomeClient";
import {
  AmbientBlueprintDecor,
  ClipMaskHeading,
  CurvedDivider,
  OrganicContourBackdrop,
  OutToInMotion,
  ScrollSceneTransition,
} from "@/components/pesta/KineticMotionPrimitives";
import { useKurangiGerak } from "@/lib/use-kurangi-gerak";

interface NolRupiahSuaraChapterProps {
  tampilTestimoni: boolean;
  testimoni: KontenLanding["testimoni"];
  latarSebelumnya: string;
}

/**
 * Bab 06 — Integritas Nol Rupiah & Suara Pengguna Terverifikasi.
 * Menghadirkan tipografi parallax berlawanan arah di balik teater video berskala gulir.
 */
export default function NolRupiahSuaraChapter({
  tampilTestimoni,
  testimoni,
  latarSebelumnya,
}: NolRupiahSuaraChapterProps) {
  const [sedangPutar, setSedangPutar] = useState(false);
  const [indeksTestimoni, setIndeksTestimoni] = useState(0);
  const videoId = "WohKX49NEoc";

  const seksiRef = useRef<HTMLElement>(null);
  const teaterRef = useRef<HTMLDivElement>(null);
  const kurangiGerak = useKurangiGerak();

  const { scrollYProgress: latarScroll } = useScroll({
    target: seksiRef,
    offset: ["start end", "end start"],
  });
  const teksAtasX = useTransform(latarScroll, [0, 1], [-100, 100]);
  const teksBawahX = useTransform(latarScroll, [0, 1], [100, -100]);

  const { scrollYProgress } = useScroll({
    target: teaterRef,
    offset: ["start end", "center center"],
  });
  const skalaVideo = useTransform(scrollYProgress, [0, 1], [0.92, 1]);

  const adaTestimoni = tampilTestimoni && testimoni.length > 0;
  const testimoniAktif = adaTestimoni
    ? testimoni[indeksTestimoni % testimoni.length]
    : null;

  return (
    <div id="nol-rupiah" data-pesta-chapter="nol-rupiah" data-pesta-tema="gelap">
      <CurvedDivider atas={latarSebelumnya} bawah="#0c1522" />

      <section
        ref={seksiRef}
        className="relative w-full bg-[#0c1522] text-slate-100 py-20 sm:py-28 overflow-x-clip"
      >
        <OrganicContourBackdrop tema="gelap" className="absolute inset-0 z-0" />
        <AmbientBlueprintDecor
          tema="gelap"
          labelKiri="ZONA INTEGRITAS · NOL RUPIAH"
          labelKanan="100% BEBAS PUNGLI · 0 RUPIAH"
        />

        {/* Tipografi Kinetik Parallax Berwibawa di Belakang Teater Video */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-x-0 top-1/2 -translate-y-1/2 z-0 overflow-hidden space-y-2 opacity-[0.06]"
        >
          <m.p
            style={kurangiGerak ? undefined : { x: teksAtasX }}
            className="pesta-display text-[clamp(3.8rem,9vw,8rem)] font-extrabold uppercase whitespace-nowrap tracking-tight text-white will-change-transform"
          >
            NOL RUPIAH · BEBAS PUNGLI · INTEGRITAS BPS · NOL RUPIAH
          </m.p>
          <m.p
            style={kurangiGerak ? undefined : { x: teksBawahX }}
            className="pesta-serif italic text-[clamp(3.6rem,8.5vw,7.5rem)] whitespace-nowrap text-emerald-300 will-change-transform"
          >
            Transparan · Akuntabel · Terbuka Untuk Semua · Transparan
          </m.p>
        </div>

        <ScrollSceneTransition className="relative z-10 max-w-[76.25rem] mx-auto px-5 sm:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12 space-y-4">
            <OutToInMotion arah="zoom-in">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-xs font-bold">
                <ShieldCheck className="w-4 h-4" />
                <span>Komitmen Integritas &amp; Bebas Pungli</span>
              </div>
            </OutToInMotion>

            <ClipMaskHeading>
              <h2 className="leading-[1.06]">
                <span className="pesta-display text-3xl sm:text-5xl font-extrabold text-white">
                  Pelayanan Publik{" "}
                </span>
                <span className="pesta-serif italic text-3xl sm:text-5xl font-normal text-emerald-300">
                  Nol Rupiah (0 Rp)
                </span>
              </h2>
            </ClipMaskHeading>

            <OutToInMotion arah="bawah" delay={0.1}>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                Seluruh konsultasi ViDCon, data publikasi, dan rekomendasi statistik BPS Kabupaten Musi Rawas diselenggarakan tanpa dipungut biaya apa pun.
              </p>
            </OutToInMotion>
          </div>

          {/* Teater Video Berbasis Scroll Scale Halus */}
          <div ref={teaterRef} className="max-w-4xl mx-auto">
            <m.div
              style={kurangiGerak ? undefined : { scale: skalaVideo }}
              className="relative rounded-[2rem] overflow-hidden border border-white/15 bg-[#0b131e] shadow-2xl shadow-black/55 aspect-video will-change-transform"
            >
              {!sedangPutar ? (
                <button
                  type="button"
                  onClick={() => setSedangPutar(true)}
                  aria-label="Putar video komitmen Layanan Nol Rupiah BPS Musi Rawas di YouTube"
                  className="group relative w-full h-full flex flex-col items-center justify-center text-center p-6 focus-visible:outline-2 focus-visible:outline-emerald-400"
                >
                  <Image
                    src={`https://img.youtube.com/vi/${videoId}/hqdefault.jpg`}
                    alt="Pratinjau Video Komitmen Layanan Nol Rupiah BPS Musi Rawas"
                    fill
                    className="object-cover opacity-75 transition-transform duration-700 group-hover:scale-105"
                    unoptimized
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#141f2e]/92 via-[#141f2e]/40 to-[#141f2e]/25"
                  />

                  <div className="relative z-10">
                    <span
                      aria-hidden="true"
                      className="pesta-pulse-ring absolute -inset-3 rounded-full border-2 border-emerald-300/60"
                    />
                    <div className="relative w-20 h-20 rounded-full bg-white text-[#0054a6] flex items-center justify-center pl-1 shadow-2xl transition-transform duration-300 group-hover:scale-110">
                      <Play className="w-8 h-8 fill-current" />
                    </div>
                  </div>

                  <div className="relative z-10 mt-7 max-w-xl space-y-2">
                    <span className="inline-block px-3.5 py-1 rounded-full bg-[#0054a6]/90 backdrop-blur-md text-white text-xs font-bold border border-white/20">
                      Tonton Video Edukasi
                    </span>
                    <h3 className="pesta-display text-xl sm:text-2xl font-bold text-white">
                      Video Komitmen Layanan Nol Rupiah BPS Musi Rawas
                    </h3>
                    <p className="text-xs text-slate-300">
                      Klik untuk memutar video resmi (YouTube)
                    </p>
                  </div>
                </button>
              ) : (
                <iframe
                  src={`https://www.youtube.com/embed/${videoId}?autoplay=1`}
                  title="Video Layanan Nol Rupiah BPS Musi Rawas"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full border-0"
                />
              )}
            </m.div>
          </div>

          {/* SUARA PENGGUNA TERVERIFIKASI (Hanya tayang bila diizinkan admin & ada data asli) */}
          {adaTestimoni && testimoniAktif && (
            <div id="dokumentasi" className="mt-20 pt-16 border-t border-white/12">
              <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
                <div className="space-y-2">
                  <span className="inline-flex items-center gap-2 text-xs font-bold text-emerald-300">
                    <UserCheck className="w-4 h-4" />
                    Dokumentasi &amp; Ulasan Terverifikasi
                  </span>
                  <h3 className="pesta-display text-2xl sm:text-3xl font-bold text-white">
                    Pengalaman Pengguna Layanan BPS
                  </h3>
                </div>

                {testimoni.length > 1 && (
                  <div className="flex items-center gap-2">
                    <span className="pesta-mono text-xs text-slate-400 mr-2">
                      0{(indeksTestimoni % testimoni.length) + 1} / 0{testimoni.length}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setIndeksTestimoni(
                          (i) => (i - 1 + testimoni.length) % testimoni.length
                        )
                      }
                      aria-label="Testimoni sebelumnya"
                      className="w-10 h-10 rounded-full border border-white/20 hover:bg-white hover:text-[#141f2e] text-white flex items-center justify-center transition-colors"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setIndeksTestimoni((i) => (i + 1) % testimoni.length)
                      }
                      aria-label="Testimoni berikutnya"
                      className="w-10 h-10 rounded-full border border-white/20 hover:bg-white hover:text-[#141f2e] text-white flex items-center justify-center transition-colors"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              <div className="rounded-3xl border border-white/12 bg-white/[0.04] p-7 sm:p-11 relative overflow-hidden">
                <Quote
                  aria-hidden="true"
                  className="absolute top-6 right-8 w-14 h-14 text-white/[0.06] pointer-events-none"
                />
                <AnimatePresence mode="wait">
                  <m.blockquote
                    key={indeksTestimoni}
                    initial={kurangiGerak ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={kurangiGerak ? undefined : { opacity: 0, y: -8 }}
                    transition={{ duration: 0.3 }}
                    className="space-y-6"
                  >
                    <div
                      className="flex items-center gap-1 text-amber-400"
                      aria-label={`Rating ${testimoniAktif.rating} dari 5`}
                    >
                      {Array.from({ length: testimoniAktif.rating }).map((_, idx) => (
                        <Star key={idx} className="w-4 h-4 fill-amber-400" />
                      ))}
                    </div>
                    <p className="pesta-serif text-xl sm:text-3xl text-white leading-snug max-w-4xl">
                      &ldquo;{testimoniAktif.pesan}&rdquo;
                    </p>
                    <footer className="pt-4 border-t border-white/10 flex items-center gap-3.5">
                      <div className="w-11 h-11 rounded-full bg-[#0054a6] text-white font-bold flex items-center justify-center text-sm">
                        {testimoniAktif.nama.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-white">
                          {testimoniAktif.nama}
                        </p>
                        <p className="text-xs text-slate-400">
                          {testimoniAktif.peran} ·{" "}
                          <span className="text-sky-300 font-semibold">
                            {testimoniAktif.instansi}
                          </span>
                        </p>
                      </div>
                    </footer>
                  </m.blockquote>
                </AnimatePresence>
              </div>
            </div>
          )}
        </ScrollSceneTransition>
      </section>
    </div>
  );
}
