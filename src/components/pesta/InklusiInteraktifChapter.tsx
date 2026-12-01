"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, m } from "framer-motion";
import {
  Accessibility,
  ArrowRight,
  CheckCircle2,
  Ear,
  Eye,
  HeartHandshake,
  ShieldCheck,
  Users,
  Volume2,
} from "lucide-react";
import {
  AmbientBlueprintDecor,
  ClipMaskHeading,
  CurvedDivider,
  ParallaxFrame,
  RollText,
} from "@/components/pesta/KineticMotionPrimitives";
import { useKurangiGerak } from "@/lib/use-kurangi-gerak";

interface InklusiInteraktifChapterProps {
  onOpenVidcon: () => void;
}

const FITUR_INKLUSIF = [
  {
    id: "jbi",
    labelPendek: "Tuna Rungu (JBI)",
    judul: "Disabilitas Pendengaran (Tuna Rungu)",
    tag: "Opsi JBI di Formulir ViDCon",
    ringkas:
      "Pendampingan Juru Bahasa Isyarat (JBI) dan fitur Live Text Chat selama sesi Virtual Data Consultation (ViDCon).",
    ikon: Ear,
    contohJudul: "Simulasi Teks Langsung & JBI",
    contohTeks:
      "Saat mendaftar ViDCon, pilih kebutuhan 'Juru Bahasa Isyarat' atau 'Teks Tertulis'. Petugas PST menyiapkannya sebelum sesi dimulai.",
    jenisDemo: "jbi" as const,
  },
  {
    id: "lansia",
    labelPendek: "Ramah Lansia",
    judul: "Ramah Lansia (Lanjut Usia)",
    tag: "Pembesar Huruf Hingga 160%",
    ringkas:
      "Komunikasi perlahan dan sabar oleh Petugas PST, disertai pengaturan pembesar huruf hingga 160% serta jarak baris yang lega.",
    ikon: Users,
    contohJudul: "Coba Skala Huruf Langsung",
    contohTeks:
      "Teks membesar proporsional di seluruh halaman sehingga nyaman dibaca tanpa perlu memperbesar layar secara manual.",
    jenisDemo: "lansia" as const,
  },
  {
    id: "suara",
    labelPendek: "Pembaca Suara",
    judul: "Audio Voice Reader (Tuna Netra)",
    tag: "Text-to-Speech Bahasa Indonesia",
    ringkas:
      "Pembaca suara otomatis berbahasa Indonesia (id-ID) yang membacakan isi halaman secara bertahap per kalimat.",
    ikon: Volume2,
    contohJudul: "Gelombang Pembaca Isi Halaman (id-ID)",
    contohTeks:
      "Membacakan seluruh konten utama halaman secara runtut dengan tombol Mulai dan Hentikan langsung dari panel inklusif.",
    jenisDemo: "suara" as const,
  },
  {
    id: "kontras",
    labelPendek: "Kontras Tinggi",
    judul: "Mode Kontras Tinggi (WCAG 2.1 AA)",
    tag: "Hitam-Kuning & Fokus Keyboard",
    ringkas:
      "Modifikasi warna ekstrem Hitam-Kuning, Latar Terang, dan Latar Gelap dengan cincin fokus keyboard tegas tanpa menyembunyikan logo maupun ikon.",
    ikon: Eye,
    contohJudul: "Pratinjau Kontras Tinggi Hitam-Kuning",
    contohTeks:
      "Seluruh teks, tautan, tombol, dan formulir tampil dalam kontras maksimal bagi pengunjung dengan keterbatasan penglihatan.",
    jenisDemo: "kontras" as const,
  },
] as const;

/**
 * Bab 05 — Komitmen Pelayanan Inklusif: Kanvas Warm Sage (#EEF3EE), visual organik
 * berpotongan lengkung, dan simulasi gerak interaktif fitur aksesibilitas WCAG 2.1 AA.
 */
export default function InklusiInteraktifChapter({
  onOpenVidcon,
}: InklusiInteraktifChapterProps) {
  const kurangiGerak = useKurangiGerak();
  const [fiturTerpilih, setFiturTerpilih] = useState<string>(FITUR_INKLUSIF[0].id);
  const [skalaDemo, setSkalaDemo] = useState<100 | 130 | 160>(130);

  const aktif =
    FITUR_INKLUSIF.find((f) => f.id === fiturTerpilih) ?? FITUR_INKLUSIF[0];

  const bukaPanelInklusif = () => {
    window.dispatchEvent(new Event("pesta:buka-aksesibilitas"));
  };

  return (
    <div id="inklusi" data-pesta-chapter="inklusi" data-pesta-tema="terang">
      <CurvedDivider atas="#ffffff" bawah="#eef3ee" />

      <section className="relative w-full bg-[#eef3ee] text-[#131c29] py-14 sm:py-20 lg:min-h-[92svh] flex items-center overflow-x-clip">
        <AmbientBlueprintDecor
          tema="terang"
          labelKiri="PELAYANAN PUBLIK INKLUSIF"
          labelKanan="UU NO. 8 TAHUN 2016 · WCAG 2.1 AA"
        />

        <div className="relative z-10 max-w-[82.5rem] w-full mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* KOLOM KIRI: Foto Berpotongan Lengkung Organik + Lencana WCAG + Jalur Prioritas */}
            <div className="lg:col-span-5 space-y-6">
              <div className="relative">
                <ParallaxFrame
                  rentangY={20}
                  className="rounded-[2.5rem] rounded-tr-[6.5rem] overflow-hidden aspect-[4/3] bg-white shadow-xl shadow-slate-900/10 border-4 border-white ring-1 ring-emerald-900/10"
                >
                  <Image
                    src="/images/pesta-editorial/inklusi-service.jpg"
                    alt="Ilustrasi pelayanan publik inklusif BPS Kabupaten Musi Rawas yang ramah lansia dan penyandang disabilitas"
                    fill
                    sizes="(max-width: 1024px) 100vw, 40vw"
                    className="object-cover"
                  />
                </ParallaxFrame>

                {/* Lencana melayang non-kotak di pojok atas kanan */}
                <div className="pesta-float-slow hidden sm:flex items-center gap-2 absolute -top-3 -right-3 z-20 px-4 py-2 rounded-full bg-[#16794b] text-white text-xs font-bold shadow-lg">
                  <Accessibility className="w-4 h-4" />
                  <span>WCAG 2.1 AA</span>
                </div>
              </div>

              <div className="rounded-3xl bg-white/95 backdrop-blur-sm border border-emerald-900/10 p-6 shadow-sm space-y-4">
                <div className="flex items-start gap-3.5">
                  <div className="w-11 h-11 rounded-2xl bg-[#16794b]/10 text-[#16794b] flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="pesta-display text-base font-bold text-[#131c29]">
                      Jalur Layanan Prioritas (Priority Service)
                    </h3>
                    <p className="text-xs sm:text-sm text-[#526073] mt-1 leading-relaxed">
                      Setiap permohonan dari kelompok rentan langsung diberi tanda prioritas di sistem admin BPS Musi Rawas untuk segera ditindaklanjuti.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={onOpenVidcon}
                    className="pesta-roll-btn inline-flex items-center gap-2 min-h-11 sm:min-h-10 px-4 py-2 rounded-full bg-[#16794b] hover:bg-[#115e3a] text-white text-xs font-bold transition-colors"
                  >
                    <RollText text="Daftar ViDCon Prioritas" accentClassName="text-white" />
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <a
                    href="#kontak"
                    className="inline-flex items-center gap-1.5 min-h-11 sm:min-h-10 px-4 py-2 rounded-full border border-slate-300 bg-white hover:bg-slate-50 text-[#131c29] text-xs font-bold transition-colors"
                  >
                    Hubungi Tim PST Inklusif
                  </a>
                </div>
              </div>
            </div>

            {/* KOLOM KANAN: Narasi Ramah + Pilihan 4 Fitur & Simulasi Gerak Langsung */}
            <div className="lg:col-span-7 space-y-7">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-emerald-900/12 text-[#16794b] text-xs font-bold shadow-xs">
                  <HeartHandshake className="w-4 h-4" />
                  <span>UU No. 8 Tahun 2016 &amp; Standar Aksesibilitas Web</span>
                </div>

                <h2 className="leading-[1.05]">
                  <ClipMaskHeading>
                    <span className="pesta-display block text-3xl sm:text-5xl font-extrabold text-[#131c29]">
                      Pelayanan Ramah
                    </span>
                  </ClipMaskHeading>
                  <ClipMaskHeading delay={0.08}>
                    <span className="pesta-serif italic block text-3xl sm:text-5xl font-normal text-[#16794b] mt-1">
                      Untuk Semua Kalangan.
                    </span>
                  </ClipMaskHeading>
                </h2>

                <p className="text-sm sm:text-base text-[#526073] leading-relaxed max-w-2xl">
                  Seluruh lapisan masyarakat, termasuk lansia, penyandang tuna rungu, tuna netra, dan pengguna berkebutuhan khusus, berhak mengakses data statistik dengan nyaman dan bermartabat.
                </p>
              </div>

              {/* Pemilih 4 Fitur Inklusif */}
              <div
                role="tablist"
                aria-label="Fitur pelayanan inklusif PeSTa"
                className="flex flex-wrap gap-2"
              >
                {FITUR_INKLUSIF.map((item) => {
                  const Ikon = item.ikon;
                  const terpilih = item.id === aktif.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={terpilih}
                      onClick={() => setFiturTerpilih(item.id)}
                      className={`inline-flex min-h-11 items-center gap-2 px-4 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16794b] ${
                        terpilih
                          ? "bg-[#131c29] text-white shadow-sm scale-[1.02]"
                          : "bg-white text-slate-700 border border-slate-200 hover:border-slate-400"
                      }`}
                    >
                      <Ikon className="w-4 h-4" />
                      <span>{item.labelPendek}</span>
                    </button>
                  );
                })}
              </div>

              {/* Panel Detail + Simulasi Interaktif Nyata */}
              <div className="rounded-3xl bg-white border border-slate-200/90 p-6 sm:p-8 shadow-md shadow-slate-900/5 space-y-5">
                <AnimatePresence mode="wait">
                  <m.div
                    key={aktif.id}
                    initial={kurangiGerak ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={kurangiGerak ? undefined : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.25 }}
                    className="space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="pesta-display text-xl font-bold text-[#131c29]">
                        {aktif.judul}
                      </h3>
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#16794b] bg-[#16794b]/10 px-3 py-1 rounded-full">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {aktif.tag}
                      </span>
                    </div>

                    <p className="text-sm text-[#526073] leading-relaxed">
                      {aktif.ringkas}
                    </p>

                    {/* Simulasi visual dinamis sesuai fitur */}
                    {aktif.jenisDemo === "kontras" ? (
                      <div className="rounded-2xl bg-black border-2 border-[#ff0] p-5 text-[#ff0] space-y-2.5">
                        <p className="pesta-mono text-xs font-bold uppercase tracking-wider">
                          {aktif.contohJudul}
                        </p>
                        <p className="text-sm font-bold leading-relaxed">
                          {aktif.contohTeks}
                        </p>
                        <span className="inline-block px-3 py-1 rounded bg-[#ff0] text-black text-xs font-extrabold underline">
                          Contoh Tombol Kontras Maksimal
                        </span>
                      </div>
                    ) : aktif.jenisDemo === "lansia" ? (
                      <div className="rounded-2xl bg-[#f6f6f2] border border-slate-200 p-5 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="pesta-mono text-[11px] font-bold uppercase text-[#0054a6]">
                            {aktif.contohJudul} ({skalaDemo}%)
                          </p>
                          <div className="flex items-center gap-1">
                            {([100, 130, 160] as const).map((s) => (
                              <button
                                key={s}
                                type="button"
                                onClick={() => setSkalaDemo(s)}
                                className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-colors ${
                                  skalaDemo === s
                                    ? "bg-[#0054a6] text-white"
                                    : "bg-white text-slate-600 border border-slate-200"
                                }`}
                              >
                                {s}%
                              </button>
                            ))}
                          </div>
                        </div>
                        <p
                          className="font-bold text-[#131c29] leading-relaxed transition-all duration-200"
                          style={{
                            fontSize:
                              skalaDemo === 100
                                ? "0.95rem"
                                : skalaDemo === 130
                                ? "1.18rem"
                                : "1.38rem",
                          }}
                        >
                          {aktif.contohTeks}
                        </p>
                      </div>
                    ) : aktif.jenisDemo === "suara" ? (
                      <div className="rounded-2xl bg-[#141f2e] text-white p-5 flex items-center gap-4">
                        <div
                          aria-hidden="true"
                          className="flex items-end gap-1 h-10 px-2 shrink-0"
                        >
                          {[0, 0.15, 0.3, 0.45, 0.2].map((delay, i) => (
                            <span
                              key={i}
                              style={{ animationDelay: `${delay}s` }}
                              className="pesta-eq-bar w-1.5 h-8 rounded-full bg-emerald-400"
                            />
                          ))}
                        </div>
                        <div>
                          <p className="pesta-mono text-[11px] font-bold uppercase text-sky-300">
                            {aktif.contohJudul}
                          </p>
                          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed mt-1">
                            {aktif.contohTeks}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="rounded-2xl bg-[#f6f6f2] border border-slate-200 p-5 space-y-2">
                        <div className="flex items-center justify-between">
                          <p className="text-xs font-bold text-[#16794b] uppercase tracking-wider">
                            {aktif.contohJudul}
                          </p>
                          <span className="px-2 py-0.5 rounded bg-[#16794b]/12 text-[#16794b] pesta-mono text-[10px] font-bold">
                            LIVE CC · JBI
                          </span>
                        </div>
                        <p className="text-sm text-slate-700 leading-relaxed">
                          {aktif.contohTeks}
                        </p>
                      </div>
                    )}
                  </m.div>
                </AnimatePresence>

                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs text-slate-500">
                    Seluruh penyesuaian tersimpan otomatis di peramban Anda.
                  </p>
                  <button
                    type="button"
                    onClick={bukaPanelInklusif}
                    className="pesta-roll-btn inline-flex items-center gap-2 min-h-11 px-5 py-2.5 rounded-full bg-[#0054a6] hover:bg-[#004080] text-white text-xs sm:text-sm font-bold shadow-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0054a6]"
                  >
                    <Accessibility className="w-4 h-4" />
                    <RollText text="Buka Panel Layanan Inklusif" accentClassName="text-white" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
