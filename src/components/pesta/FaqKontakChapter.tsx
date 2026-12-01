"use client";

import { useEffect, useState, type KeyboardEvent } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, m } from "framer-motion";
import { toast } from "sonner";
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  Check,
  Clock,
  Copy,
  ExternalLink,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Send,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { contactSchema, type ContactFormData } from "@/lib/schemas/contact";
import PetaLokasi from "@/components/ui/PetaLokasi";
import type { KontenLanding, PengaturanLanding } from "@/components/HomeClient";
import FaqDialogSinta from "@/components/pesta/FaqDialogSinta";
import { IlustrasiPengaduan } from "@/components/pesta/PestaMotionIllustrations";
import {
  AmbientBlueprintDecor,
  ClipMaskHeading,
  CurvedDivider,
  OutToInMotion,
  RollText,
  ScrollSceneTransition,
} from "@/components/pesta/KineticMotionPrimitives";
import { useKurangiGerak } from "@/lib/use-kurangi-gerak";

const PRESET_SUBJEK = [
  "Permintaan Data Statistik",
  "Konsultasi Metodologi / PDRB",
  "Jadwal ViDCon",
  "Informasi Layanan PST",
] as const;

interface FaqKontakChapterProps {
  tampilFaq: boolean;
  faq: KontenLanding["faq"];
  onOpenPengaduan: () => void;
  onOpenVidcon: () => void;
  onOpenPermintaanData: () => void;
  tampilSinta: boolean;
  pengaturan: PengaturanLanding;
  tampilPeta: boolean;
  googleMapsKey: string;
}

/**
 * Bab 07 (FAQ Dialog Interaktif Penanya × Sinta 3D) & Bab 08 (Pusat Kendali
 * Kontak & Eskalasi Pengaduan Non-Kartu).
 */
export default function FaqKontakChapter({
  tampilFaq,
  faq,
  onOpenPengaduan,
  onOpenVidcon,
  onOpenPermintaanData,
  tampilSinta,
  pengaturan,
  tampilPeta,
  googleMapsKey,
}: FaqKontakChapterProps) {
  const kurangiGerak = useKurangiGerak();

  const [jalurAduan, setJalurAduan] = useState<"internal" | "lapor" | "wbs">("internal");
  const [tersalin, setTersalin] = useState<"email" | "telepon" | null>(null);
  const [statusBukaWib, setStatusBukaWib] = useState<boolean | null>(null);

  // Hitung status jam operasional WIB di sisi klien (bebas ketidakcocokan SSR)
  useEffect(() => {
    const hitungStatusWib = () => {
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
        const totalMenit = jam * 60 + menit;
        const hariKerja = ["Mon", "Tue", "Wed", "Thu", "Fri"].includes(hari);
        const tutupMenit = hari === "Fri" ? 16 * 60 : 15 * 60 + 30;
        setStatusBukaWib(hariKerja && totalMenit >= 8 * 60 && totalMenit <= tutupMenit);
      } catch {
        setStatusBukaWib(null);
      }
    };
    const timer = window.setTimeout(hitungStatusWib, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormData>({
    resolver: zodResolver(contactSchema),
    shouldFocusError: true,
  });

  const salinTeks = async (jenis: "email" | "telepon", nilai: string) => {
    try {
      await navigator.clipboard.writeText(nilai);
      setTersalin(jenis);
      toast.success(
        jenis === "email" ? "Email resmi disalin" : "Nomor telepon kantor disalin",
        { description: nilai }
      );
      window.setTimeout(() => setTersalin(null), 1800);
    } catch {
      toast.info(nilai);
    }
  };

  const onSubmit = async (data: ContactFormData) => {
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Gagal mengirim pesan");
      }

      toast.success("Pesan Anda Berhasil Terkirim!", {
        description: `Terima kasih Sdr/i ${data.nama}. Tim BPS Musi Rawas akan merespon via email ${data.email}.`,
      });
      reset();
    } catch (err) {
      toast.error("Gagal Mengirim Pesan", {
        description:
          (err instanceof Error && err.message) || "Terjadi kendala jaringan.",
      });
    }
  };

  const tombolTextarea = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      void handleSubmit(onSubmit)();
    }
  };

  const adaFaq = tampilFaq && faq.length > 0;

  const detailEskalasi = {
    internal: {
      tingkat: "Tingkat 01 · Penanganan Langsung",
      lencana: pengaturan["istilah.aduan_kartu"],
      judul: pengaturan["istilah.aduan_judul"],
      penindak: "Staf Pengawas Internal BPS Kabupaten Musi Rawas",
      deskripsi:
        "Cocok untuk menyampaikan masukan mutu layanan data, ketidaksesuaian jadwal, atau kendala akses di lingkungan PST Kabupaten Musi Rawas secara rahasia dan cepat.",
      jaminan: "Identitas pelapor dilindungi penuh & dipantau langsung oleh tim pengawas.",
      aksenBg: "bg-[#e07a16]",
      aksenTeks: "text-[#b85d08]",
    },
    lapor: {
      tingkat: "Tingkat 02 · Integrasi Nasional",
      lencana: "SP4N-LAPOR!",
      judul: "Laporan Pelayanan Publik Pemerintah RI",
      penindak: "Kementerian PANRB, Ombudsman RI & Kantor Staf Presiden",
      deskripsi:
        "Kanal pengaduan terintegrasi secara nasional milik Pemerintah Republik Indonesia untuk eskalasi pelayanan publik lintas instansi dengan nomor tiket pelacakan nasional.",
      jaminan: "Terhubung resmi dengan sistem pengawasan pelayanan publik nasional.",
      aksenBg: "bg-rose-600",
      aksenTeks: "text-rose-700",
    },
    wbs: {
      tingkat: "Tingkat 03 · Etik & Anti-Korupsi",
      lencana: "WBS BPS RI",
      judul: "Whistleblowing System (WBS) BPS RI",
      penindak: "Inspektorat Utama Badan Pusat Statistik RI",
      deskripsi:
        "Kanal khusus berskala pusat untuk melaporkan dugaan gratifikasi, pungutan liar (di luar komitmen 0 Rp), penyalahgunaan wewenang, atau pelanggaran kode etik pegawai.",
      jaminan: "Ditangani langsung Inspektorat Utama BPS RI secara independen & rahasia.",
      aksenBg: "bg-[#0054a6]",
      aksenTeks: "text-[#0054a6]",
    },
  } as const;

  const aktifEskalasi = detailEskalasi[jalurAduan];

  return (
    <div className="bg-[#f6f6f2] text-[#131c29]">
      <CurvedDivider atas="#0c1522" bawah="#f6f6f2" />

      {/* =====================================================================
          BAB 07 — FAQ DIALOG INTERAKTIF PENANYA × SINTA 3D
         ===================================================================== */}
      {adaFaq && (
        <FaqDialogSinta
          faq={faq}
          onOpenVidcon={onOpenVidcon}
          onOpenPengaduan={onOpenPengaduan}
          onOpenPermintaanData={onOpenPermintaanData}
          tampilSinta={tampilSinta}
        />
      )}

      {/* =====================================================================
          BAB 08 — PUSAT KENDALI KONTAK & ESKALASI PENGADUAN NON-KARTU
         ===================================================================== */}
      <section
        id="kontak"
        data-pesta-chapter="kontak"
        data-pesta-tema="terang"
        className="relative w-full py-20 sm:py-28 scroll-mt-20 border-t border-slate-200/90 overflow-x-clip"
      >
        <AmbientBlueprintDecor
          tema="terang"
          labelKiri="KONTAK & PENGADUAN RESMI"
          labelKanan="AGROPOLITAN MUARA BELITI"
        />

        <ScrollSceneTransition className="relative z-10 max-w-[82.5rem] mx-auto px-5 sm:px-8 space-y-16">
          {/* Tajuk Pembuka Kontak */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="pesta-mono text-xs uppercase tracking-[0.2em] text-[#0054a6] font-semibold">
                Pelayanan Statistik Terpadu &amp; Pengaduan Resmi
              </p>
              <ClipMaskHeading>
                <h2 className="leading-[1.06]">
                  <span className="pesta-display text-3xl sm:text-5xl font-extrabold text-[#131c29]">
                    Hubungi{" "}
                  </span>
                  <span className="pesta-serif italic text-3xl sm:text-5xl font-normal text-[#0054a6]">
                    BPS Musi Rawas
                  </span>
                </h2>
              </ClipMaskHeading>
            </div>
            <OutToInMotion arah="kanan" className="max-w-md">
              <p className="text-sm sm:text-base text-[#526073] leading-relaxed">
                Pilih jalur eskalasi pengaduan yang sesuai kebutuhan, salin kontak resmi PST, atau kirim pesan langsung lewat meja editorial di bawah ini.
              </p>
            </OutToInMotion>
          </div>

          {/* BAGIAN A: PEMILIH ESKALASI PENGADUAN 3 TINGKAT INTERAKTIF (BUKAN 3 KARTU STATIS!) */}
          <OutToInMotion arah="zoom-in" className="rounded-[2.25rem] bg-white border border-slate-200/90 shadow-lg shadow-slate-900/5 overflow-hidden">
            {/* Bar Pemilihan 3 Tingkat di Atas */}
            <div
              role="tablist"
              aria-label="Pilih tingkat kanal pengaduan resmi"
              className="grid grid-cols-1 md:grid-cols-3 border-b border-slate-200/90 bg-[#fafaf7]"
            >
              {(
                [
                  {
                    id: "internal" as const,
                    nomor: "01",
                    judul: pengaturan["istilah.aduan_kartu"],
                    sub: "Internal BPS Musi Rawas",
                    ikon: ShieldAlert,
                    warnaAktif: "border-b-[#e07a16] text-[#b85d08]",
                  },
                  {
                    id: "lapor" as const,
                    nomor: "02",
                    judul: "SP4N-LAPOR!",
                    sub: "Nasional · Pemerintah RI",
                    ikon: Building2,
                    warnaAktif: "border-b-rose-600 text-rose-700",
                  },
                  {
                    id: "wbs" as const,
                    nomor: "03",
                    judul: "WBS BPS RI",
                    sub: "Etik & Anti-Korupsi Pusat",
                    ikon: AlertTriangle,
                    warnaAktif: "border-b-[#0054a6] text-[#0054a6]",
                  },
                ] as const
              ).map((tab) => {
                const Ikon = tab.ikon;
                const aktif = jalurAduan === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={aktif}
                    onClick={() => setJalurAduan(tab.id)}
                    className={`flex items-center gap-3.5 px-6 py-5 text-left border-b-[3px] transition-all focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#0054a6] ${
                      aktif
                        ? `bg-white ${tab.warnaAktif}`
                        : "border-b-transparent text-slate-500 hover:bg-white/60 hover:text-[#131c29]"
                    }`}
                  >
                    <span className="pesta-mono text-xs font-bold opacity-70">
                      {tab.nomor}
                    </span>
                    <Ikon className="w-5 h-5 shrink-0" />
                    <div className="min-w-0">
                      <p className="pesta-display text-sm sm:text-base font-extrabold truncate">
                        {tab.judul}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">{tab.sub}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Panel Spotlight Jalur Terpilih + Objek Perisai Non-Kotak */}
            <div className="p-6 sm:p-10">
              <AnimatePresence mode="wait">
                <m.div
                  key={jalurAduan}
                  initial={kurangiGerak ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={kurangiGerak ? undefined : { opacity: 0, y: -4 }}
                  transition={{ duration: 0.16 }}
                  className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center"
                >
                  <div className="md:col-span-3 flex flex-col items-center justify-center">
                    <IlustrasiPengaduan tingkat={jalurAduan} />
                  </div>

                  <div className="md:col-span-6 space-y-3">
                    <p className={`pesta-mono text-[11px] font-bold uppercase tracking-[0.18em] ${aktifEskalasi.aksenTeks}`}>
                      {aktifEskalasi.tingkat}
                    </p>
                    <h3 className="pesta-display text-2xl sm:text-3xl font-extrabold text-[#131c29]">
                      {aktifEskalasi.judul}
                    </h3>
                    <p className="text-sm text-[#526073] leading-relaxed">
                      {aktifEskalasi.deskripsi}
                    </p>
                    <div className="pt-1 flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-600">
                      <span>
                        <strong className="text-[#131c29]">Penindak lanjut:</strong>{" "}
                        {aktifEskalasi.penindak}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[#16794b] font-semibold">
                        <Check className="w-3.5 h-3.5" />
                        {aktifEskalasi.jaminan}
                      </span>
                    </div>
                  </div>

                  <div className="md:col-span-3 flex md:justify-end">
                    {jalurAduan === "internal" ? (
                      <button
                        type="button"
                        onClick={onOpenPengaduan}
                        className="pesta-roll-btn inline-flex items-center justify-center gap-2 min-h-12 px-6 py-3 rounded-full bg-[#e07a16] hover:bg-[#c5680f] text-white text-sm font-bold shadow-md transition-colors w-full md:w-auto"
                      >
                        <RollText text={pengaturan["istilah.aduan_tombol"]} accentClassName="text-white" />
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    ) : jalurAduan === "lapor" ? (
                      <a
                        href="https://www.lapor.go.id"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="pesta-roll-btn inline-flex items-center justify-center gap-2 min-h-12 px-6 py-3 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-sm font-bold shadow-md transition-colors w-full md:w-auto"
                      >
                        <RollText text="Buka lapor.go.id" accentClassName="text-white" />
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    ) : (
                      <a
                        href="https://webapps.bps.go.id/pengaduan/wbs/beranda"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="pesta-roll-btn inline-flex items-center justify-center gap-2 min-h-12 px-6 py-3 rounded-full bg-[#0054a6] hover:bg-[#004080] text-white text-sm font-bold shadow-md transition-colors w-full md:w-auto"
                      >
                        <RollText text="Buka WBS BPS RI" accentClassName="text-white" />
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                </m.div>
              </AnimatePresence>
            </div>
          </OutToInMotion>

          {/* BAGIAN B: KOMPOSISI ASIMETRIS — PANEL ARSITEKTURAL GELAP PST + MEJA PESAN EDITORIAL TERBUKA */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* KOLOM KIRI: Panel Arsitektural Gelap (Status WIB Langsung + Salin 1-Klik + Peta Menyatu) */}
            <OutToInMotion arah="kiri" className="lg:col-span-5 rounded-[2.25rem] bg-[#141f2e] text-white overflow-hidden shadow-2xl shadow-slate-900/18 flex flex-col justify-between">
              <div className="p-7 sm:p-8 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="pesta-mono text-[10px] uppercase tracking-[0.2em] text-sky-300 font-bold">
                    Kantor PST · Muara Beliti
                  </span>
                  {statusBukaWib !== null && (
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold ${
                        statusBukaWib
                          ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/35"
                          : "bg-amber-500/18 text-amber-300 border border-amber-400/30"
                      }`}
                    >
                      <span
                        className={`w-2 h-2 rounded-full ${
                          statusBukaWib ? "bg-emerald-400" : "bg-amber-400"
                        }`}
                      />
                      {statusBukaWib ? "Sedang Melayani (WIB)" : "Di Luar Jam Kerja"}
                    </span>
                  )}
                </div>

                <div className="space-y-4 text-sm">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 text-sky-400 shrink-0 mt-1" />
                    <p className="text-slate-200 leading-relaxed">
                      {pengaturan["kontak.alamat"]}
                    </p>
                  </div>

                  <div className="flex items-start gap-3">
                    <Clock className="w-4 h-4 text-amber-400 shrink-0 mt-1" />
                    <p className="text-slate-300 whitespace-pre-line leading-relaxed text-xs sm:text-sm">
                      {pengaturan["kontak.jam_layanan"]}
                    </p>
                  </div>

                  {/* Aksi cepat salin email & telepon */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => salinTeks("email", pengaturan["kontak.email"])}
                      className="group flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-left transition-colors"
                    >
                      <div className="min-w-0 flex items-center gap-2">
                        <Mail className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                        <span className="text-xs font-semibold text-white truncate">
                          {pengaturan["kontak.email"]}
                        </span>
                      </div>
                      {tersalin === "email" ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 text-slate-400 group-hover:text-white shrink-0" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => salinTeks("telepon", pengaturan["kontak.telepon"])}
                      className="group flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-left transition-colors"
                    >
                      <div className="min-w-0 flex items-center gap-2">
                        <Phone className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span className="pesta-mono text-xs font-semibold text-white truncate">
                          {pengaturan["kontak.telepon"]}
                        </span>
                      </div>
                      {tersalin === "telepon" ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 text-slate-400 group-hover:text-white shrink-0" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Peta Menyatu di Bagian Bawah Panel Gelap */}
              {tampilPeta && (
                <div className="min-h-[250px] flex-1 border-t border-white/10">
                  <PetaLokasi
                    lat={pengaturan["peta.lat"]}
                    lng={pengaturan["peta.lng"]}
                    zoom={pengaturan["peta.zoom"]}
                    judul={pengaturan["peta.judul"]}
                    jenis={pengaturan["peta.jenis"]}
                    googleKey={googleMapsKey}
                  />
                </div>
              )}
            </OutToInMotion>

            {/* KOLOM KANAN: Formulir Editorial Terbuka dengan Chip Subjek Cepat (Bukan Kotak Kaku) */}
            <OutToInMotion arah="kanan" delay={0.08} className="lg:col-span-7 py-2 sm:py-4 flex flex-col justify-center">
              <div className="space-y-2 mb-6">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0054a6]">
                  <Sparkles className="w-3.5 h-3.5" />
                  Meja Pesan Cepat Tim PST
                </span>
                <h3 className="pesta-display text-2xl sm:text-3xl font-extrabold text-[#131c29]">
                  Kirim Pertanyaan Langsung ke Petugas
                </h3>
                <p className="text-xs sm:text-sm text-[#526073]">
                  Klik topik cepat di bawah untuk mengisi subjek otomatis, atau tuliskan kebutuhan data Anda langsung.
                </p>
              </div>

              {/* Chip preset subjek cepat */}
              <div className="flex flex-wrap gap-2 mb-6">
                {PRESET_SUBJEK.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setValue("subjek", preset, { shouldValidate: true })}
                    className="px-3.5 py-1.5 rounded-full bg-white hover:bg-[#0054a6] text-slate-700 hover:text-white border border-slate-200/90 text-xs font-semibold transition-colors shadow-2xs"
                  >
                    + {preset}
                  </button>
                ))}
              </div>

              <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="pesta-kontak-nama"
                      className="block text-xs font-bold text-[#131c29] mb-1.5"
                    >
                      Nama Lengkap <span className="text-rose-600">*</span>
                    </label>
                    <input
                      id="pesta-kontak-nama"
                      {...register("nama")}
                      type="text"
                      autoComplete="name"
                      placeholder="Contoh: Siti Rahmawati"
                      aria-invalid={Boolean(errors.nama)}
                      aria-describedby={errors.nama ? "err-nama" : undefined}
                      className="w-full min-h-12 px-4 py-2.5 rounded-2xl border border-slate-300/80 bg-white text-sm text-[#131c29] placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#0054a6]"
                    />
                    {errors.nama && (
                      <p id="err-nama" role="alert" className="text-xs font-medium text-rose-600 mt-1">
                        {errors.nama.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="pesta-kontak-email"
                      className="block text-xs font-bold text-[#131c29] mb-1.5"
                    >
                      Alamat Email <span className="text-rose-600">*</span>
                    </label>
                    <input
                      id="pesta-kontak-email"
                      {...register("email")}
                      type="email"
                      autoComplete="email"
                      spellCheck={false}
                      placeholder="nama@instansi.go.id"
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? "err-email" : undefined}
                      className="w-full min-h-12 px-4 py-2.5 rounded-2xl border border-slate-300/80 bg-white text-sm text-[#131c29] placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#0054a6]"
                    />
                    {errors.email && (
                      <p id="err-email" role="alert" className="text-xs font-medium text-rose-600 mt-1">
                        {errors.email.message}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="pesta-kontak-subjek"
                    className="block text-xs font-bold text-[#131c29] mb-1.5"
                  >
                    Subjek Pesan <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="pesta-kontak-subjek"
                    {...register("subjek")}
                    type="text"
                    placeholder="Contoh: Pertanyaan metodologi data PDRB"
                    aria-invalid={Boolean(errors.subjek)}
                    aria-describedby={errors.subjek ? "err-subjek" : undefined}
                    className="w-full min-h-12 px-4 py-2.5 rounded-2xl border border-slate-300/80 bg-white text-sm text-[#131c29] placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#0054a6]"
                  />
                  {errors.subjek && (
                    <p id="err-subjek" role="alert" className="text-xs font-medium text-rose-600 mt-1">
                      {errors.subjek.message}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="pesta-kontak-pesan"
                    className="block text-xs font-bold text-[#131c29] mb-1.5"
                  >
                    Pesan Anda <span className="text-rose-600">*</span>
                  </label>
                  <textarea
                    id="pesta-kontak-pesan"
                    {...register("pesan")}
                    rows={4}
                    onKeyDown={tombolTextarea}
                    placeholder="Tuliskan pertanyaan atau kebutuhan informasi data Anda... (Ctrl+Enter untuk kirim cepat)"
                    aria-invalid={Boolean(errors.pesan)}
                    aria-describedby={errors.pesan ? "err-pesan" : undefined}
                    className="w-full px-4 py-3 rounded-2xl border border-slate-300/80 bg-white text-sm text-[#131c29] placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#0054a6]"
                  />
                  {errors.pesan && (
                    <p id="err-pesan" role="alert" className="text-xs font-medium text-rose-600 mt-1">
                      {errors.pesan.message}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                  <p className="text-xs text-slate-500">
                    Balasan resmi dikirim langsung ke email Anda pada jam kerja.
                  </p>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="pesta-roll-btn min-h-12 inline-flex items-center justify-center gap-2.5 py-3 px-8 rounded-full bg-[#0054a6] hover:bg-[#004080] text-white font-bold text-sm shadow-md shadow-[#0054a6]/20 transition-colors disabled:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0054a6] w-full sm:w-auto"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Mengirim Pesan...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <RollText text="Kirim Pesan Sekarang" accentClassName="text-white" />
                      </>
                    )}
                  </button>
                </div>
              </form>
            </OutToInMotion>
          </div>
        </ScrollSceneTransition>
      </section>
    </div>
  );
}
