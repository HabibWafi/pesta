"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, domAnimation, LazyMotion, m } from "framer-motion";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Compass,
  LayoutDashboard,
  RotateCcw,
  Send,
  Sparkles,
} from "lucide-react";
import GelembungJawabanSinta from "@/components/sinta/GelembungJawabanSinta";
import SintaPanggungRuang from "@/components/sinta/SintaPanggungRuang";
import SintaDirektoriDrawer, {
  IkonLayanan,
} from "@/components/sinta/SintaDirektoriDrawer";
import {
  buatKatalogLayanan,
  JALUR_PANDUAN_AWAL,
  POSE_SINTA_RUANG,
  SARAN_CEPAT_COMPOSER,
  type KelompokLayanan,
  type PoseSintaId,
} from "@/lib/sinta-ui/katalog-layanan";
import {
  useKetikSinta,
  type FaseBicaraSinta,
} from "@/lib/sinta-ui/ketik-bertahap";
import {
  buatBalasanPanduanSinta,
  type IndikatorSintaRingkas,
  type SintaChatMessage,
} from "@/lib/sinta-ui/panduan-ruang";
import { useKurangiGerak } from "@/lib/use-kurangi-gerak";

// Modal & widget aksesibilitas di luar LazyMotion strict agar tetap bebas konflik
const VidconModal = dynamic(() => import("@/components/modals/VidconModal"), {
  ssr: false,
});
const PermintaanDataModal = dynamic(
  () => import("@/components/modals/PermintaanDataModal"),
  { ssr: false }
);
const PengaduanModal = dynamic(
  () => import("@/components/modals/PengaduanModal"),
  { ssr: false }
);
const AccessibilityWidget = dynamic(
  () => import("@/components/AccessibilityWidget"),
  { ssr: false }
);

export interface SintaClientProps {
  katalogIndikator: IndikatorSintaRingkas[];
  tampilDashboard: boolean;
  tahunSkd: number;
  pengaturan: {
    jamLayanan: string;
    alamat: string;
    email: string;
    telepon: string;
    aduanTab: string;
    aduanSukses: string;
  };
}

const TEKS_SAMBUTAN_DEFAULT =
  "Halo! Selamat datang di Ruang PST Digital BPS Kabupaten Musi Rawas. Saya Sinta. Silakan pilih jalur bantuan di samping atau langsung tanyakan kebutuhan Anda ya!";

const POSE_SAPAAN_KLIK: readonly {
  pose: PoseSintaId;
  status: string;
  sambutan: string;
}[] = [
  {
    pose: "sapa",
    status: "Menyambut Anda",
    sambutan: TEKS_SAMBUTAN_DEFAULT,
  },
  {
    pose: "terbuka",
    status: "Layanan 0 Rp & Terbuka",
    sambutan:
      "Seluruh konsultasi ViDCon, permintaan data resmi, dan Dashboard Data di sini 100% Nol Rupiah dan terbuka untuk semua kalangan!",
  },
  {
    pose: "tablet",
    status: "Membuka Rujukan Data",
    sambutan:
      "Sedang mencari angka kependudukan, kemiskinan, atau buku publikasi resmi Musi Rawas? Tanyakan langsung ke saya ya!",
  },
  {
    pose: "tunjuk",
    status: "Memandu Layanan",
    sambutan:
      "Butuh ROMANTIK, SILASTIK, atau Web API BPS Pusat? Saya siap hubungkan Anda ke portal resminya.",
  },
];

export default function SintaClient({
  katalogIndikator,
  tampilDashboard,
  tahunSkd,
  pengaturan,
}: SintaClientProps) {
  const kurangiGerak = useKurangiGerak();

  // Mulai kosong agar sambutan awal murni datang dari karakter Sinta di panggung (nol teks ganda)
  const [pesan, setPesan] = useState<SintaChatMessage[]>([]);
  const [idPesanAktifKetik, setIdPesanAktifKetik] = useState<string | null>(
    null
  );
  const [inputTeks, setInputTeks] = useState("");
  const [sedangBerpikir, setSedangBerpikir] = useState(false);

  const [poseAktif, setPoseAktif] = useState<PoseSintaId>("sapa");
  const [statusPanggung, setStatusPanggung] = useState("Menyambut Anda");
  const [teksSambutan, setTeksSambutan] = useState(TEKS_SAMBUTAN_DEFAULT);
  const [kunciSambutan, setKunciSambutan] = useState(1);
  const [indeksSapaKlik, setIndeksSapaKlik] = useState(0);
  const [tampilTombolKeBawah, setTampilTombolKeBawah] = useState(false);

  // State modal layanan & laci direktori
  const [direktoriTerbuka, setDirektoriTerbuka] = useState(false);
  const [tabDirektori, setTabDirektori] = useState<KelompokLayanan | "semua">(
    "semua"
  );
  const [vidconOpen, setVidconOpen] = useState(false);
  const [permintaanDataOpen, setPermintaanDataOpen] = useState(false);
  const [pengaduanOpen, setPengaduanOpen] = useState(false);

  const msgCounterRef = useRef(1);
  const timerJawabRef = useRef<number | null>(null);
  const logContainerRef = useRef<HTMLDivElement>(null);
  const dekatBawahRef = useRef(true);
  const scrollTopTerakhirRef = useRef(0);
  const autoScrollSampaiRef = useRef(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const daftarLayanan = useMemo(
    () => buatKatalogLayanan(tahunSkd, tampilDashboard),
    [tahunSkd, tampilDashboard]
  );

  const pesanAktifKetik = useMemo(
    () =>
      idPesanAktifKetik
        ? pesan.find((item) => item.id === idPesanAktifKetik) ?? null
        : null,
    [pesan, idPesanAktifKetik]
  );

  const ketikAktif = useKetikSinta({
    idKunci: pesanAktifKetik?.id ?? "idle",
    teks: pesanAktifKetik?.teks ?? "",
    poinRingkas: pesanAktifKetik?.poinRingkas,
    kurangiGerak,
    aktif: Boolean(pesanAktifKetik),
  });

  const masihSesiAwal = pesan.length === 0;
  const sedangMengetikJawaban =
    Boolean(pesanAktifKetik) && ketikAktif.sedangBerjalan;

  const faseBicara: FaseBicaraSinta = sedangBerpikir
    ? "berpikir"
    : sedangMengetikJawaban
    ? "mengetik"
    : inputTeks.trim().length > 0
    ? "menyimak"
    : masihSesiAwal
    ? "sambutan"
    : "siap";

  const statusPanggungEfektif =
    faseBicara === "mengetik"
      ? pesanAktifKetik?.labelSedangBicara ?? "Sinta sedang menjawab..."
      : statusPanggung;

  const adaOverlayTerbuka =
    direktoriTerbuka || vidconOpen || permintaanDataOpen || pengaduanOpen;

  const fokusInputDesktop = useCallback(() => {
    if (typeof window === "undefined") return;
    // Jangan memaksa keyboard virtual naik otomatis pada perangkat layar sentuh
    if (!window.matchMedia("(pointer: fine)").matches) return;
    inputRef.current?.focus({ preventScroll: true });
  }, []);

  // Bersihkan timer bila keluar halaman
  useEffect(() => {
    return () => {
      if (timerJawabRef.current) window.clearTimeout(timerJawabRef.current);
    };
  }, []);

  // Fokus otomatis di desktop saat baru masuk & setiap kali Sinta selesai menjawab
  useEffect(() => {
    if (adaOverlayTerbuka || sedangBerpikir) return;
    const timer = window.setTimeout(() => {
      fokusInputDesktop();
    }, 30);
    return () => window.clearTimeout(timer);
  }, [adaOverlayTerbuka, sedangBerpikir, sedangMengetikJawaban, fokusInputDesktop]);

  // Ketik langsung dari mana saja di halaman (desktop) tanpa perlu klik kolom chat dulu
  useEffect(() => {
    if (adaOverlayTerbuka) return;
    const tanganiKetikLangsung = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
      // Browser autofill / ekstensi dapat mengirim keydown sintetis tanpa e.key
      if (typeof e.key !== "string" || e.key.length !== 1 || e.key === " ") {
        return;
      }

      const aktif = document.activeElement as HTMLElement | null;
      if (
        aktif &&
        (aktif === inputRef.current ||
          aktif.tagName === "INPUT" ||
          aktif.tagName === "TEXTAREA" ||
          aktif.tagName === "SELECT" ||
          aktif.isContentEditable)
      ) {
        return;
      }

      inputRef.current?.focus({ preventScroll: true });
    };

    window.addEventListener("keydown", tanganiKetikLangsung);
    return () => window.removeEventListener("keydown", tanganiKetikLangsung);
  }, [adaOverlayTerbuka]);

  // Smart auto-scroll: hanya mengikuti ketikan bila pengguna berada di bagian bawah chat
  useEffect(() => {
    const el = logContainerRef.current;
    if (!el || !dekatBawahRef.current || pesan.length === 0) return;

    const gulir = () => {
      if (!logContainerRef.current || !dekatBawahRef.current) return;
      autoScrollSampaiRef.current = Date.now() + 500;
      if (sedangMengetikJawaban || kurangiGerak) {
        logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
      } else {
        logContainerRef.current.scrollTo({
          top: logContainerRef.current.scrollHeight,
          behavior: "smooth",
        });
      }
      scrollTopTerakhirRef.current = logContainerRef.current.scrollTop;
    };

    const rafId = window.requestAnimationFrame(gulir);
    return () => window.cancelAnimationFrame(rafId);
  }, [
    pesan.length,
    sedangBerpikir,
    sedangMengetikJawaban,
    ketikAktif.teksTampil.length,
    ketikAktif.jumlahPoinTampil,
    ketikAktif.tahap,
    kurangiGerak,
  ]);

  const tanganiGulirLog = () => {
    const el = logContainerRef.current;
    if (!el) return;
    const gulirNaik = el.scrollTop < scrollTopTerakhirRef.current - 2;
    scrollTopTerakhirRef.current = el.scrollTop;

    const jarakKeBawah = el.scrollHeight - el.scrollTop - el.clientHeight;
    const dekat = jarakKeBawah < 96;

    // Abaikan event scroll tengah animasi auto-scroll ke bawah agar tombol tidak berkedip palsu
    if (Date.now() < autoScrollSampaiRef.current && !gulirNaik) {
      if (dekat) {
        dekatBawahRef.current = true;
        setTampilTombolKeBawah(false);
      }
      return;
    }

    dekatBawahRef.current = dekat;
    setTampilTombolKeBawah(!dekat && pesan.length > 0);
  };

  const gulirKeBawahSekarang = () => {
    const el = logContainerRef.current;
    if (!el) return;
    dekatBawahRef.current = true;
    setTampilTombolKeBawah(false);
    autoScrollSampaiRef.current = Date.now() + 500;
    el.scrollTo({
      top: el.scrollHeight,
      behavior: kurangiGerak ? "auto" : "smooth",
    });
  };

  const bukaModalLayanan = (
    modal: "vidcon" | "permintaan-data" | "pengaduan"
  ) => {
    if (modal === "vidcon") setVidconOpen(true);
    else if (modal === "permintaan-data") setPermintaanDataOpen(true);
    else setPengaduanOpen(true);
  };

  const bukaDirektori = (kelompok?: KelompokLayanan | "semua") => {
    setTabDirektori(kelompok ?? "semua");
    setDirektoriTerbuka(true);
  };

  const formatJamSekarang = () => {
    try {
      return new Intl.DateTimeFormat("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
      }).format(new Date());
    } catch {
      return "Sekarang";
    }
  };

  const kirimPesan = (teksMentah: string) => {
    const teks = teksMentah.trim();
    if (!teks || sedangBerpikir) return;

    // Jika pesan sebelumnya masih mengetik, selesaikan langsung agar riwayat selalu utuh
    setIdPesanAktifKetik(null);
    dekatBawahRef.current = true;
    setTampilTombolKeBawah(false);

    const idUser = `user-${msgCounterRef.current++}`;
    const waktu = formatJamSekarang();

    // Simpan daftar layanan terkait dari pesan Sinta terakhir untuk respon "tampilkan layanan terkait"
    const layananTerakhir = [...pesan]
      .reverse()
      .find(
        (m) =>
          m.pengirim === "sinta" &&
          m.layananTerkait &&
          m.layananTerkait.length > 0
      )?.layananTerkait;

    setPesan((lama) => [
      ...lama,
      {
        id: idUser,
        pengirim: "pengguna",
        waktuLabel: waktu,
        teks,
      },
    ]);
    setInputTeks("");
    setSedangBerpikir(true);
    fokusInputDesktop();

    const jeda = kurangiGerak ? 20 : 360;
    if (timerJawabRef.current) window.clearTimeout(timerJawabRef.current);

    timerJawabRef.current = window.setTimeout(() => {
      const balasan = buatBalasanPanduanSinta(teks, {
        katalogIndikator,
        tampilDashboard,
        tahunSkd,
        jamLayanan: pengaturan.jamLayanan,
        alamat: pengaturan.alamat,
        email: pengaturan.email,
        telepon: pengaturan.telepon,
        layananTerakhir,
      });

      const idSinta = `sinta-${msgCounterRef.current++}`;
      setPesan((lama) => [
        ...lama,
        {
          id: idSinta,
          pengirim: "sinta",
          waktuLabel: formatJamSekarang(),
          teks: balasan.teks,
          poinRingkas: balasan.poinRingkas,
          pose: balasan.pose,
          statusPanggung: balasan.statusPanggung,
          labelSedangBicara: balasan.labelSedangBicara,
          layananTerkait: balasan.layananTerkait,
          tampilkanLayananLangsung: balasan.tampilkanLayananLangsung,
          indikatorTerkait: balasan.indikatorTerkait,
          saranLanjutan: balasan.saranLanjutan,
        },
      ]);
      setPoseAktif(balasan.pose);
      setStatusPanggung(balasan.statusPanggung);
      setSedangBerpikir(false);
      setIdPesanAktifKetik(idSinta);
    }, jeda);
  };

  const padaSubmitForm = (e: FormEvent) => {
    e.preventDefault();
    kirimPesan(inputTeks);
  };

  const resetSesi = () => {
    if (timerJawabRef.current) window.clearTimeout(timerJawabRef.current);
    setSedangBerpikir(false);
    setIdPesanAktifKetik(null);
    setInputTeks("");
    setPesan([]);
    setPoseAktif("sapa");
    setStatusPanggung("Menyambut Anda");
    setTeksSambutan(TEKS_SAMBUTAN_DEFAULT);
    setKunciSambutan((k) => k + 1);
    setIndeksSapaKlik(0);
    dekatBawahRef.current = true;
    setTampilTombolKeBawah(false);
    inputRef.current?.focus();
  };

  const sapaKlikSinta = () => {
    if (sedangBerpikir || sedangMengetikJawaban) return;
    const nextIdx = (indeksSapaKlik + 1) % POSE_SAPAAN_KLIK.length;
    const pilihan = POSE_SAPAAN_KLIK[nextIdx];
    setIndeksSapaKlik(nextIdx);
    setPoseAktif(pilihan.pose);
    setStatusPanggung(pilihan.status);
    if (masihSesiAwal) {
      setTeksSambutan(pilihan.sambutan);
    }
  };

  return (
    <>
      <LazyMotion features={domAnimation} strict>
        <div className="h-[100dvh] flex flex-col bg-[#f6f6f2] text-[#131c29] overflow-hidden">
          {/* ===================================================================
              TOP BAR EDITORIAL RUANG PST DIGITAL
             =================================================================== */}
          <header className="shrink-0 bg-white/95 backdrop-blur-md border-b border-slate-200/90 z-30">
            <div className="max-w-[90rem] mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-[3.75rem] flex items-center justify-between gap-3">
              {/* Kiri: Kembali & Identitas Ruang */}
              <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                <Link
                  href="/"
                  className="inline-flex min-h-10 items-center gap-1.5 px-3 rounded-full border border-slate-200 bg-[#f6f6f2] hover:bg-white hover:border-[#0054a6]/40 text-xs font-bold text-[#131c29] transition-colors shrink-0"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Portal PeSTa</span>
                  <span className="sm:hidden">PeSTa</span>
                </Link>

                <span
                  aria-hidden="true"
                  className="hidden sm:block h-5 w-px bg-slate-200 shrink-0"
                />

                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="relative w-8 h-8 rounded-xl bg-white border border-slate-200 shadow-2xs overflow-hidden p-0.5 shrink-0">
                    <Image
                      src="/images/pesta_logo.png"
                      alt="Logo PeSTa BPS Musi Rawas"
                      width={32}
                      height={32}
                      className="object-contain w-full h-full rounded-lg"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <h1 className="pesta-display text-sm sm:text-base font-extrabold text-[#131c29] truncate">
                        Sinta AI
                      </h1>
                      <span className="hidden md:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#16794b]/10 text-[#16794b] text-[10px] font-bold shrink-0">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#16794b]" />
                        24/7
                      </span>
                    </div>
                    <p className="hidden sm:block text-[11px] text-[#526073] truncate">
                      Ruang Pelayanan Statistik Digital · BPS Kab. Musi Rawas
                    </p>
                  </div>
                </div>
              </div>

              {/* Kanan: Direktori Layanan, Pintasan Dashboard, & Sesi Baru */}
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => bukaDirektori("semua")}
                  className="inline-flex min-h-10 items-center gap-1.5 px-3 sm:px-3.5 rounded-full bg-[#0054a6] hover:bg-[#004080] text-white text-xs font-bold shadow-xs transition-colors"
                >
                  <Compass className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Direktori Layanan</span>
                  <span className="sm:hidden">Layanan</span>
                </button>

                {tampilDashboard && (
                  <Link
                    href="/dashboard"
                    className="hidden md:inline-flex min-h-10 items-center gap-1.5 px-3.5 rounded-full border border-[#16794b]/30 bg-[#16794b]/8 hover:bg-[#16794b]/15 text-[#16794b] text-xs font-bold transition-colors"
                  >
                    <LayoutDashboard className="w-3.5 h-3.5" />
                    <span>Dashboard Data</span>
                  </Link>
                )}

                <button
                  type="button"
                  onClick={resetSesi}
                  title="Mulai ulang percakapan"
                  aria-label="Mulai ulang percakapan dengan Sinta"
                  className="inline-flex min-h-10 min-w-10 sm:px-3 items-center justify-center gap-1.5 rounded-full border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 hover:text-[#131c29] text-xs font-bold transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span className="hidden xl:inline">Sesi Baru</span>
                </button>
              </div>
            </div>
          </header>

          {/* ===================================================================
              STUDIO SPLIT RUANG PELAYANAN (KIRI: PANGGUNG SINTA · KANAN: MEJA CHAT)
             =================================================================== */}
          <main className="flex-1 min-h-0 max-w-[90rem] w-full mx-auto px-3 sm:px-6 lg:px-8 py-3 lg:py-4 [@media(max-height:740px)]:lg:py-2.5 flex flex-col lg:grid lg:grid-cols-12 gap-3 lg:gap-5 overflow-hidden">
            {/* KOLOM KIRI: PANGGUNG RUANG PST & KARAKTER SINTA 3D */}
            <div className="lg:col-span-5 lg:h-full lg:min-h-0 shrink-0">
              <SintaPanggungRuang
                pose={poseAktif}
                faseBicara={faseBicara}
                statusTeks={statusPanggungEfektif}
                teksSambutan={teksSambutan}
                kunciSambutan={kunciSambutan}
                onKlikSinta={sapaKlikSinta}
                onBukaDirektori={bukaDirektori}
              />
            </div>

            {/* KOLOM KANAN: MEJA PERCAKAPAN & PANDUAN LAYANAN */}
            <section
              aria-label="Percakapan layanan bersama Sinta AI"
              className="relative flex-1 lg:col-span-7 min-h-0 h-full flex flex-col rounded-2xl lg:rounded-[2rem] bg-white border border-slate-200/90 shadow-[0_24px_60px_-28px_rgba(19,28,41,0.14)] overflow-hidden"
            >
              {/* Bar Info Meja Percakapan */}
              <div className="shrink-0 px-4 sm:px-6 py-3 [@media(max-height:740px)]:py-2 border-b border-slate-100 bg-[#fafaf7] flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <Sparkles className="w-4 h-4 text-[#0054a6] shrink-0" />
                  <span className="pesta-display text-xs sm:text-sm font-extrabold text-[#131c29] truncate">
                    Meja Layanan &amp; Tanya Jawab
                  </span>
                </div>
                <span className="pesta-mono text-[10px] font-semibold px-2.5 py-1 rounded-full bg-[#0054a6]/8 border border-[#0054a6]/18 text-[#0054a6]">
                  {sedangMengetikJawaban
                    ? "Sinta sedang mengetik..."
                    : "Terhubung Layanan Resmi BPS"}
                </span>
              </div>

              {/* AREA ISI MEJA: PAPAN MULAI CEPAT (AWAL) ATAU LOG PERCAKAPAN */}
              <div
                ref={logContainerRef}
                onScroll={tanganiGulirLog}
                role="log"
                aria-live="polite"
                aria-relevant="additions"
                className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 py-4 sm:py-5 space-y-5"
              >
                {/* KEADAAN AWAL (0 CHAT): TANPA BUBBLE SAMBUTAN GANDA — LANGSUNG 4 JALUR CEPAT */}
                {masihSesiAwal && !sedangBerpikir && (
                  <div className="h-full flex flex-col justify-center max-w-2xl mx-auto py-2 space-y-5">
                    <div className="space-y-1.5">
                      <span className="pesta-mono inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider text-[#0054a6]">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Siap Dipandu Sinta</span>
                      </span>
                      <h2 className="pesta-display text-xl sm:text-2xl font-extrabold text-[#131c29] tracking-tight">
                        Mau mulai dari mana hari ini?
                      </h2>
                      <p className="text-xs sm:text-sm text-[#526073] leading-relaxed">
                        Pilih salah satu jalur bantuan cepat di bawah, jelajahi
                        14 layanan resmi, atau tulis langsung pertanyaan Anda di
                        kolom bawah. Sinta siap menjawabnya di sini.
                      </p>
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <p className="pesta-mono text-[10.5px] font-bold uppercase tracking-wider text-[#526073]">
                          Pilih Jalur Bantuan Cepat
                        </p>
                        <button
                          type="button"
                          onClick={() => bukaDirektori("semua")}
                          className="text-xs font-bold text-[#0054a6] hover:underline inline-flex items-center gap-1"
                        >
                          <span>Lihat 14 layanan</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {JALUR_PANDUAN_AWAL.map((jalur) => {
                          const warnaIkon =
                            jalur.aksen === "emerald"
                              ? "bg-[#16794b]/10 text-[#16794b] group-hover:bg-[#16794b] group-hover:text-white"
                              : jalur.aksen === "amber"
                              ? "bg-[#e07a16]/12 text-[#b85d08] group-hover:bg-[#e07a16] group-hover:text-white"
                              : "bg-[#0054a6]/10 text-[#0054a6] group-hover:bg-[#0054a6] group-hover:text-white";

                          return (
                            <button
                              key={jalur.id}
                              type="button"
                              onClick={() => kirimPesan(jalur.prompt)}
                              className="group text-left rounded-2xl bg-[#fafaf8] hover:bg-white border border-slate-200/90 hover:border-[#0054a6]/45 p-4 shadow-2xs hover:shadow-md transition-all flex items-start gap-3.5 focus-visible:outline-2 focus-visible:outline-[#0054a6]"
                            >
                              <div
                                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${warnaIkon}`}
                              >
                                <IkonLayanan
                                  id={jalur.ikon}
                                  className="w-5 h-5"
                                />
                              </div>
                              <div className="min-w-0 flex-1 space-y-1">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="pesta-mono text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                    {jalur.tag}
                                  </span>
                                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#0054a6] group-hover:translate-x-0.5 transition-all shrink-0" />
                                </div>
                                <p className="pesta-display text-sm font-extrabold text-[#131c29] leading-snug">
                                  {jalur.judul}
                                </p>
                                <p className="text-xs text-[#526073] leading-relaxed">
                                  {jalur.deskripsi}
                                </p>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {/* RIWAYAT PERCAKAPAN AKTIF */}
                {pesan.map((msg, idx) => {
                  const pesanTerakhir = idx === pesan.length - 1;

                  if (msg.pengirim === "pengguna") {
                    return (
                      <m.div
                        key={msg.id}
                        initial={kurangiGerak ? false : { opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.2 }}
                        className="flex justify-end"
                      >
                        <div className="max-w-[85%] sm:max-w-[78%] space-y-1 text-right">
                          <div className="inline-block text-left rounded-3xl rounded-br-md bg-[#141f2e] text-white px-4 py-3 text-sm leading-relaxed shadow-xs">
                            {msg.teks}
                          </div>
                          <p className="pesta-mono text-[10px] text-slate-400 pr-1">
                            Anda · {msg.waktuLabel}
                          </p>
                        </div>
                      </m.div>
                    );
                  }

                  const adalahPesanAktif = msg.id === idPesanAktifKetik;

                  return (
                    <GelembungJawabanSinta
                      key={msg.id}
                      msg={msg}
                      pesanTerakhir={pesanTerakhir}
                      progresAktif={adalahPesanAktif ? ketikAktif : undefined}
                      sedangBerpikir={sedangBerpikir}
                      kurangiGerak={kurangiGerak}
                      onBukaModal={bukaModalLayanan}
                      onKirimSaran={kirimPesan}
                    />
                  );
                })}

                {/* INDIKATOR SINTA SEDANG MENYIAPKAN JAWABAN (JEDA SINGKAT SEBELUM MENGETIK) */}
                <AnimatePresence>
                  {sedangBerpikir && (
                    <m.div
                      initial={kurangiGerak ? false : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={kurangiGerak ? undefined : { opacity: 0 }}
                      className="flex items-center gap-3"
                    >
                      <div className="relative w-9 h-9 rounded-2xl bg-[#eef5fc] border border-[#0054a6]/20 overflow-hidden shrink-0">
                        <Image
                          src={POSE_SINTA_RUANG.tanya.src}
                          alt="Sinta menyiapkan jawaban"
                          fill
                          sizes="36px"
                          className="object-contain object-top scale-110 pt-0.5"
                        />
                      </div>
                      <div className="inline-flex items-center gap-2 rounded-2xl rounded-tl-md bg-[#f4f8fd] border border-[#0054a6]/18 px-4 py-2.5 text-xs font-semibold text-[#0054a6]">
                        <span>Sinta sedang menyusun penjelasan</span>
                        <span
                          className="inline-flex items-center gap-1"
                          aria-hidden="true"
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-[#0054a6] animate-bounce" />
                          <span className="w-1.5 h-1.5 rounded-full bg-[#16794b] animate-bounce [animation-delay:120ms]" />
                          <span className="w-1.5 h-1.5 rounded-full bg-[#e07a16] animate-bounce [animation-delay:240ms]" />
                        </span>
                      </div>
                    </m.div>
                  )}
                </AnimatePresence>
              </div>

              {/* TOMBOL MELAYANG SMART AUTO-SCROLL SAAT PENGGUNA MENGGULIR KE ATAS */}
              <AnimatePresence>
                {tampilTombolKeBawah && (
                  <m.div
                    initial={kurangiGerak ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={kurangiGerak ? undefined : { opacity: 0, y: 8 }}
                    transition={{ duration: 0.18 }}
                    className="pointer-events-none absolute inset-x-0 bottom-[7.25rem] flex justify-center z-20"
                  >
                    <button
                      type="button"
                      onClick={gulirKeBawahSekarang}
                      className="pointer-events-auto inline-flex min-h-9 items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#141f2e]/95 hover:bg-[#0054a6] text-white text-xs font-bold shadow-lg border border-white/15 transition-colors"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                      <span>Kembali ke jawaban Sinta</span>
                    </button>
                  </m.div>
                )}
              </AnimatePresence>

              {/* COMPOSER INPUT PESAN + CHIP SARAN CEPAT (AMAN DARI TOMBOL FLOATING INKLUSIF DI KIRI BAWAH PADA PONSEL) */}
              <div className="shrink-0 border-t border-slate-200/80 bg-[#fafaf8] pl-16 lg:pl-5 pr-3.5 sm:pr-5 py-3 space-y-2.5">
                {/* Bar Saran Cepat Geser Horizontal */}
                <div
                  className="flex items-center gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                  aria-label="Contoh pertanyaan cepat"
                >
                  {SARAN_CEPAT_COMPOSER.map((contoh) => (
                    <button
                      key={contoh}
                      type="button"
                      disabled={sedangBerpikir}
                      onClick={() => kirimPesan(contoh)}
                      className="shrink-0 min-h-9 sm:min-h-8 px-3 py-1 rounded-full bg-white hover:bg-[#131c29] text-slate-600 hover:text-white border border-slate-200 text-[11px] font-semibold transition-colors disabled:opacity-50"
                    >
                      {contoh}
                    </button>
                  ))}
                </div>

                {/* Form Ketik Pesan */}
                <form
                  onSubmit={padaSubmitForm}
                  className="flex items-center gap-2"
                >
                  <label htmlFor="sinta-input-pesan" className="sr-only">
                    Tulis pertanyaan atau kebutuhan layanan untuk Sinta AI
                  </label>
                  <input
                    ref={inputRef}
                    id="sinta-input-pesan"
                    type="text"
                    value={inputTeks}
                    onChange={(e) => setInputTeks(e.target.value)}
                    placeholder="Tanya Sinta... mis. data penduduk, daftar ViDCon, atau ROMANTIK"
                    className="flex-1 min-w-0 min-h-12 px-4 py-2.5 rounded-2xl bg-white border border-slate-300/90 text-sm text-[#131c29] placeholder:text-slate-400 shadow-2xs focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#0054a6]"
                  />
                  <button
                    type="submit"
                    disabled={sedangBerpikir || !inputTeks.trim()}
                    aria-label="Kirim pesan ke Sinta AI"
                    className="min-h-12 px-4 sm:px-5 rounded-2xl bg-[#0054a6] hover:bg-[#004080] disabled:bg-slate-300 text-white text-xs sm:text-sm font-bold shadow-sm inline-flex items-center justify-center gap-2 transition-colors shrink-0 disabled:cursor-not-allowed"
                  >
                    <Send className="w-4 h-4" />
                    <span className="hidden sm:inline">Kirim</span>
                  </button>
                </form>
              </div>
            </section>
          </main>

          {/* LACI DIREKTORI 14 LAYANAN RESMI */}
          <SintaDirektoriDrawer
            key={tabDirektori}
            terbuka={direktoriTerbuka}
            tabAwal={tabDirektori}
            daftarLayanan={daftarLayanan}
            onTutup={() => setDirektoriTerbuka(false)}
            onBukaModal={bukaModalLayanan}
            onTanyaLayanan={(item) =>
              kirimPesan(`Tolong jelaskan cara menggunakan layanan ${item.nama}`)
            }
          />
        </div>
      </LazyMotion>

      {/* Modal Layanan & Widget Aksesibilitas di luar LazyMotion strict */}
      <VidconModal isOpen={vidconOpen} onClose={() => setVidconOpen(false)} />
      <PermintaanDataModal
        isOpen={permintaanDataOpen}
        onClose={() => setPermintaanDataOpen(false)}
      />
      <PengaduanModal
        isOpen={pengaduanOpen}
        onClose={() => setPengaduanOpen(false)}
        istilah={{ tab: pengaturan.aduanTab, sukses: pengaturan.aduanSukses }}
      />
      <AccessibilityWidget />
    </>
  );
}
