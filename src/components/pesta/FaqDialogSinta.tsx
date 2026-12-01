"use client";

import { useState, type KeyboardEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, m } from "framer-motion";
import {
  ArrowRight,
  Bot,
  ChevronLeft,
  ChevronRight,
  Database,
  HelpCircle,
  MessageCircle,
  Minus,
  Plus,
  Search,
  ShieldAlert,
  Sparkles,
  Video,
} from "lucide-react";
import type { KontenLanding } from "@/components/HomeClient";
import {
  AmbientBlueprintDecor,
  ClipMaskHeading,
  OrganicContourBackdrop,
  OutToInMotion,
} from "@/components/pesta/KineticMotionPrimitives";
import { useKurangiGerak } from "@/lib/use-kurangi-gerak";

const TAUTAN_BEREGAM =
  "https://api.whatsapp.com/message/NOQBDW2IPPY4D1?autoload=1&app_absent=0";

const FILTER_TOPIK_FAQ = [
  { id: "semua", label: "Semua Topik", kataKunci: [] as string[] },
  { id: "biaya", label: "Biaya & 0 Rp", kataKunci: ["bayar", "gratis", "rupiah", "biaya"] },
  { id: "jadwal", label: "Jadwal & Jam", kataKunci: ["jam", "kerja", "jadwal", "konfirmasi", "lama"] },
  {
    id: "layanan",
    label: "Topik & Peserta",
    kataKunci: ["topik", "instansi", "mahasiswa", "skripsi", "konsultasi", "umum"],
  },
] as const;

interface ProfilPenanya {
  id: "warga" | "mahasiswa" | "opd" | "umum";
  peran: string;
  subPeran: string;
  gambar: string;
  alt: string;
  badgeClass: string;
  titikClass: string;
}

const DAFTAR_PENANYA: Record<ProfilPenanya["id"], ProfilPenanya> = {
  warga: {
    id: "warga",
    peran: "Warga Musi Rawas",
    subPeran: "Masyarakat Umum",
    gambar: "/images/faq-penanya/penanya-warga.webp",
    alt: "Ilustrasi 3D warga Musi Rawas sedang bertanya kepada Sinta",
    badgeClass: "bg-emerald-50 text-[#16794b] border-emerald-200/90",
    titikClass: "bg-[#16794b]",
  },
  mahasiswa: {
    id: "mahasiswa",
    peran: "Mahasiswa & Peneliti",
    subPeran: "Akademisi & Skripsi",
    gambar: "/images/faq-penanya/penanya-mahasiswa.webp",
    alt: "Ilustrasi 3D mahasiswa peneliti sedang bertanya kepada Sinta",
    badgeClass: "bg-sky-50 text-[#0054a6] border-sky-200/90",
    titikClass: "bg-[#0054a6]",
  },
  opd: {
    id: "opd",
    peran: "Staf OPD / Instansi",
    subPeran: "Perangkat Daerah",
    gambar: "/images/faq-penanya/penanya-opd.webp",
    alt: "Ilustrasi 3D staf instansi pemerintah daerah sedang bertanya kepada Sinta",
    badgeClass: "bg-amber-50 text-[#b85d08] border-amber-200/90",
    titikClass: "bg-[#e07a16]",
  },
  umum: {
    id: "umum",
    peran: "Pelaku Usaha & Publik",
    subPeran: "UMKM & Media",
    gambar: "/images/faq-penanya/penanya-umum.webp",
    alt: "Ilustrasi 3D pelaku usaha pengguna data sedang bertanya kepada Sinta",
    badgeClass: "bg-orange-50 text-[#b85d08] border-orange-200/90",
    titikClass: "bg-[#e07a16]",
  },
};

const URUTAN_PENANYA: ProfilPenanya["id"][] = ["warga", "opd", "mahasiswa", "umum"];

interface PoseSintaFaq {
  id: string;
  labelPose: string;
  gambar: string;
  aksenHex: string;
}

const POSE_SINTA_FAQ: Record<string, PoseSintaFaq> = {
  sapa: {
    id: "sapa",
    labelPose: "Menyambut Semua Kalangan",
    gambar: "/images/sinta-3d/sinta-01-sapa.webp",
    aksenHex: "#16794b",
  },
  terbuka: {
    id: "terbuka",
    labelPose: "Ramah & Nol Rupiah",
    gambar: "/images/sinta-3d/sinta-02-terbuka.webp",
    aksenHex: "#16794b",
  },
  tablet: {
    id: "tablet",
    labelPose: "Memaparkan Topik Data",
    gambar: "/images/sinta-3d/sinta-03-tablet.webp",
    aksenHex: "#0054a6",
  },
  tunjuk: {
    id: "tunjuk",
    labelPose: "Menjelaskan Jam & Jadwal",
    gambar: "/images/sinta-3d/sinta-04-tunjuk.webp",
    aksenHex: "#0054a6",
  },
  papar: {
    id: "papar",
    labelPose: "Memandu Layanan Resmi",
    gambar: "/images/sinta-3d/sinta-05-papar.webp",
    aksenHex: "#e07a16",
  },
  tanya: {
    id: "tanya",
    labelPose: "Siap Bantu Data Khusus",
    gambar: "/images/sinta-3d/sinta-06-tanya.webp",
    aksenHex: "#0054a6",
  },
  headset: {
    id: "headset",
    labelPose: "Siaga Verifikasi PST",
    gambar: "/images/sinta-3d/sinta-07-headset.webp",
    aksenHex: "#e07a16",
  },
};

const URUTAN_POSE_SINTA = [
  POSE_SINTA_FAQ.terbuka,
  POSE_SINTA_FAQ.tunjuk,
  POSE_SINTA_FAQ.tablet,
  POSE_SINTA_FAQ.sapa,
  POSE_SINTA_FAQ.headset,
  POSE_SINTA_FAQ.tanya,
  POSE_SINTA_FAQ.papar,
];

type JenisAksiFaq = "vidcon" | "beregam" | "sinta" | "permintaan-data" | "pengaduan";

interface AdeganFaq {
  penanya: ProfilPenanya;
  sinta: PoseSintaFaq;
  highlight: string;
  highlightClass: string;
  aksi: JenisAksiFaq[];
}

/**
 * Memetakan setiap pertanyaan FAQ (baik bawaan maupun tambahan baru dari Admin)
 * ke pasangan karakter penanya 3D, pose Sinta 3D, sorotan jawaban, dan aksi cepat.
 */
function petakanAdeganFaq(
  item: KontenLanding["faq"][number],
  index: number
): AdeganFaq {
  const teks = `${item.pertanyaan} ${item.jawaban}`.toLowerCase();

  if (teks.includes("berbayar") || teks.includes("gratis") || teks.includes("nol rupiah") || teks.includes("biaya")) {
    return {
      penanya: DAFTAR_PENANYA.warga,
      sinta: POSE_SINTA_FAQ.terbuka,
      highlight: "100% Nol Rupiah",
      highlightClass: "bg-[#16794b]/10 text-[#16794b] border-[#16794b]/25",
      aksi: ["vidcon"],
    };
  }

  if (teks.includes("luar jam") || teks.includes("jam kerja") || teks.includes("08.00")) {
    return {
      penanya: DAFTAR_PENANYA.opd,
      sinta: POSE_SINTA_FAQ.tunjuk,
      highlight: "Daftar 24/7 · Sesi 08.00–15.00 WIB",
      highlightClass: "bg-[#0054a6]/10 text-[#0054a6] border-[#0054a6]/25",
      aksi: ["vidcon", "beregam"],
    };
  }

  if (teks.includes("topik") || teks.includes("skripsi") || teks.includes("metodologi") || teks.includes("dikonsultasikan")) {
    return {
      penanya: DAFTAR_PENANYA.mahasiswa,
      sinta: POSE_SINTA_FAQ.tablet,
      highlight: "Indikator · Metodologi · Skripsi",
      highlightClass: "bg-[#0054a6]/10 text-[#0054a6] border-[#0054a6]/25",
      aksi: ["vidcon", "sinta"],
    };
  }

  if (teks.includes("khusus untuk instansi") || teks.includes("terbuka luas untuk umum") || teks.includes("pelaku usaha")) {
    return {
      penanya: DAFTAR_PENANYA.umum,
      sinta: POSE_SINTA_FAQ.sapa,
      highlight: "Terbuka Untuk Semua Kalangan",
      highlightClass: "bg-[#16794b]/10 text-[#16794b] border-[#16794b]/25",
      aksi: ["vidcon"],
    };
  }

  if (teks.includes("berapa lama") || teks.includes("konfirmasi") || teks.includes("1×24") || teks.includes("1x24")) {
    return {
      penanya: DAFTAR_PENANYA.opd,
      sinta: POSE_SINTA_FAQ.headset,
      highlight: "Konfirmasi Maks. 1×24 Jam Kerja",
      highlightClass: "bg-[#e07a16]/12 text-[#b85d08] border-[#e07a16]/30",
      aksi: ["vidcon"],
    };
  }

  if (teks.includes("pengaduan") || teks.includes("aduan") || teks.includes("lapor")) {
    return {
      penanya: DAFTAR_PENANYA.warga,
      sinta: POSE_SINTA_FAQ.papar,
      highlight: "Kanal Resmi & Terlindungi",
      highlightClass: "bg-[#e07a16]/12 text-[#b85d08] border-[#e07a16]/30",
      aksi: ["pengaduan"],
    };
  }

  if (teks.includes("permintaan data") || teks.includes("tabel") || teks.includes("publikasi")) {
    return {
      penanya: DAFTAR_PENANYA.mahasiswa,
      sinta: POSE_SINTA_FAQ.tanya,
      highlight: "Permintaan Data Resmi",
      highlightClass: "bg-[#0054a6]/10 text-[#0054a6] border-[#0054a6]/25",
      aksi: ["permintaan-data"],
    };
  }

  // Fallback dinamis untuk FAQ tambahan dari Admin
  return {
    penanya: DAFTAR_PENANYA[URUTAN_PENANYA[index % URUTAN_PENANYA.length]],
    sinta: URUTAN_POSE_SINTA[index % URUTAN_POSE_SINTA.length],
    highlight: "Informasi Resmi PST Musi Rawas",
    highlightClass: "bg-[#0054a6]/10 text-[#0054a6] border-[#0054a6]/25",
    aksi: teks.includes("vidcon") ? ["vidcon"] : ["beregam", "vidcon"],
  };
}

export interface FaqDialogSintaProps {
  faq: KontenLanding["faq"];
  onOpenVidcon: () => void;
  onOpenPengaduan: () => void;
  onOpenPermintaanData: () => void;
  tampilSinta: boolean;
}

/**
 * Seksi FAQ Interaktif: Panggung Percakapan "Warga Bertanya × Sinta 3D Menjelaskan".
 * - Desktop (lg+): Daftar pertanyaan interaktif di kiri + Panggung Studio Tatap Muka Sticky di kanan.
 * - Ponsel (< lg): Akordeon dialog inline agar adegan & jawaban Sinta langsung terbuka tepat di tempat.
 */
export default function FaqDialogSinta({
  faq,
  onOpenVidcon,
  onOpenPengaduan,
  onOpenPermintaanData,
  tampilSinta,
}: FaqDialogSintaProps) {
  const kurangiGerak = useKurangiGerak();
  const [indeksTerpilih, setIndeksTerpilih] = useState(0);
  const [akordeonMobile, setAkordeonMobile] = useState<number | null>(0);
  const [kataKunciFaq, setKataKunciFaq] = useState("");
  const [filterTopik, setFilterTopik] = useState<string>("semua");

  const filterAktif =
    FILTER_TOPIK_FAQ.find((f) => f.id === filterTopik) ?? FILTER_TOPIK_FAQ[0];

  const faqTersaring = faq.filter((item, idx) => {
    const adegan = petakanAdeganFaq(item, idx);
    const gabungan =
      `${item.pertanyaan} ${item.jawaban} ${adegan.penanya.peran} ${adegan.penanya.subPeran} ${adegan.highlight}`.toLowerCase();
    const cocokChip =
      filterAktif.kataKunci.length === 0 ||
      filterAktif.kataKunci.some((k) => gabungan.includes(k));
    const q = kataKunciFaq.trim().toLowerCase();
    const cocokCari = !q || gabungan.includes(q);
    return cocokChip && cocokCari;
  });

  const indeksAman =
    faqTersaring.length > 0
      ? Math.min(indeksTerpilih, faqTersaring.length - 1)
      : 0;
  const itemAktif = faqTersaring[indeksAman];
  const adeganAktif = itemAktif ? petakanAdeganFaq(itemAktif, indeksAman) : null;

  const pilihPertanyaan = (idx: number) => {
    setIndeksTerpilih(idx);
    setAkordeonMobile(idx);
  };

  const geserPertanyaan = (arah: -1 | 1) => {
    if (faqTersaring.length <= 1) return;
    const target =
      (indeksAman + arah + faqTersaring.length) % faqTersaring.length;
    setIndeksTerpilih(target);
    setAkordeonMobile(target);
  };

  const navigasiKeyboardTab = (
    e: KeyboardEvent<HTMLButtonElement>,
    idx: number
  ) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      pilihPertanyaan((idx + 1) % faqTersaring.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      pilihPertanyaan((idx - 1 + faqTersaring.length) % faqTersaring.length);
    }
  };

  const renderTombolAksi = (daftarAksi: JenisAksiFaq[]) => {
    const tombol = daftarAksi.filter((a) => a !== "sinta" || tampilSinta);
    if (tombol.length === 0) return null;

    return (
      <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-200/75">
        {tombol.map((jenis) => {
          if (jenis === "vidcon") {
            return (
              <button
                key="vidcon"
                type="button"
                onClick={onOpenVidcon}
                className="inline-flex min-h-11 sm:min-h-9 items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#0054a6] hover:bg-[#004080] text-white text-xs font-bold shadow-xs transition-colors"
              >
                <Video className="w-3.5 h-3.5" />
                <span>Jadwalkan ViDCon (0 Rp)</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            );
          }
          if (jenis === "beregam") {
            return (
              <a
                key="beregam"
                href={TAUTAN_BEREGAM}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 sm:min-h-9 items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#16794b]/10 hover:bg-[#16794b] text-[#16794b] hover:text-white border border-[#16794b]/25 text-xs font-bold transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>Tanya Beregam WA 24/7</span>
              </a>
            );
          }
          if (jenis === "sinta") {
            return (
              <Link
                key="sinta"
                href="/sinta"
                className="inline-flex min-h-11 sm:min-h-9 items-center gap-1.5 px-3.5 py-2 rounded-full bg-white hover:bg-[#0054a6]/8 text-[#0054a6] border border-[#0054a6]/30 text-xs font-bold transition-colors"
              >
                <Bot className="w-3.5 h-3.5" />
                <span>Tanya Sinta AI</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            );
          }
          if (jenis === "permintaan-data") {
            return (
              <button
                key="permintaan-data"
                type="button"
                onClick={onOpenPermintaanData}
                className="inline-flex min-h-11 sm:min-h-9 items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#0054a6] hover:bg-[#004080] text-white text-xs font-bold shadow-xs transition-colors"
              >
                <Database className="w-3.5 h-3.5" />
                <span>Ajukan Permintaan Data</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            );
          }
          return (
            <button
              key="pengaduan"
              type="button"
              onClick={onOpenPengaduan}
              className="inline-flex min-h-11 sm:min-h-9 items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#e07a16] hover:bg-[#c5680f] text-white text-xs font-bold shadow-xs transition-colors"
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Buka Form Pengaduan</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          );
        })}
      </div>
    );
  };

  return (
    <section
      id="faq"
      data-pesta-chapter="faq"
      data-pesta-tema="terang"
      className="relative w-full py-14 sm:py-24 scroll-mt-20 overflow-x-clip"
    >
      <AmbientBlueprintDecor
        tema="terang"
        labelKiri="PUSAT INFORMASI & DIALOG SINTA"
        labelKanan={`${faq.length} PERTANYAAN UTAMA`}
      />

      <div className="relative z-10 max-w-[83.75rem] mx-auto px-5 sm:px-8 space-y-8 sm:space-y-10">
        {/* TAJUK EDITORIAL + BILAH PENCARIAN & FILTER TOPIK */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-end">
          <OutToInMotion arah="kiri" className="lg:col-span-6 space-y-3">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-slate-200/90 text-xs font-bold text-[#0054a6] shadow-2xs">
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Pusat Informasi · Tanya Jawab Bersama Sinta</span>
            </span>
            <h2 className="leading-[1.06]">
              <ClipMaskHeading>
                <span className="pesta-display block text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold text-[#131c29]">
                  Pertanyaan yang{" "}
                  <span className="pesta-serif italic font-normal text-[#0054a6]">
                    Sering Diajukan
                  </span>
                </span>
              </ClipMaskHeading>
            </h2>
            <p className="text-sm sm:text-base text-[#526073] leading-relaxed max-w-xl">
              Pilih pertanyaan di bawah untuk melihat bagaimana karakter{" "}
              <strong className="font-semibold text-[#131c29]">Sinta</strong>{" "}
              menjelaskan layanan ViDCon, komitmen Nol Rupiah, hingga kebutuhan
              data statistik BPS Kabupaten Musi Rawas.
            </p>
          </OutToInMotion>

          {/* Pencarian & Filter Topik */}
          <OutToInMotion arah="kanan" className="lg:col-span-6 space-y-3">
            <div className="relative">
              <label htmlFor="pesta-cari-faq" className="sr-only">
                Cari pertanyaan FAQ
              </label>
              <Search
                aria-hidden="true"
                className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
              />
              <input
                id="pesta-cari-faq"
                type="search"
                value={kataKunciFaq}
                onChange={(e) => {
                  setKataKunciFaq(e.target.value);
                  setIndeksTerpilih(0);
                  setAkordeonMobile(0);
                }}
                placeholder="Cari topik, mis. gratis, jadwal, skripsi..."
                className="w-full min-h-12 pl-11 pr-4 py-2.5 rounded-2xl bg-white border border-slate-200/90 shadow-xs text-sm text-[#131c29] placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0054a6]"
              />
            </div>

            <div
              role="group"
              aria-label="Filter kategori FAQ"
              className="flex flex-wrap gap-2"
            >
              {FILTER_TOPIK_FAQ.map((chip) => {
                const aktif = chip.id === filterTopik;
                return (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => {
                      setFilterTopik(chip.id);
                      setIndeksTerpilih(0);
                      setAkordeonMobile(0);
                    }}
                    className={`min-h-11 sm:min-h-9 px-4 sm:px-3.5 py-2 sm:py-1.5 rounded-full text-xs font-bold transition-all ${
                      aktif
                        ? "bg-[#131c29] text-white shadow-xs"
                        : "bg-white text-slate-600 border border-slate-200 hover:border-[#0054a6]/50 hover:text-[#0054a6]"
                    }`}
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>
          </OutToInMotion>
        </div>

        {/* KEADAAN KOSONG BILA FILTER / PENCARIAN TIDAK COCOK */}
        {faqTersaring.length === 0 ? (
          <div className="rounded-3xl bg-white border border-slate-200/90 py-14 px-6 text-center space-y-3 shadow-xs">
            <p className="pesta-display text-base font-bold text-[#131c29]">
              Belum ada pertanyaan yang cocok dengan kata kunci tersebut.
            </p>
            <p className="text-xs sm:text-sm text-[#526073]">
              Coba kata kunci lain atau tanyakan langsung kepada Beregam WA dan
              petugas PST di bawah.
            </p>
            <div className="pt-1 flex flex-wrap justify-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setKataKunciFaq("");
                  setFilterTopik("semua");
                  setIndeksTerpilih(0);
                  setAkordeonMobile(0);
                }}
                className="min-h-11 px-5 py-2 rounded-full bg-[#131c29] text-white text-xs font-bold hover:bg-[#0054a6] transition-colors"
              >
                Tampilkan semua pertanyaan
              </button>
              <a
                href={TAUTAN_BEREGAM}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-1.5 px-5 py-2 rounded-full bg-[#16794b]/10 text-[#16794b] text-xs font-bold hover:bg-[#16794b] hover:text-white transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>Tanya Beregam WA</span>
              </a>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            {/* ===============================================================
                KOLOM KIRI (lg:col-span-5):
                - Desktop: Daftar Pertanyaan Pemilih Panggung Kanan
                - Ponsel (< lg): Akordeon Dialog Inline (tanpa scroll bolak-balik)
               =============================================================== */}
            <div className="lg:col-span-5 space-y-4">
              <div
                role="tablist"
                aria-label="Daftar pertanyaan yang sering diajukan"
                className="space-y-2.5"
              >
                {faqTersaring.map((item, idx) => {
                  const adegan = petakanAdeganFaq(item, idx);
                  const aktifDesktop = idx === indeksAman;
                  const terbukaMobile = akordeonMobile === idx;
                  const idPanelMobile = `pesta-faq-mobile-panel-${item.id}`;

                  return (
                    <div
                      key={item.id}
                      className={`relative rounded-2xl border transition-all duration-200 overflow-hidden ${
                        aktifDesktop
                          ? "bg-white border-[#0054a6]/45 shadow-[0_14px_34px_-18px_rgba(0,84,166,0.3)]"
                          : "bg-white/75 border-slate-200/90 hover:bg-white hover:border-slate-300"
                      }`}
                    >
                      {/* Bilah aksen vertikal biru BPS saat aktif */}
                      <span
                        aria-hidden="true"
                        className={`absolute left-0 top-3 bottom-3 w-1 rounded-r-full transition-all duration-200 ${
                          aktifDesktop
                            ? "bg-[#0054a6] opacity-100"
                            : "bg-transparent opacity-0"
                        }`}
                      />

                      {/* TOMBOL DESKTOP (lg+): Memilih pertanyaan untuk panggung kanan */}
                      <button
                        type="button"
                        role="tab"
                        aria-selected={aktifDesktop}
                        aria-controls="pesta-faq-panggung-sinta"
                        onClick={() => pilihPertanyaan(idx)}
                        onKeyDown={(e) => navigasiKeyboardTab(e, idx)}
                        className="hidden lg:flex w-full items-start gap-3.5 px-4 py-4 text-left focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#0054a6]"
                      >
                        {/* Potret mini karakter penanya */}
                        <div className="relative w-12 h-12 rounded-2xl bg-[#f2f5f9] border border-slate-200/80 overflow-hidden shrink-0">
                          <Image
                            src={adegan.penanya.gambar}
                            alt={adegan.penanya.peran}
                            fill
                            sizes="48px"
                            className="object-cover object-top scale-110"
                          />
                        </div>

                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#526073]">
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${adegan.penanya.titikClass}`}
                              />
                              <span>{adegan.penanya.peran}</span>
                            </span>
                            <span
                              className={`pesta-mono text-[11px] font-bold ${
                                aktifDesktop ? "text-[#0054a6]" : "text-slate-400"
                              }`}
                            >
                              0{idx + 1}
                            </span>
                          </div>

                          <p
                            className={`pesta-display text-[15px] font-bold leading-snug ${
                              aktifDesktop ? "text-[#131c29]" : "text-[#2c3a4d]"
                            }`}
                          >
                            {item.pertanyaan}
                          </p>

                          {aktifDesktop && (
                            <span className="inline-flex items-center gap-1.5 pt-0.5 text-[11px] font-bold text-[#0054a6]">
                              <Sparkles className="w-3 h-3" />
                              <span>Sedang dijelaskan Sinta</span>
                            </span>
                          )}
                        </div>
                      </button>

                      {/* TOMBOL PONSEL & TABLET (< lg): Akordeon Dialog Inline */}
                      <button
                        type="button"
                        aria-expanded={terbukaMobile}
                        aria-controls={idPanelMobile}
                        onClick={() => {
                          setIndeksTerpilih(idx);
                          setAkordeonMobile(terbukaMobile ? null : idx);
                        }}
                        className="flex lg:hidden w-full min-h-14 items-center gap-3 px-4 py-3.5 text-left focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#0054a6]"
                      >
                        <div className="relative w-11 h-11 rounded-2xl bg-[#f2f5f9] border border-slate-200/80 overflow-hidden shrink-0">
                          <Image
                            src={adegan.penanya.gambar}
                            alt={adegan.penanya.peran}
                            fill
                            sizes="44px"
                            className="object-cover object-top scale-110"
                          />
                        </div>

                        <div className="min-w-0 flex-1 space-y-0.5">
                          <div className="flex items-center gap-2">
                            <span className="pesta-mono text-[10px] font-bold text-[#0054a6]">
                              0{idx + 1}
                            </span>
                            <span className="text-[11px] font-semibold text-[#526073] truncate">
                              {adegan.penanya.peran} bertanya
                            </span>
                          </div>
                          <p className="pesta-display text-sm sm:text-base font-bold text-[#131c29] leading-snug">
                            {item.pertanyaan}
                          </p>
                        </div>

                        <span
                          aria-hidden="true"
                          className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                            terbukaMobile
                              ? "bg-[#0054a6] text-white"
                              : "bg-[#f6f6f2] border border-slate-200 text-slate-600"
                          }`}
                        >
                          {terbukaMobile ? (
                            <Minus className="w-4 h-4" />
                          ) : (
                            <Plus className="w-4 h-4" />
                          )}
                        </span>
                      </button>

                      {/* PANEL DIALOG INLINE KHUSUS PONSEL & TABLET (< lg) */}
                      <div
                        id={idPanelMobile}
                        className={`lg:hidden grid transition-all duration-300 ease-out ${
                          terbukaMobile
                            ? "grid-rows-[1fr] opacity-100"
                            : "grid-rows-[0fr] opacity-0"
                        }`}
                        aria-hidden={!terbukaMobile}
                      >
                        <div className="overflow-hidden">
                          <div className="px-4 pb-4 pt-1 space-y-3 border-t border-slate-100 bg-[#fafaf8]">
                            {/* Adegan Mini Berdampingan: Penanya 3D ↔ Sinta 3D */}
                            <div className="relative rounded-2xl bg-gradient-to-b from-[#f0f6fc] via-[#f6f8fb] to-white border border-slate-200/80 px-3 pt-3 pb-2 overflow-hidden">
                              <div className="grid grid-cols-2 items-end gap-2">
                                <div className="flex flex-col items-center">
                                  <div className="relative w-[124px] h-[138px]">
                                    <Image
                                      src={adegan.penanya.gambar}
                                      alt={adegan.penanya.alt}
                                      fill
                                      sizes="124px"
                                      className="object-contain object-bottom drop-shadow-[0_10px_16px_rgba(15,23,42,0.16)]"
                                    />
                                  </div>
                                  <span className="mt-1 px-2.5 py-0.5 rounded-full bg-white/95 border border-slate-200 text-[10px] font-bold text-[#131c29] text-center truncate max-w-full">
                                    {adegan.penanya.peran}
                                  </span>
                                </div>

                                <div className="flex flex-col items-center">
                                  <div className="relative w-[130px] h-[144px]">
                                    <Image
                                      src={adegan.sinta.gambar}
                                      alt={`Karakter 3D Sinta, ${adegan.sinta.labelPose}`}
                                      fill
                                      sizes="130px"
                                      className="object-contain object-bottom drop-shadow-[0_12px_18px_rgba(0,84,166,0.22)]"
                                    />
                                  </div>
                                  <span className="mt-1 px-2.5 py-0.5 rounded-full bg-[#0054a6] text-white text-[10px] font-bold text-center">
                                    Sinta · Menjelaskan
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* Gelembung Penjelasan Sinta di Ponsel */}
                            <div className="rounded-2xl bg-white border border-[#0054a6]/20 p-4 space-y-2.5 shadow-2xs">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-[#0054a6]">
                                  <Sparkles className="w-3.5 h-3.5" />
                                  <span>Penjelasan Sinta</span>
                                </span>
                                <span
                                  className={`px-2.5 py-0.5 rounded-full border text-[10px] font-bold ${adegan.highlightClass}`}
                                >
                                  {adegan.highlight}
                                </span>
                              </div>
                              <p className="text-sm text-[#3c4a5c] leading-relaxed">
                                {item.jawaban}
                              </p>
                              {renderTombolAksi(adegan.aksi)}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Pintasan Bantuan Langsung di Bawah Daftar */}
              <div className="pt-2 flex flex-wrap items-center gap-2.5">
                <a
                  href={TAUTAN_BEREGAM}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 sm:min-h-9 items-center gap-2 px-4 py-2 rounded-full bg-[#16794b]/10 hover:bg-[#16794b] text-[#16794b] hover:text-white text-xs font-bold transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Tanya Beregam WA</span>
                </a>
                <button
                  type="button"
                  onClick={onOpenVidcon}
                  className="inline-flex min-h-11 sm:min-h-9 items-center gap-2 px-4 py-2 rounded-full bg-[#0054a6]/10 hover:bg-[#0054a6] text-[#0054a6] hover:text-white text-xs font-bold transition-colors"
                >
                  <Video className="w-3.5 h-3.5" />
                  <span>Jadwalkan ViDCon</span>
                </button>
                {tampilSinta && (
                  <Link
                    href="/sinta"
                    className="inline-flex min-h-11 sm:min-h-9 items-center gap-2 px-4 py-2 rounded-full bg-white hover:bg-[#131c29] text-[#131c29] hover:text-white border border-slate-200 text-xs font-bold transition-colors"
                  >
                    <Bot className="w-3.5 h-3.5 text-[#0054a6]" />
                    <span>Buka Sinta AI</span>
                  </Link>
                )}
              </div>
            </div>

            {/* ===============================================================
                KOLOM KANAN (hidden lg:block lg:col-span-7, sticky):
                PANGGUNG STUDIO PERCAKAPAN "PENANYA 3D ↔ SINTA 3D MENJELASKAN"
               =============================================================== */}
            {itemAktif && adeganAktif && (
              <div
                id="pesta-faq-panggung-sinta"
                role="tabpanel"
                aria-live="polite"
                className="hidden lg:block lg:col-span-7 lg:sticky lg:top-24 [@media(max-height:820px)]:lg:top-[82px]"
              >
                <div className="relative rounded-[2rem] bg-white border border-slate-200/90 shadow-[0_28px_70px_-30px_rgba(19,28,41,0.18)] overflow-hidden [@media(max-height:820px)]:max-h-[calc(100vh-96px)] [@media(max-height:820px)]:overflow-y-auto">
                  {/* Bilah Tajuk Mini Panggung */}
                  <div className="px-6 py-4 [@media(max-height:820px)]:px-5 [@media(max-height:820px)]:py-2.5 border-b border-slate-100 bg-[#fafaf7] flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="pesta-mono text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#131c29] text-white shrink-0">
                        FAQ 0{indeksAman + 1} / 0{faqTersaring.length}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-bold truncate ${adeganAktif.penanya.badgeClass}`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${adeganAktif.penanya.titikClass}`}
                        />
                        {adeganAktif.penanya.peran}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {!kurangiGerak && (
                        <span
                          aria-hidden="true"
                          className="inline-flex items-end gap-[2px] h-3.5"
                        >
                          <span className="pesta-eq-bar w-[2.5px] h-2 rounded-full bg-[#0054a6]" />
                          <span className="pesta-eq-bar w-[2.5px] h-3.5 rounded-full bg-[#16794b] [animation-delay:140ms]" />
                          <span className="pesta-eq-bar w-[2.5px] h-2.5 rounded-full bg-[#e07a16] [animation-delay:280ms]" />
                        </span>
                      )}
                      <span className="text-[11px] font-bold text-[#0054a6]">
                        Sinta · {adeganAktif.sinta.labelPose}
                      </span>
                    </div>
                  </div>

                  {/* AREA 2 GELEMBUNG PERCAKAPAN (PENANYA → SINTA) */}
                  <div className="px-6 pt-6 pb-5 [@media(max-height:820px)]:px-5 [@media(max-height:820px)]:py-3.5 bg-white">
                    <AnimatePresence mode="wait">
                      <m.div
                        key={itemAktif.id}
                        initial={kurangiGerak ? false : { opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={kurangiGerak ? undefined : { opacity: 0, y: -8 }}
                        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                        className="space-y-4 [@media(max-height:820px)]:space-y-2.5"
                      >
                        {/* Gelembung 1 (Kiri): Pertanyaan Penanya */}
                        <div className="flex justify-start">
                          <div className="relative max-w-[86%] rounded-3xl rounded-bl-md bg-[#f6f6f2] border border-slate-200/90 px-5 py-4 [@media(max-height:820px)]:px-4 [@media(max-height:820px)]:py-2.5 shadow-2xs">
                            <p className="text-[11px] font-bold uppercase tracking-wider text-[#526073] mb-1">
                              {adeganAktif.penanya.peran} bertanya:
                            </p>
                            <h3 className="pesta-display text-lg [@media(max-height:820px)]:text-base font-extrabold text-[#131c29] leading-snug">
                              &ldquo;{itemAktif.pertanyaan}&rdquo;
                            </h3>
                          </div>
                        </div>

                        {/* Gelembung 2 (Kanan): Penjelasan Sinta */}
                        <div className="flex justify-end">
                          <div className="relative max-w-[92%] rounded-3xl rounded-br-md bg-gradient-to-br from-[#f2f7fd] via-white to-[#f6fbf8] border border-[#0054a6]/22 px-5 py-4 [@media(max-height:820px)]:px-4 [@media(max-height:820px)]:py-3 shadow-[0_12px_30px_-18px_rgba(0,84,166,0.28)] space-y-3 [@media(max-height:820px)]:space-y-2">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#0054a6]">
                                <Sparkles className="w-3.5 h-3.5" />
                                <span>Sinta · PST Digital menjelaskan</span>
                              </span>
                              <span
                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full border text-[11px] font-bold ${adeganAktif.highlightClass}`}
                              >
                                {adeganAktif.highlight}
                              </span>
                            </div>

                            <p className="text-sm xl:text-[15px] [@media(max-height:820px)]:text-[13px] text-[#283548] leading-relaxed">
                              {itemAktif.jawaban}
                            </p>

                            {renderTombolAksi(adeganAktif.aksi)}
                          </div>
                        </div>
                      </m.div>
                    </AnimatePresence>
                  </div>

                  {/* PANGGUNG VISUAL TATAP MUKA: PENANYA 3D (KIRI) ↔ SINTA 3D (KANAN) */}
                  <div className="relative bg-gradient-to-b from-[#f7f9fc] via-[#eef4fb] to-[#e7eff8] border-t border-slate-200/75 px-6 pt-4 pb-5 [@media(max-height:820px)]:px-5 [@media(max-height:820px)]:pt-2.5 [@media(max-height:820px)]:pb-3 overflow-hidden">
                    <OrganicContourBackdrop
                      tema="terang"
                      className="absolute inset-0 opacity-65"
                    />

                    {/* Pendaran sorot lantai halus di belakang kedua karakter */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -bottom-10 left-10 w-56 h-32 rounded-full blur-2xl opacity-55"
                      style={{
                        background:
                          "radial-gradient(circle, rgba(224,122,22,0.2) 0%, transparent 72%)",
                      }}
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -bottom-10 right-10 w-64 h-36 rounded-full blur-2xl opacity-65 transition-colors duration-500"
                      style={{
                        background: `radial-gradient(circle, ${adeganAktif.sinta.aksenHex}38 0%, transparent 72%)`,
                      }}
                    />

                    <div className="relative z-10 grid grid-cols-12 items-end gap-3">
                      {/* KARAKTER PENANYA 3D (SISI KIRI) */}
                      <div className="col-span-5 flex flex-col items-center">
                        <AnimatePresence mode="wait">
                          <m.div
                            key={adeganAktif.penanya.id}
                            initial={
                              kurangiGerak
                                ? false
                                : { opacity: 0, x: -18, scale: 0.95 }
                            }
                            animate={{ opacity: 1, x: 0, scale: 1 }}
                            exit={
                              kurangiGerak
                                ? undefined
                                : { opacity: 0, x: -10, scale: 0.96 }
                            }
                            transition={{
                              duration: 0.3,
                              ease: [0.22, 1, 0.36, 1],
                            }}
                            className="relative w-[11.875rem] xl:w-[13.375rem] h-[13.25rem] xl:h-[14.875rem] [@media(max-height:820px)]:w-[9rem] [@media(max-height:820px)]:h-[10rem]"
                          >
                            <m.div
                              animate={
                                kurangiGerak ? undefined : { y: [0, -4, 0] }
                              }
                              transition={{
                                duration: 3.8,
                                repeat: Infinity,
                                ease: "easeInOut",
                              }}
                              className="relative w-full h-full"
                            >
                              <Image
                                src={adeganAktif.penanya.gambar}
                                alt={adeganAktif.penanya.alt}
                                fill
                                sizes="220px"
                                className="object-contain object-bottom drop-shadow-[0_18px_24px_rgba(15,23,42,0.2)]"
                              />
                            </m.div>
                          </m.div>
                        </AnimatePresence>

                        <div className="mt-1 px-3 py-1 rounded-full bg-white/95 border border-slate-200/90 shadow-2xs text-center">
                          <p className="text-[11px] font-extrabold text-[#131c29] leading-tight">
                            {adeganAktif.penanya.peran}
                          </p>
                          <p className="text-[10px] text-[#526073] leading-tight">
                            {adeganAktif.penanya.subPeran}
                          </p>
                        </div>
                      </div>

                      {/* PUSAT NAVIGASI DIALOG ANTAR-PERTANYAAN */}
                      <div className="col-span-2 flex flex-col items-center justify-end pb-5 gap-3">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => geserPertanyaan(-1)}
                            disabled={faqTersaring.length <= 1}
                            aria-label="Pertanyaan sebelumnya"
                            title="Pertanyaan sebelumnya"
                            className="w-9 h-9 rounded-full bg-white hover:bg-[#131c29] text-[#131c29] hover:text-white border border-slate-200 shadow-xs inline-flex items-center justify-center transition-colors disabled:opacity-40"
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => geserPertanyaan(1)}
                            disabled={faqTersaring.length <= 1}
                            aria-label="Pertanyaan berikutnya"
                            title="Pertanyaan berikutnya"
                            className="w-9 h-9 rounded-full bg-[#0054a6] hover:bg-[#004080] text-white shadow-xs inline-flex items-center justify-center transition-colors disabled:opacity-40"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </div>

                        <div
                          aria-hidden="true"
                          className="flex items-center gap-1"
                        >
                          {faqTersaring.map((it, dotIdx) => (
                            <span
                              key={it.id}
                              className={`h-1.5 rounded-full transition-all duration-300 ${
                                dotIdx === indeksAman
                                  ? "w-4 bg-[#0054a6]"
                                  : "w-1.5 bg-slate-300"
                              }`}
                            />
                          ))}
                        </div>
                      </div>

                      {/* KARAKTER SINTA 3D BERGANTI POSE (SISI KANAN) */}
                      <div className="col-span-5 flex flex-col items-center">
                        <AnimatePresence mode="wait">
                          <m.div
                            key={`${itemAktif.id}-${adeganAktif.sinta.id}`}
                            initial={
                              kurangiGerak
                                ? false
                                : { opacity: 0, x: 18, scale: 0.94 }
                            }
                            animate={{ opacity: 1, x: 0, scale: 1 }}
                            exit={
                              kurangiGerak
                                ? undefined
                                : { opacity: 0, x: 10, scale: 0.95 }
                            }
                            transition={{
                              duration: 0.32,
                              ease: [0.22, 1, 0.36, 1],
                            }}
                            className="relative w-[12.625rem] xl:w-[14.25rem] h-[13.75rem] xl:h-[15.5rem] [@media(max-height:820px)]:w-[9.625rem] [@media(max-height:820px)]:h-[10.5rem]"
                          >
                            <m.div
                              animate={
                                kurangiGerak ? undefined : { y: [0, -5, 0] }
                              }
                              transition={{
                                duration: 3.4,
                                repeat: Infinity,
                                ease: "easeInOut",
                                delay: 0.35,
                              }}
                              className="relative w-full h-full"
                            >
                              <Image
                                src={adeganAktif.sinta.gambar}
                                alt={`Karakter 3D Sinta BPS Kabupaten Musi Rawas, ${adeganAktif.sinta.labelPose}`}
                                fill
                                sizes="230px"
                                className="object-contain object-bottom drop-shadow-[0_20px_28px_rgba(0,84,166,0.24)]"
                              />
                            </m.div>
                          </m.div>
                        </AnimatePresence>

                        <div className="mt-1 px-3 py-1 rounded-full bg-[#141f2e] text-white shadow-sm text-center">
                          <p className="text-[11px] font-extrabold leading-tight">
                            Sinta · PST Digital
                          </p>
                          <p className="text-[10px] text-sky-200 leading-tight">
                            BPS Kab. Musi Rawas
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
