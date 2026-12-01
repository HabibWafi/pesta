"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { m } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  Copy,
  ExternalLink,
  FastForward,
  Sparkles,
} from "lucide-react";
import { IkonLayanan } from "@/components/sinta/SintaDirektoriDrawer";
import {
  POSE_SINTA_RUANG,
  type LayananSintaItem,
} from "@/lib/sinta-ui/katalog-layanan";
import type { TahapKetikSinta } from "@/lib/sinta-ui/ketik-bertahap";
import type { SintaChatMessage } from "@/lib/sinta-ui/panduan-ruang";

export interface ProgresKetikAktif {
  teksTampil: string;
  jumlahPoinTampil: number;
  tahap: TahapKetikSinta;
  sedangBerjalan: boolean;
  percepatSekarang: () => void;
}

export interface GelembungJawabanSintaProps {
  msg: SintaChatMessage;
  pesanTerakhir: boolean;
  progresAktif?: ProgresKetikAktif;
  sedangBerpikir: boolean;
  kurangiGerak: boolean;
  onBukaModal: (modal: "vidcon" | "permintaan-data" | "pengaduan") => void;
  onKirimSaran: (teks: string) => void;
}

const formatAngkaResmi = (nilai: string) => {
  const num = Number(nilai);
  if (Number.isNaN(num)) return nilai;
  return new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 }).format(
    num
  );
};

export default function GelembungJawabanSinta({
  msg,
  pesanTerakhir,
  progresAktif,
  sedangBerpikir,
  kurangiGerak,
  onBukaModal,
  onKirimSaran,
}: GelembungJawabanSintaProps) {
  const [tersalin, setTersalin] = useState(false);
  const [diringkas, setDiringkas] = useState(false);
  const [layananTerbuka, setLayananTerbuka] = useState(
    Boolean(msg.tampilkanLayananLangsung)
  );
  const timerSalinRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerSalinRef.current) window.clearTimeout(timerSalinRef.current);
    };
  }, []);

  const infoPoseMsg =
    POSE_SINTA_RUANG[msg.pose ?? "sapa"] ?? POSE_SINTA_RUANG.sapa;

  const sedangMengetik = Boolean(progresAktif?.sedangBerjalan);
  const tahap: TahapKetikSinta = progresAktif ? progresAktif.tahap : "selesai";
  const teksTampil = progresAktif ? progresAktif.teksTampil : msg.teks;
  const jumlahPoinTampil = progresAktif
    ? progresAktif.jumlahPoinTampil
    : msg.poinRingkas?.length ?? 0;

  const daftarParagraf = teksTampil.split(/\n\n+/).filter((p) => p.length > 0);
  const totalParagrafAsli = msg.teks.split(/\n\n+/).filter(Boolean).length;
  const adalahJawabanPanjang =
    msg.teks.length > 480 || totalParagrafAsli > 2;

  // Jangan pernah meringkas saat sedang mengetik
  const tampilRingkas = !sedangMengetik && adalahJawabanPanjang && diringkas;
  const paragrafDirender = tampilRingkas
    ? daftarParagraf.slice(0, 1)
    : daftarParagraf;

  const poinTampil =
    !tampilRingkas && msg.poinRingkas && jumlahPoinTampil > 0
      ? msg.poinRingkas.slice(0, jumlahPoinTampil)
      : [];

  const tampilkanLampiran = tahap === "selesai";
  const adaIndikator = Boolean(
    msg.indikatorTerkait && msg.indikatorTerkait.length > 0
  );
  const adaLayanan = Boolean(
    msg.layananTerkait && msg.layananTerkait.length > 0
  );

  const salinJawaban = async () => {
    const bagianPoin =
      msg.poinRingkas && msg.poinRingkas.length > 0
        ? `\n\nPoin Penting:\n${msg.poinRingkas.map((p) => `- ${p}`).join("\n")}`
        : "";
    const isiSalin = `${msg.teks}${bagianPoin}`;
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(isiSalin);
        setTersalin(true);
        if (timerSalinRef.current) window.clearTimeout(timerSalinRef.current);
        timerSalinRef.current = window.setTimeout(() => {
          setTersalin(false);
        }, 1800);
      }
    } catch {
      // Abaikan bila izin clipboard dibatasi browser
    }
  };

  const renderAksiKartuLayanan = (item: LayananSintaItem) => {
    const warnaTombol =
      item.aksen === "emerald"
        ? "bg-[#16794b] hover:bg-[#115e3a] text-white"
        : item.aksen === "amber"
        ? "bg-[#e07a16] hover:bg-[#c5680f] text-white"
        : "bg-[#0054a6] hover:bg-[#004080] text-white";

    if (item.aksi.jenis === "modal") {
      const modalTarget = item.aksi.modal;
      return (
        <button
          type="button"
          onClick={() => onBukaModal(modalTarget)}
          className={`w-full inline-flex min-h-10 items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold shadow-2xs transition-colors ${warnaTombol}`}
        >
          <span>{item.aksi.labelTombol}</span>
          <ArrowRight className="w-3.5 h-3.5 shrink-0" />
        </button>
      );
    }
    if (item.aksi.jenis === "internal") {
      return (
        <Link
          href={item.aksi.href}
          className={`w-full inline-flex min-h-10 items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold shadow-2xs transition-colors ${warnaTombol}`}
        >
          <span>{item.aksi.labelTombol}</span>
          <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
        </Link>
      );
    }
    return (
      <a
        href={item.aksi.href}
        target="_blank"
        rel="noopener noreferrer"
        className="w-full inline-flex min-h-10 items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#141f2e] hover:bg-[#0054a6] text-white text-xs font-bold shadow-2xs transition-colors"
      >
        <span>{item.aksi.labelTombol}</span>
        <ExternalLink className="w-3.5 h-3.5 shrink-0" />
      </a>
    );
  };

  return (
    <m.div
      initial={kurangiGerak ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      className="flex items-start gap-2.5 sm:gap-3"
    >
      {/* Avatar Mini Sinta (di ponsel & riwayat agar tiap balasan tetap jelas milik Sinta) */}
      <div
        className={`relative w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-[#eef5fc] border overflow-hidden shrink-0 mt-0.5 transition-all ${
          sedangMengetik
            ? "border-[#0054a6]/55 ring-2 ring-[#0054a6]/20"
            : "border-[#0054a6]/20"
        }`}
      >
        <Image
          src={infoPoseMsg.src}
          alt="Sinta AI"
          fill
          sizes="40px"
          className="object-contain object-top scale-110 pt-0.5"
        />
      </div>

      <div className="min-w-0 flex-1 space-y-3">
        {/* GELEMBUNG UCAPAN UTAMA SINTA DENGAN EKOR MENGARAH KE KIRI */}
        <div
          className={`relative rounded-3xl rounded-tl-lg bg-gradient-to-br from-[#f4f8fd] via-white to-[#f7fbf8] border px-4 sm:px-5 py-3.5 sm:py-4 space-y-3 transition-all ${
            sedangMengetik
              ? "border-[#0054a6]/40 shadow-[0_12px_30px_-16px_rgba(0,84,166,0.28)]"
              : "border-[#0054a6]/18 shadow-2xs"
          }`}
        >
          {/* Ekor balon bicara mengarah ke sisi karakter Sinta */}
          <span
            aria-hidden="true"
            className={`hidden sm:block absolute -left-[6px] top-4 w-3 h-3 rotate-45 bg-[#f4f8fd] border-l border-b ${
              sedangMengetik ? "border-[#0054a6]/40" : "border-[#0054a6]/18"
            }`}
          />

          {/* Header Gelembung: Identitas Sinta + Status Mengetik / Kontrol Cepat */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-[#0054a6]">
                <span>Sinta</span>
                <span className="text-slate-300">·</span>
                <span className="font-semibold text-[#526073]">
                  {sedangMengetik
                    ? "Sedang menjawab..."
                    : msg.statusPanggung ?? "Petugas PST Digital"}
                </span>
              </span>
              {sedangMengetik && !kurangiGerak && (
                <span
                  aria-hidden="true"
                  className="inline-flex items-end gap-[2px] h-2.5 shrink-0"
                >
                  <span className="pesta-eq-bar w-[2px] h-1.5 rounded-full bg-[#0054a6]" />
                  <span className="pesta-eq-bar w-[2px] h-2.5 rounded-full bg-[#16794b] [animation-delay:120ms]" />
                  <span className="pesta-eq-bar w-[2px] h-1.5 rounded-full bg-[#e07a16] [animation-delay:240ms]" />
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {sedangMengetik && progresAktif ? (
                <button
                  type="button"
                  onClick={progresAktif.percepatSekarang}
                  className="inline-flex min-h-7 items-center gap-1 px-2.5 py-1 rounded-full bg-[#0054a6]/10 hover:bg-[#0054a6] text-[#0054a6] hover:text-white text-[11px] font-bold transition-colors"
                >
                  <FastForward className="w-3 h-3" />
                  <span>Tampilkan semua</span>
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={salinJawaban}
                    aria-label="Salin penjelasan Sinta"
                    className="inline-flex min-h-7 items-center gap-1 px-2 py-0.5 rounded-full text-slate-500 hover:text-[#0054a6] hover:bg-[#0054a6]/8 text-[10.5px] font-semibold transition-colors"
                  >
                    {tersalin ? (
                      <>
                        <Check className="w-3 h-3 text-[#16794b]" />
                        <span className="text-[#16794b]">Tersalin</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span className="hidden sm:inline">Salin</span>
                      </>
                    )}
                  </button>
                  <span className="pesta-mono text-[10px] text-slate-400">
                    {msg.waktuLabel}
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Paragraf Ucapan Utama Sinta (mendukung jawaban singkat maupun panjang multi-paragraf) */}
          <div className="space-y-2.5 text-sm text-[#243245] leading-relaxed">
            {paragrafDirender.length === 0 && sedangMengetik ? (
              <p className="min-h-[1.5rem]">
                {!kurangiGerak && (
                  <span
                    aria-hidden="true"
                    className="inline-block w-[7px] h-[15px] align-middle bg-[#0054a6] rounded-[2px] animate-pulse"
                  />
                )}
              </p>
            ) : (
              paragrafDirender.map((paragraf, idxParagraf) => {
                const paragrafAkhir =
                  idxParagraf === paragrafDirender.length - 1;
                return (
                  <p key={`${msg.id}-p-${idxParagraf}`}>
                    {paragraf}
                    {paragrafAkhir && tahap === "teks" && !kurangiGerak && (
                      <span
                        aria-hidden="true"
                        className="inline-block w-[7px] h-[15px] align-middle ml-1 bg-[#0054a6] rounded-[2px] animate-pulse"
                      />
                    )}
                  </p>
                );
              })
            )}
          </div>

          {/* Poin Penjelasan Ringkas (mengalir berurutan setelah paragraf utama) */}
          {poinTampil.length > 0 && (
            <ul className="space-y-1.5 pt-1 border-t border-slate-100/90">
              {poinTampil.map((poin) => (
                <m.li
                  key={poin}
                  initial={kurangiGerak ? false : { opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.18 }}
                  className="flex items-start gap-2 text-xs sm:text-[13px] text-[#435266] leading-relaxed"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#16794b] shrink-0 mt-0.5" />
                  <span>{poin}</span>
                </m.li>
              ))}
            </ul>
          )}

          {/* Kontrol Ringkas / Lihat Lengkap khusus jawaban panjang */}
          {!sedangMengetik && adalahJawabanPanjang && (
            <div className="pt-1 flex items-center justify-between gap-2 border-t border-slate-100/80">
              <span className="text-[11px] text-slate-400">
                {tampilRingkas
                  ? `${totalParagrafAsli - 1} paragraf lanjutan${
                      msg.poinRingkas?.length
                        ? ` & ${msg.poinRingkas.length} poin`
                        : ""
                    } diringkas`
                  : "Penjelasan lengkap ditampilkan"}
              </span>
              <button
                type="button"
                onClick={() => setDiringkas((v) => !v)}
                className="inline-flex min-h-8 items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100/80 hover:bg-[#0054a6]/10 text-[#0054a6] text-[11px] font-bold transition-colors"
              >
                {tampilRingkas ? (
                  <>
                    <span>Lihat lengkap</span>
                    <ChevronDown className="w-3.5 h-3.5" />
                  </>
                ) : (
                  <>
                    <span>Ringkas</span>
                    <ChevronUp className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </div>
          )}
        </div>

        {/* =================================================================
            LAPIS 3: LAMPIRAN "DISERAHKAN SINTA" (MUNCUL HALUS SESUDAH KETIKAN SELESAI)
           ================================================================= */}
        {tampilkanLampiran && (adaIndikator || adaLayanan) && (
          <m.div
            initial={kurangiGerak ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-3"
          >
            {/* KARTU INDIKATOR TERVERIFIKASI (100% DATA ASLI DB) */}
            {adaIndikator && msg.indikatorTerkait && (
              <div className="space-y-2">
                <p className="pesta-mono text-[10px] font-bold uppercase tracking-wider text-[#0054a6] flex items-center gap-1.5">
                  <BarChart3 className="w-3.5 h-3.5" />
                  <span>Rujukan Indikator Terverifikasi BPS Musi Rawas</span>
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {msg.indikatorTerkait.map((ind) => (
                    <Link
                      key={ind.slug}
                      href={`/dashboard?dataset=${encodeURIComponent(ind.slug)}`}
                      className="group rounded-2xl bg-[#141f2e] hover:bg-[#0d1826] border border-slate-800 p-3.5 text-white transition-colors flex flex-col justify-between gap-2"
                    >
                      <div>
                        <span className="pesta-mono text-[9.5px] uppercase tracking-wider text-sky-300 font-semibold">
                          {ind.tema}
                          {ind.periode ? ` · ${ind.periode}` : ""}
                        </span>
                        <p className="text-xs font-bold text-white mt-0.5 line-clamp-2 group-hover:text-sky-200">
                          {ind.nama}
                        </p>
                      </div>
                      <div className="flex items-baseline justify-between gap-2 pt-1 border-t border-white/10">
                        <div className="min-w-0">
                          <span className="pesta-mono text-lg font-extrabold text-white">
                            {formatAngkaResmi(ind.nilai)}
                          </span>
                          {ind.satuan && (
                            <span className="ml-1 text-[10px] text-slate-300">
                              {ind.satuan}
                            </span>
                          )}
                        </div>
                        <ArrowUpRight className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* KARTU RUJUKAN LAYANAN LANGSUNG — HANYA TAMPIL SAAT DIMINTA / DIKLIK AGAR CHAT TETAP LEGA */}
            {adaLayanan && msg.layananTerkait && (
              <div className="space-y-2">
                {!layananTerbuka ? (
                  <button
                    type="button"
                    onClick={() => setLayananTerbuka(true)}
                    className="inline-flex min-h-9 items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#f4f8fd] hover:bg-[#0054a6] text-[#0054a6] hover:text-white border border-[#0054a6]/25 text-xs font-bold transition-colors"
                  >
                    <Compass className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      Lihat {msg.layananTerkait.length} layanan terkait
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 shrink-0" />
                  </button>
                ) : (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <p className="pesta-mono text-[10px] font-bold uppercase tracking-wider text-[#526073] flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-[#0054a6]" />
                        <span>Layanan Resmi Terkait</span>
                      </p>
                      <button
                        type="button"
                        onClick={() => setLayananTerbuka(false)}
                        className="inline-flex min-h-7 items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold text-slate-500 hover:text-[#131c29] hover:bg-slate-100 transition-colors"
                      >
                        <span>Sembunyikan</span>
                        <ChevronUp className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {msg.layananTerkait.map((lay) => {
                        const warnaBadge =
                          lay.kelompok === "pesta"
                            ? "bg-[#0054a6]/10 text-[#0054a6]"
                            : lay.kelompok === "musirawas"
                            ? "bg-[#16794b]/10 text-[#16794b]"
                            : "bg-[#e07a16]/12 text-[#b85d08]";

                        return (
                          <article
                            key={lay.id}
                            className="rounded-2xl bg-[#fafaf8] border border-slate-200/90 p-3.5 flex flex-col justify-between gap-3 hover:border-[#0054a6]/35 transition-colors"
                          >
                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between gap-2">
                                <span
                                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${warnaBadge}`}
                                >
                                  <IkonLayanan
                                    id={lay.ikon}
                                    className="w-3 h-3"
                                  />
                                  <span>{lay.labelKelompok}</span>
                                </span>
                              </div>
                              <h3 className="pesta-display text-sm font-extrabold text-[#131c29] leading-snug">
                                {lay.nama}
                              </h3>
                              <p className="text-xs text-[#526073] leading-relaxed">
                                {lay.ringkas}
                              </p>
                            </div>
                            {renderAksiKartuLayanan(lay)}
                          </article>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
          </m.div>
        )}

        {/* CHIP SARAN LANJUTAN (Hanya tampil pada pesan Sinta terbaru sesudah selesai mengetik) */}
        {pesanTerakhir &&
          tampilkanLampiran &&
          msg.saranLanjutan &&
          msg.saranLanjutan.length > 0 &&
          !sedangBerpikir && (
            <m.div
              initial={kurangiGerak ? false : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: kurangiGerak ? 0 : 0.08 }}
              className="flex flex-wrap gap-1.5 pt-0.5"
            >
              {msg.saranLanjutan.map((saran) => (
                <button
                  key={saran}
                  type="button"
                  onClick={() => onKirimSaran(saran)}
                  className="min-h-10 sm:min-h-8 px-3 py-1.5 rounded-full bg-white hover:bg-[#0054a6] text-[#0054a6] hover:text-white border border-[#0054a6]/28 text-xs font-semibold transition-colors text-left"
                >
                  {saran}
                </button>
              ))}
            </m.div>
          )}
      </div>
    </m.div>
  );
}
