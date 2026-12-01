"use client";

import { useState } from "react";
import { AnimatePresence, m } from "framer-motion";
import {
  ArrowUpRight,
  Building2,
  CheckCircle2,
  Code2,
  ExternalLink,
  FlaskConical,
  Library,
} from "lucide-react";
import { IlustrasiLayananNasional } from "@/components/pesta/PestaMotionIllustrations";
import {
  AmbientBlueprintDecor,
  ClipMaskHeading,
  CurvedDivider,
  OrganicContourBackdrop,
  OutToInMotion,
  RollText,
  ScrollSceneTransition,
  TypewriterText,
} from "@/components/pesta/KineticMotionPrimitives";
import { useKurangiGerak } from "@/lib/use-kurangi-gerak";

const LAYANAN_NASIONAL = [
  {
    id: "perpustakaan" as const,
    nomor: "01",
    nama: "Perpustakaan Digital BPS",
    kategori: "Katalog Publikasi Nasional",
    audiens: "Mahasiswa, Peneliti, & Masyarakat Umum",
    taglineKetik: "Telusuri ribuan publikasi resmi BPS seluruh Indonesia secara gratis.",
    ringkas:
      "Katalog daring seluruh buku publikasi, monografi, dan koleksi statistik resmi BPS seluruh Indonesia yang dapat ditelusuri serta diunduh gratis.",
    kapanButuh: [
      "Mencari buku Kabupaten/Provinsi Dalam Angka lintas tahun & lintas wilayah",
      "Mengunduh PDF publikasi resmi nasional sebagai referensi tugas akhir atau laporan",
      "Menelusuri arsip publikasi sensus & survei BPS RI secara terpusat",
    ],
    tautan: "https://perpustakaan.bps.go.id/opac/",
    labelTautan: "Buka Perpustakaan Digital",
    ikon: Library,
  },
  {
    id: "statinalab" as const,
    nomor: "02",
    nama: "StatInaLab",
    kategori: "Statistics Indonesia Data Lab",
    audiens: "Peneliti Lanjutan, Akademisi, & Lembaga Riset",
    taglineKetik: "Lingkungan aman pengolahan data mikro langsung untuk riset kebijakan.",
    ringkas:
      "Fasilitas laboratorium pemrosesan data mikro secara langsung dan terkendali untuk kebutuhan analisis riset mendalam di luar tabel publikasi standar.",
    kapanButuh: [
      "Memerlukan pengolahan data mikro detail (Susenas, Sakernas, dll.) berstandar keamanan tinggi",
      "Menjalankan model ekonometrika/statistik khusus langsung pada lingkungan lab BPS",
      "Menyusun riset kebijakan publik tingkat lanjut bersama pembimbing/institusi",
    ],
    tautan: "https://statinalab.bps.go.id/",
    labelTautan: "Pelajari StatInaLab",
    ikon: FlaskConical,
  },
  {
    id: "webapi" as const,
    nomor: "03",
    nama: "Web API BPS",
    kategori: "Portal Pengembang Resmi (REST JSON)",
    audiens: "Developer, OPD Digital, & Integrator Aplikasi",
    taglineKetik: "GET /v1/api/list/domain/1605 untuk integrasi data resmi langsung ke aplikasi.",
    ringkas:
      "Antarmuka pemrograman (API) resmi BPS RI bagi pengembang yang ingin menarik data statistik terverifikasi secara otomatis ke aplikasi, web, atau dashboard instansi.",
    kapanButuh: [
      "Mengintegrasikan indikator resmi Musi Rawas (kode domain 1605) langsung ke portal OPD",
      "Membangun aplikasi pemantauan ekonomi, inflasi, atau kependudukan yang selalu mutakhir",
      "Menghindari input manual angka tabel lewat skema REST API JSON terdokumentasi",
    ],
    tautan: "https://webapi.bps.go.id/developer/",
    labelTautan: "Buka Portal Web API",
    ikon: Code2,
  },
  {
    id: "pstpusat" as const,
    nomor: "04",
    nama: "Pelayanan Statistik Terpadu (PST) Pusat",
    kategori: "Layanan Lintas Provinsi & Nasional",
    audiens: "Instansi Pusat, Peneliti Nasional, & Publik",
    taglineKetik: "Satu pintu nasional untuk kebutuhan data lintas 38 provinsi di Indonesia.",
    ringkas:
      "Satu pintu layanan statistik tingkat nasional dari BPS RI untuk permohonan data lintas provinsi, konsultasi standar metodologi nasional, dan rujukan data strategis.",
    kapanButuh: [
      "Membutuhkan perbandingan data agregat 38 provinsi atau skala nasional",
      "Mengajukan konsultasi metodologi survei yang melampaui cakupan satu kabupaten",
      "Mencari direktori layanan PST seluruh satuan kerja BPS di Indonesia",
    ],
    tautan: "https://pst.bps.go.id/",
    labelTautan: "Kunjungi PST BPS Pusat",
    ikon: Building2,
  },
] as const;

/**
 * Seksi Integrasi & Layanan Statistik Nasional BPS RI — ditempatkan tepat
 * setelah Layanan Utama PeSTa dengan transisi gelap elegan, animasi ketik,
 * dan panggung pratinjau interaktif.
 */
export default function IntegrasiNasionalChapter() {
  const kurangiGerak = useKurangiGerak();
  const [nasionalAktif, setNasionalAktif] = useState<string>(LAYANAN_NASIONAL[0].id);

  const portalNasional =
    LAYANAN_NASIONAL.find((l) => l.id === nasionalAktif) ?? LAYANAN_NASIONAL[0];

  return (
    <div
      id="integrasi"
      data-pesta-chapter="integrasi"
      data-pesta-tema="gelap"
    >
      <CurvedDivider atas="#f6f6f2" bawah="#141f2e" />

      <section className="relative w-full bg-[#141f2e] text-slate-100 py-14 sm:py-26 overflow-x-clip">
        <OrganicContourBackdrop tema="gelap" className="absolute inset-0 z-0" />
        <AmbientBlueprintDecor
          tema="gelap"
          labelKiri="INTEGRASI LAYANAN NASIONAL"
          labelKanan="PST BPS RI · 4 PORTAL TERPADU"
        />

        <ScrollSceneTransition className="relative z-10 max-w-[83.75rem] mx-auto px-5 sm:px-8 space-y-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3">
              <OutToInMotion arah="kiri">
                <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-400/12 border border-sky-400/25 text-xs font-bold text-sky-300">
                  <Building2 className="w-3.5 h-3.5" />
                  Dikelola Langsung PST BPS Pusat (Terpisah dari Layanan Kabupaten)
                </span>
              </OutToInMotion>

              <ClipMaskHeading>
                <h2 className="pesta-display text-3xl sm:text-5xl font-extrabold text-white leading-[1.06]">
                  Integrasi Statistik{" "}
                  <span className="pesta-serif italic font-normal text-sky-300">
                    Nasional BPS RI
                  </span>
                </h2>
              </ClipMaskHeading>
            </div>

            <OutToInMotion arah="kanan" className="max-w-md space-y-2">
              <p className="text-sm text-slate-300 leading-relaxed">
                Selain layanan tingkat Kabupaten Musi Rawas, Anda juga dapat mengakses langsung 4 portal strategis tingkat pusat BPS Republik Indonesia berikut.
              </p>
              <p className="pesta-mono text-[11px] text-emerald-300/90">
                <TypewriterText
                  text={portalNasional.taglineKetik}
                  triggerKey={portalNasional.id}
                  kecepatanMs={18}
                  tundaMs={60}
                />
              </p>
            </OutToInMotion>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
            {/* KOLOM KIRI: 4 Pemilih Portal dengan Stagger Out-to-In */}
            <div
              role="tablist"
              aria-label="Pilih layanan statistik nasional BPS RI"
              className="lg:col-span-5 flex flex-col gap-3"
            >
              {LAYANAN_NASIONAL.map((item, idx) => {
                const Ikon = item.ikon;
                const aktif = item.id === portalNasional.id;
                return (
                  <OutToInMotion key={item.id} arah="kiri" delay={idx * 0.06}>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={aktif}
                      onClick={() => setNasionalAktif(item.id)}
                      onMouseEnter={() => setNasionalAktif(item.id)}
                      className={`group w-full text-left rounded-2xl p-4 sm:p-5 border transition-all duration-300 flex items-center justify-between gap-4 focus-visible:outline-2 focus-visible:outline-sky-300 ${
                        aktif
                          ? "bg-white/12 border-sky-400/55 shadow-lg shadow-sky-950/40 translate-x-1"
                          : "bg-white/[0.03] border-white/10 hover:bg-white/[0.07] hover:border-white/20"
                      }`}
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div
                          className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                            aktif
                              ? "bg-[#0054a6] text-white shadow-md"
                              : "bg-white/8 text-sky-300 group-hover:bg-white/14"
                          }`}
                        >
                          <Ikon className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="pesta-mono text-[10px] font-bold text-sky-300">
                              {item.nomor}
                            </span>
                            <span className="text-[11px] text-slate-400 truncate">
                              {item.kategori}
                            </span>
                          </div>
                          <h3 className="pesta-display text-base sm:text-lg font-bold text-white truncate mt-0.5">
                            {item.nama}
                          </h3>
                          <p className="text-[11px] text-sky-200/80 truncate mt-0.5">
                            Untuk: {item.audiens}
                          </p>
                        </div>
                      </div>
                      <ArrowUpRight
                        className={`w-4 h-4 shrink-0 transition-transform ${
                          aktif
                            ? "text-sky-300 translate-x-0.5 -translate-y-0.5"
                            : "text-slate-500 group-hover:text-slate-300"
                        }`}
                      />
                    </button>
                  </OutToInMotion>
                );
              })}
            </div>

            {/* KOLOM KANAN: Panggung Pratinjau Motion Graphic (Out-to-In Zoom) */}
            <OutToInMotion
              arah="zoom-in"
              delay={0.1}
              className="lg:col-span-7 rounded-[2rem] bg-gradient-to-br from-[#1b2b3d] to-[#101a26] border border-white/14 p-6 sm:p-8 flex flex-col justify-between shadow-2xl shadow-black/30"
            >
              <AnimatePresence mode="wait">
                <m.div
                  key={portalNasional.id}
                  initial={kurangiGerak ? false : { opacity: 0, scale: 0.96, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={kurangiGerak ? undefined : { opacity: 0, scale: 0.98, y: -6 }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  className="space-y-6"
                >
                  <div className="rounded-2xl bg-[#0d1622]/90 border border-white/8 p-4 relative overflow-hidden">
                    <div className="flex items-center justify-between text-[10px] pesta-mono uppercase tracking-widest text-slate-400 mb-2">
                      <span>Ekosistem BPS RI · {portalNasional.nomor}</span>
                      <span className="text-sky-300">{portalNasional.kategori}</span>
                    </div>
                    <IlustrasiLayananNasional jenis={portalNasional.id} />
                  </div>

                  <div className="space-y-2.5">
                    <h3 className="pesta-display text-2xl sm:text-3xl font-extrabold text-white">
                      {portalNasional.nama}
                    </h3>
                    <p className="text-sm text-slate-300 leading-relaxed">
                      {portalNasional.ringkas}
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    <p className="pesta-mono text-[11px] uppercase tracking-[0.16em] text-amber-300 font-bold">
                      Kapan Anda membutuhkan portal ini?
                    </p>
                    <ul className="space-y-2">
                      {portalNasional.kapanButuh.map((poin) => (
                        <li
                          key={poin}
                          className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-200 leading-relaxed"
                        >
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                          <span>{poin}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs text-slate-400">
                      Audiens utama:{" "}
                      <strong className="text-slate-200">{portalNasional.audiens}</strong>
                    </span>
                    <a
                      href={portalNasional.tautan}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="pesta-roll-btn inline-flex items-center gap-2 min-h-11 px-6 py-2.5 rounded-full bg-white hover:bg-sky-100 text-[#131c29] text-xs sm:text-sm font-bold shadow-md transition-colors"
                    >
                      <RollText text={portalNasional.labelTautan} accentClassName="text-[#0054a6]" />
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                </m.div>
              </AnimatePresence>
            </OutToInMotion>
          </div>
        </ScrollSceneTransition>
      </section>
    </div>
  );
}
