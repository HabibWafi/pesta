"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, m, useScroll, useTransform } from "framer-motion";
import {
  ArrowRight,
  Briefcase,
  Building2,
  CalendarCheck,
  CheckCircle2,
  Clock,
  GraduationCap,
  MessageSquareCheck,
  Sparkles,
  UserCheck,
  Video,
} from "lucide-react";
import {
  ClipMaskHeading,
  CurvedDivider,
  RollText,
  TypewriterText,
  useMediaQueryCocok,
} from "@/components/pesta/KineticMotionPrimitives";
import { useKurangiGerak } from "@/lib/use-kurangi-gerak";

interface VidconKineticChapterProps {
  onOpenVidcon: () => void;
}

const LANGKAH_VIDCON = [
  {
    nomor: "01",
    durasi: "2 Menit · Daring 24/7",
    judul: "Ajukan Jadwal Online",
    deskripsi:
      "Pilih tanggal, jam kerja, serta topik konsultasi statistik atau opsi pendampingan inklusif melalui formulir ViDCon.",
    detail: "Tersedia formulir cepat 24 jam tanpa perlu surat pengantar fisik.",
    ikon: CalendarCheck,
    aksen: "#0054a6",
  },
  {
    nomor: "02",
    durasi: "Maks. 1×24 Jam Kerja",
    judul: "Verifikasi & Tautan Rapat",
    deskripsi:
      "Petugas PST BPS Musi Rawas memverifikasi permohonan dan mengirimkan tautan Zoom / Google Meet ke WhatsApp & Email Anda.",
    detail: "Undangan berisi nomor tiket, jadwal pasti, dan tautan rapat resmi.",
    ikon: MessageSquareCheck,
    aksen: "#16794b",
  },
  {
    nomor: "03",
    durasi: "Senin–Jumat · 08.00–15.00",
    judul: "Sesi Tatap Muka Virtual",
    deskripsi:
      "Berdiskusi langsung secara daring bersama staf teknis dan ahli statistik BPS sesuai jadwal yang disepakati.",
    detail: "Dapat didampingi Juru Bahasa Isyarat (JBI) & teks langsung bila diminta.",
    ikon: Video,
    aksen: "#0054a6",
  },
  {
    nomor: "04",
    durasi: "100% Nol Rupiah",
    judul: "Rekomendasi & Rujukan Data",
    deskripsi:
      "Peroleh penjelasan metodologi, rujukan publikasi resmi, notulensi konsultasi, atau arahan rekomendasi statistik gratis.",
    detail: "Seluruh konsultasi dan tindak lanjut diberikan gratis tanpa pungutan.",
    ikon: CheckCircle2,
    aksen: "#e07a16",
  },
] as const;

const TOPIK_KONSULTASI = [
  { id: "sosial", teks: "Data Sosial, Kependudukan, IPM & Kemiskinan" },
  { id: "ekonomi", teks: "Data Perekonomian, PDRB, Inflasi & Pertanian" },
  { id: "metodologi", teks: "Metodologi Sensus, Survei & Penarikan Sampel" },
  { id: "konsep", teks: "Konsep, Definisi & Standar Data Statistik" },
  { id: "romantik", teks: "Rekomendasi Kegiatan Statistik Sektoral (ROMANTIK)" },
  { id: "skripsi", teks: "Bimbingan Tugas Akhir / Skripsi Mahasiswa" },
] as const;

const PERAN_PENGGUNA = [
  {
    id: "opd",
    label: "OPD & Instansi",
    labelLengkap: "OPD & Instansi Pemerintah",
    ikon: Building2,
    ringkas:
      "Koordinasi indikator makro PDRB, kemiskinan, perencanaan daerah, serta penjaminan mutu survei sektoral.",
    topikUtama: ["sosial", "ekonomi", "romantik", "konsep"],
    tips: "Siapkan draf rancangan survei atau daftar indikator RPJMD agar petugas langsung membantu penyelarasan metodologi.",
  },
  {
    id: "akademisi",
    label: "Mahasiswa & Akademisi",
    labelLengkap: "Mahasiswa & Akademisi",
    ikon: GraduationCap,
    ringkas:
      "Bimbingan riset, skripsi, validasi sampel, hingga penelusuran tabel statistik resmi untuk tugas akhir.",
    topikUtama: ["skripsi", "metodologi", "konsep", "sosial"],
    tips: "Tuliskan variabel penelitian dan periode tahun yang dicari di kolom topik agar petugas menyiapkan rujukannya lebih dulu.",
  },
  {
    id: "peneliti",
    label: "Peneliti & Riset",
    labelLengkap: "Peneliti & Lembaga Riset",
    ikon: Briefcase,
    ringkas:
      "Pendalaman konsep variabel data mikro, metodologi survei nasional, serta konsultasi data sektoral.",
    topikUtama: ["metodologi", "konsep", "ekonomi", "sosial"],
    tips: "Anda juga dapat berkonsultasi mengenai kelayakan pengajuan data mikro SILASTIK sebelum mengajukan surat resmi.",
  },
  {
    id: "masyarakat",
    label: "Masyarakat & Media",
    labelLengkap: "Masyarakat Umum & Media",
    ikon: UserCheck,
    ringkas:
      "Klarifikasi angka rilis resmi BPS, kependudukan, sosial ekonomi, serta cara membaca indikator daerah.",
    topikUtama: ["sosial", "ekonomi", "konsep"],
    tips: "Layanan ini terbuka untuk seluruh warga Musi Rawas maupun jurnalis tanpa memerlukan surat pengantar instansi.",
  },
] as const;

/**
 * Sub-komponen lintasan horizontal yang HANYA di-mount ketika mode horizontal aktif.
 * Pemisahan ini memastikan `useScroll({ target: trackOuterRef })` selalu menempel
 * pada elemen DOM `h-[360vh]` yang benar setelah hidrasi maupun perubahan ukuran layar.
 */
function VidconHorizontalTrack({
  onOpenVidcon,
  peranTerpilih,
  setPeranTerpilih,
}: {
  onOpenVidcon: () => void;
  peranTerpilih: string;
  setPeranTerpilih: (id: string) => void;
}) {
  const trackOuterRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const [jarakGeserPx, setJarakGeserPx] = useState(2200);

  // Ukur lebar nyata strip horizontal (hanya saat mount & resize, nol kerja saat scroll)
  useEffect(() => {
    const ukur = () => {
      const stage = stageRef.current;
      const strip = stripRef.current;
      if (!stage || !strip) return;
      const maxX = Math.max(0, strip.scrollWidth - stage.clientWidth);
      setJarakGeserPx(maxX);
    };
    ukur();
    const tundaUkur = window.setTimeout(ukur, 260);
    document.fonts?.ready.then(ukur).catch(() => {});
    const ro = new ResizeObserver(ukur);
    if (stageRef.current) ro.observe(stageRef.current);
    if (stripRef.current) ro.observe(stripRef.current);
    window.addEventListener("resize", ukur, { passive: true });
    return () => {
      window.clearTimeout(tundaUkur);
      ro.disconnect();
      window.removeEventListener("resize", ukur);
    };
  }, []);

  const { scrollYProgress: trackProgress } = useScroll({
    target: trackOuterRef,
    offset: ["start start", "end end"],
  });

  // 0% -> 86% menggeser mulus sampai panel "Sesuaikan Topik" tepat di tengah layar,
  // lalu 86% -> 100% memberi jeda tenang agar pengguna nyaman mengklik tab & tombol.
  const geserX = useTransform(
    trackProgress,
    [0, 0.86, 1],
    [0, -jarakGeserPx, -jarakGeserPx]
  );
  const latarMorph = useTransform(
    trackProgress,
    [0, 0.45, 0.86, 1],
    ["#ffffff", "#eef5fc", "#f6f6f2", "#f6f6f2"]
  );

  const peranAktif =
    PERAN_PENGGUNA.find((p) => p.id === peranTerpilih) ?? PERAN_PENGGUNA[0];

  return (
    <div ref={trackOuterRef} className="relative w-full h-[360vh]">
      <m.div
        ref={stageRef}
        style={{ backgroundColor: latarMorph }}
        className="sticky top-0 h-screen w-full overflow-hidden flex flex-col justify-between pt-20 pb-7"
      >
        {/* Bar Status Atas Terpadu: Identitas ViDCon + Indikator Progres Perjalanan */}
        <div className="max-w-[85rem] w-full mx-auto px-8 flex items-center justify-between gap-6 shrink-0">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#0054a6]/10 border border-[#0054a6]/20 text-[11px] font-bold uppercase tracking-[0.14em] text-[#0054a6]">
              <Video className="w-3.5 h-3.5" />
              <span>Virtual Data Consultation (ViDCon)</span>
            </span>
            <span className="pesta-mono text-[11px] text-slate-500 hidden xl:inline">
              <TypewriterText
                text="Gulir ke bawah untuk menyusuri alur lengkap dari pengajuan hingga topik →"
                kecepatanMs={18}
              />
            </span>
          </div>

          <div className="w-64 space-y-1 shrink-0">
            <div className="flex justify-between pesta-mono text-[10px] font-bold uppercase text-slate-500">
              <span>Pengantar</span>
              <span>Alur 01–04</span>
              <span>Topik</span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-slate-200/90 overflow-hidden">
              <m.div
                style={{ scaleX: trackProgress, transformOrigin: "left" }}
                className="h-full w-full bg-gradient-to-r from-[#0054a6] via-[#16794b] to-[#e07a16] will-change-transform"
              />
            </div>
          </div>
        </div>

        {/* LINTASAN HORIZONTAL TUNGGAL TANPA PEMISAHAN SEKSI */}
        <div className="w-full overflow-hidden my-auto">
          <m.div
            ref={stripRef}
            style={{
              x: geserX,
              paddingLeft: "max(2rem, calc((100vw - 85rem) / 2 + 2rem))",
              paddingRight: "max(2.5rem, calc((100vw - 85rem) / 2 + 2.5rem))",
            }}
            className="flex items-center gap-8 xl:gap-10 w-max py-2 will-change-transform"
          >
                {/* SLIDE 1: PENGANTAR VIDCON & FOTO ORGANIK (Menyatu langsung dengan Alur 01) */}
                <div className="w-[82vw] max-w-[66.25rem] shrink-0 grid grid-cols-12 gap-8 xl:gap-10 items-center pr-4">
                  <div className="col-span-6 space-y-5">
                    <h2 className="leading-[1.04]">
                      <ClipMaskHeading>
                        <span className="pesta-display block text-4xl xl:text-5xl font-extrabold text-[#131c29]">
                          Konsultasi Statistik
                        </span>
                      </ClipMaskHeading>
                      <ClipMaskHeading delay={0.08}>
                        <span className="pesta-serif italic block text-4xl xl:text-5xl font-normal text-[#0054a6] mt-1">
                          Virtual &amp; Terarah.
                        </span>
                      </ClipMaskHeading>
                    </h2>

                    <p className="text-[15px] xl:text-base text-[#526073] leading-relaxed">
                      Diskusikan kebutuhan data, konsep variabel, maupun metodologi survei bersama petugas PST BPS Kabupaten Musi Rawas dari mana saja, tanpa perlu datang langsung ke kantor dan sepenuhnya{" "}
                      <strong className="text-[#16794b] font-semibold">Nol Rupiah</strong>.
                    </p>

                    <div className="flex flex-wrap items-center gap-4 pt-1">
                      <button
                        type="button"
                        onClick={onOpenVidcon}
                        className="pesta-roll-btn inline-flex items-center gap-2.5 min-h-12 px-6 py-3 rounded-full bg-[#0054a6] hover:bg-[#004080] text-white text-sm font-bold shadow-md shadow-[#0054a6]/22 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0054a6]"
                      >
                        <Video className="w-4 h-4" />
                        <RollText text="Daftar Sesi ViDCon Gratis" accentClassName="text-white" />
                        <ArrowRight className="w-4 h-4" />
                      </button>
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                        <Clock className="w-4 h-4 text-[#e07a16]" />
                        Senin–Jumat · 08.00–15.00 WIB
                      </span>
                    </div>
                  </div>

                  <div className="col-span-6 relative">
                    <div className="relative rounded-t-[8rem] rounded-b-[2rem] overflow-hidden aspect-[16/11] bg-slate-100 shadow-2xl shadow-slate-900/12 border-4 border-white ring-1 ring-slate-200/80">
                      <Image
                        src="/images/pesta-editorial/vidcon-session.jpg"
                        alt="Ilustrasi sesi konsultasi statistik virtual ViDCon bersama petugas BPS Musi Rawas"
                        fill
                        sizes="(max-width: 1440px) 42vw, 520px"
                        className="object-cover"
                      />
                    </div>

                    <div className="pesta-float-slow flex items-center gap-2.5 absolute top-5 -left-4 z-20 rounded-2xl bg-[#141f2e] text-white px-4 py-2 shadow-xl border border-white/15">
                      <span className="relative flex h-2.5 w-2.5">
                        <span className="pesta-pulse-ring absolute inset-0 rounded-full bg-emerald-400" />
                        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400" />
                      </span>
                      <span className="text-xs font-bold">Sesi 1-on-1 Ahli Statistik</span>
                    </div>

                    <div className="absolute -bottom-4 left-5 right-5 z-20 rounded-2xl bg-white/95 border border-slate-200/90 shadow-lg px-4 py-2.5 flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-semibold text-[#131c29] truncate">
                        Tautan Zoom / Meet via WA &amp; Email
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#16794b]/10 text-[#16794b] font-bold shrink-0">
                        Tersedia JBI
                      </span>
                    </div>
                  </div>
                </div>

                {/* PENGHUBUNG VISUAL TIPIS KE ALUR 4 LANGKAH */}
                <div
                  aria-hidden="true"
                  className="shrink-0 flex flex-col items-center gap-2 px-1"
                >
                  <span className="pesta-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#0054a6] [writing-mode:vertical-rl] rotate-180">
                    4 Langkah Mudah
                  </span>
                  <span className="w-px h-16 bg-gradient-to-b from-[#0054a6]/40 to-transparent" />
                </div>

                {/* SLIDE 2–5: 4 LANGKAH ALUR VIDCON (Menyatu dalam satu lintasan mulus) */}
                {LANGKAH_VIDCON.map((tahap) => {
                  const Ikon = tahap.ikon;
                  return (
                    <article
                      key={tahap.nomor}
                      className="w-[21.25rem] xl:w-[23.125rem] h-[26.25rem] xl:h-[27.8rem] shrink-0 rounded-[2rem] bg-white border border-slate-200/90 p-7 shadow-lg shadow-slate-900/5 flex flex-col justify-between"
                    >
                      <div className="space-y-5">
                        <div className="flex items-center justify-between">
                          <div
                            className="w-13 h-13 rounded-2xl text-white flex items-center justify-center shadow-md"
                            style={{ backgroundColor: tahap.aksen }}
                          >
                            <Ikon className="w-6 h-6" />
                          </div>
                          <span className="pesta-mono text-4xl font-extrabold text-slate-200">
                            {tahap.nomor}
                          </span>
                        </div>

                        <div>
                          <span className="inline-block pesta-mono text-[11px] font-bold uppercase tracking-wider text-[#0054a6] mb-1.5">
                            {tahap.durasi}
                          </span>
                          <h3 className="pesta-display text-2xl font-extrabold text-[#131c29]">
                            {tahap.judul}
                          </h3>
                          <p className="mt-2.5 text-sm text-[#526073] leading-relaxed">
                            {tahap.deskripsi}
                          </p>
                        </div>
                      </div>

                      <div className="pt-4 border-t border-slate-100 text-xs font-semibold text-slate-600 flex items-center gap-2">
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: tahap.aksen }}
                        />
                        <span>{tahap.detail}</span>
                      </div>
                    </article>
                  );
                })}

                {/* SLIDE 6: PANEL SESUAIKAN TOPIK & PERAN (Menyatu langsung di ujung lintasan!) */}
                <div className="w-[min(86vw,67.5rem)] shrink-0 rounded-[2.25rem] bg-white border border-slate-200/90 p-7 xl:p-9 shadow-xl shadow-slate-900/6">
                  <div className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-slate-200/80">
                    <div>
                      <p className="inline-flex items-center gap-1.5 pesta-mono text-[11px] uppercase tracking-[0.18em] text-[#16794b] font-semibold">
                        <Sparkles className="w-3.5 h-3.5" />
                        Siapa Saja &amp; Topik Pembahasan
                      </p>
                      <h3 className="pesta-display text-2xl xl:text-3xl font-extrabold text-[#131c29] mt-1">
                        Sesuaikan Topik Konsultasi dengan Kebutuhan Anda
                      </h3>
                    </div>

                    <div
                      role="tablist"
                      aria-label="Pilih peran pengguna ViDCon"
                      className="flex flex-wrap gap-1.5"
                    >
                      {PERAN_PENGGUNA.map((peran) => {
                        const Ikon = peran.ikon;
                        const aktif = peran.id === peranAktif.id;
                        return (
                          <button
                            key={peran.id}
                            type="button"
                            role="tab"
                            aria-selected={aktif}
                            onClick={() => setPeranTerpilih(peran.id)}
                            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0054a6] ${
                              aktif
                                ? "bg-[#131c29] text-white shadow-sm"
                                : "bg-[#f6f6f2] text-slate-600 border border-slate-200 hover:border-slate-400 hover:text-[#131c29]"
                            }`}
                          >
                            <Ikon className="w-3.5 h-3.5" />
                            <span>{peran.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <AnimatePresence mode="wait">
                    <m.div
                      key={peranAktif.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.2 }}
                      className="pt-6 grid grid-cols-12 gap-7 items-center"
                    >
                      <div className="col-span-5 space-y-3.5">
                        <h4 className="pesta-display text-xl font-extrabold text-[#131c29]">
                          {peranAktif.labelLengkap}
                        </h4>
                        <p className="text-sm text-[#526073] leading-relaxed">
                          {peranAktif.ringkas}
                        </p>
                        <div className="rounded-2xl bg-[#f6f6f2] border border-slate-200/80 p-3.5 text-xs text-slate-700 leading-relaxed">
                          <span className="font-bold text-[#0054a6] mr-1">
                            Saran persiapan:
                          </span>
                          {peranAktif.tips}
                        </div>
                        <div className="pt-1">
                          <button
                            type="button"
                            onClick={onOpenVidcon}
                            className="pesta-roll-btn inline-flex items-center gap-2 min-h-11 px-5 py-2.5 rounded-full bg-[#0054a6] hover:bg-[#004080] text-white text-xs font-bold shadow-sm transition-colors"
                          >
                            <Video className="w-3.5 h-3.5" />
                            <RollText
                              text={`Ajukan Jadwal (${peranAktif.label})`}
                              accentClassName="text-white"
                            />
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="col-span-7">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-3">
                          Cakupan Topik Konsultasi ({peranAktif.topikUtama.length} paling relevan disorot)
                        </p>
                        <ul className="grid grid-cols-2 gap-2.5">
                          {TOPIK_KONSULTASI.map((topik) => {
                            const disorot = (
                              peranAktif.topikUtama as readonly string[]
                            ).includes(topik.id);
                            return (
                              <li
                                key={topik.id}
                                className={`flex items-start gap-2.5 p-3 rounded-2xl border text-xs transition-all duration-200 ${
                                  disorot
                                    ? "bg-[#eef5fc]/70 border-[#0054a6]/35 text-[#131c29] font-semibold"
                                    : "bg-transparent border-slate-200/70 text-slate-500"
                                }`}
                              >
                                <CheckCircle2
                                  className={`w-4 h-4 shrink-0 mt-0.5 ${
                                    disorot ? "text-[#16794b]" : "text-slate-300"
                                  }`}
                                />
                                <span>{topik.teks}</span>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    </m.div>
                  </AnimatePresence>
                </div>
              </m.div>
            </div>

            {/* Petunjuk halus bagian bawah */}
            <div className="max-w-[85rem] w-full mx-auto px-8 flex items-center justify-between text-[11px] text-slate-500 shrink-0">
              <span className="pesta-mono uppercase tracking-[0.16em]">
                Zoom · Google Meet · 100% Nol Rupiah
              </span>
              <span className="font-semibold text-[#0054a6]">
                Lanjutkan menggulir ke bawah untuk melihat Inovasi Daerah ↓
              </span>
            </div>
          </m.div>
        </div>
  );
}

/**
 * Seksi ViDCon Terpadu — SATU panggung horizontal sinematik pada layar lega
 * (>= 1280×780px), dan otomatis beralih ke tata letak vertikal multi-kolom pada
 * ponsel, laptop berskala 125%–150%, atau mode Hentikan Gerak.
 */
export default function VidconKineticChapter({
  onOpenVidcon,
}: VidconKineticChapterProps) {
  const kurangiGerak = useKurangiGerak();
  const layarHorizontalMemadai = useMediaQueryCocok(
    "(min-width: 1280px) and (min-height: 780px)"
  );
  const pakaiHorizontal = !kurangiGerak && layarHorizontalMemadai;
  const [peranTerpilih, setPeranTerpilih] = useState<string>(PERAN_PENGGUNA[0].id);

  const peranAktif =
    PERAN_PENGGUNA.find((p) => p.id === peranTerpilih) ?? PERAN_PENGGUNA[0];

  return (
    <div id="vidcon" data-pesta-chapter="vidcon" data-pesta-tema="terang">
      <CurvedDivider atas="#141f2e" bawah="#ffffff" />

      {pakaiHorizontal ? (
        <VidconHorizontalTrack
          onOpenVidcon={onOpenVidcon}
          peranTerpilih={peranTerpilih}
          setPeranTerpilih={setPeranTerpilih}
        />
      ) : (
        <section className="w-full bg-white text-[#131c29] py-12 sm:py-16 px-5 sm:px-8">
          <div className="max-w-[82.5rem] mx-auto space-y-9 sm:space-y-12">
          {/* Pengantar */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-6 space-y-5">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0054a6]/8 border border-[#0054a6]/18 text-xs font-bold uppercase tracking-[0.14em] text-[#0054a6]">
                <Video className="w-3.5 h-3.5" />
                <span>Virtual Data Consultation (ViDCon)</span>
              </div>
              <h2 className="leading-[1.04]">
                <span className="pesta-display block text-3xl sm:text-4xl font-extrabold text-[#131c29]">
                  Konsultasi Statistik
                </span>
                <span className="pesta-serif italic block text-3xl sm:text-4xl font-normal text-[#0054a6] mt-1">
                  Virtual &amp; Terarah.
                </span>
              </h2>
              <p className="text-sm sm:text-base text-[#526073] leading-relaxed">
                Diskusikan kebutuhan data, konsep variabel, maupun metodologi survei bersama petugas PST BPS Kabupaten Musi Rawas secara gratis dan <strong className="text-[#16794b]">Nol Rupiah</strong>.
              </p>
              <button
                type="button"
                onClick={onOpenVidcon}
                className="inline-flex items-center gap-2 min-h-11 px-6 py-2.5 rounded-full bg-[#0054a6] text-white text-sm font-bold"
              >
                <Video className="w-4 h-4" />
                <span>Daftar Sesi ViDCon Gratis</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="md:col-span-6 relative rounded-t-[6rem] rounded-b-[1.75rem] overflow-hidden aspect-[16/10] bg-slate-100 border-4 border-white shadow-xl">
              <Image
                src="/images/pesta-editorial/vidcon-session.jpg"
                alt="Ilustrasi sesi konsultasi statistik virtual ViDCon bersama petugas BPS Musi Rawas"
                fill
                sizes="100vw"
                className="object-cover"
              />
            </div>
          </div>

          {/* 4 Langkah */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {LANGKAH_VIDCON.map((tahap) => {
              const Ikon = tahap.ikon;
              return (
                <article
                  key={tahap.nomor}
                  className="rounded-3xl bg-[#f6f6f2] border border-slate-200/90 p-5 space-y-3"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-xl text-white flex items-center justify-center"
                      style={{ backgroundColor: tahap.aksen }}
                    >
                      <Ikon className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="pesta-mono text-xs font-bold text-[#0054a6] block">
                        Langkah {tahap.nomor}
                      </span>
                      <span className="text-[11px] text-slate-500">{tahap.durasi}</span>
                    </div>
                  </div>
                  <h3 className="pesta-display text-lg font-bold text-[#131c29]">
                    {tahap.judul}
                  </h3>
                  <p className="text-sm text-[#526073] leading-relaxed">
                    {tahap.deskripsi}
                  </p>
                </article>
              );
            })}
          </div>

          {/* Sesuaikan Topik */}
          <div className="rounded-3xl bg-[#f6f6f2] border border-slate-200/90 p-6 space-y-5">
            <h3 className="pesta-display text-xl sm:text-2xl font-extrabold text-[#131c29]">
              Sesuaikan Topik Konsultasi dengan Kebutuhan Anda
            </h3>
            <div className="flex flex-wrap gap-2">
              {PERAN_PENGGUNA.map((peran) => {
                const aktif = peran.id === peranAktif.id;
                return (
                  <button
                    key={peran.id}
                    type="button"
                    onClick={() => setPeranTerpilih(peran.id)}
                    className={`min-h-11 px-4 py-2.5 rounded-full text-xs font-bold transition-colors ${
                      aktif
                        ? "bg-[#131c29] text-white"
                        : "bg-white text-slate-600 border border-slate-200"
                    }`}
                  >
                    {peran.label}
                  </button>
                );
              })}
            </div>
            <p className="text-sm text-[#526073]">{peranAktif.ringkas}</p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {TOPIK_KONSULTASI.map((topik) => {
                const disorot = (
                  peranAktif.topikUtama as readonly string[]
                ).includes(topik.id);
                return (
                  <li
                    key={topik.id}
                    className={`flex items-start gap-2 p-3 rounded-xl border text-xs ${
                      disorot
                        ? "bg-white border-[#0054a6]/35 text-[#131c29] font-semibold"
                        : "border-slate-200/70 text-slate-500"
                    }`}
                  >
                    <CheckCircle2
                      className={`w-4 h-4 shrink-0 mt-0.5 ${
                        disorot ? "text-[#16794b]" : "text-slate-300"
                      }`}
                    />
                    <span>{topik.teks}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
        </section>
      )}
    </div>
  );
}
