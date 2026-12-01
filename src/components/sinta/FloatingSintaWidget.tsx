"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  Compass,
  ExternalLink,
  FastForward,
  Maximize2,
  MessageCircle,
  RotateCcw,
  Send,
  X,
} from "lucide-react";
import {
  POSE_SINTA_RUANG,
  type LayananSintaItem,
  type PoseSintaId,
} from "@/lib/sinta-ui/katalog-layanan";
import { useKetikSinta } from "@/lib/sinta-ui/ketik-bertahap";
import {
  buatBalasanPanduanSinta,
  type IndikatorSintaRingkas,
  type SintaChatMessage,
} from "@/lib/sinta-ui/panduan-ruang";
import { useKurangiGerak } from "@/lib/use-kurangi-gerak";

export interface FloatingSintaWidgetProps {
  katalogIndikator: IndikatorSintaRingkas[];
  tampilDashboard: boolean;
  tampilSinta?: boolean;
  tahunSkd: number;
  pengaturan: {
    jamLayanan: string;
    alamat: string;
    email: string;
    telepon: string;
  };
  onOpenVidcon?: () => void;
  onOpenPermintaanData?: () => void;
  onOpenPengaduan?: () => void;
}

const SARAN_MINI = [
  "Lihat data penduduk & kemiskinan",
  "Cara daftar ViDCon gratis",
  "Ajukan permintaan data khusus",
  "Jam layanan & kontak PST",
] as const;

const formatAngkaResmi = (nilai: string) => {
  const num = Number(nilai);
  if (Number.isNaN(num)) return nilai;
  return new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 }).format(num);
};

function KartuLayananMini({
  item,
  onBukaModal,
}: {
  item: LayananSintaItem;
  onBukaModal: (modal: "vidcon" | "permintaan-data" | "pengaduan") => void;
}) {
  if (item.aksi.jenis === "modal") {
    const target = item.aksi.modal;
    return (
      <button
        type="button"
        onClick={() => onBukaModal(target)}
        className="w-full text-left rounded-xl border border-slate-200 bg-white hover:border-[#0054a6]/50 px-3 py-2 transition-colors flex items-center justify-between gap-2"
      >
        <div className="min-w-0">
          <p className="text-xs font-bold text-slate-900 truncate">{item.nama}</p>
          <p className="text-[10.5px] text-slate-500 truncate">{item.subjudul}</p>
        </div>
        <ArrowRight className="w-3.5 h-3.5 text-[#0054a6] shrink-0" />
      </button>
    );
  }
  if (item.aksi.jenis === "internal") {
    return (
      <Link
        href={item.aksi.href}
        className="w-full rounded-xl border border-slate-200 bg-white hover:border-[#0054a6]/50 px-3 py-2 transition-colors flex items-center justify-between gap-2"
      >
        <div className="min-w-0">
          <p className="text-xs font-bold text-slate-900 truncate">{item.nama}</p>
          <p className="text-[10.5px] text-slate-500 truncate">{item.subjudul}</p>
        </div>
        <ArrowUpRight className="w-3.5 h-3.5 text-[#0054a6] shrink-0" />
      </Link>
    );
  }
  return (
    <a
      href={item.aksi.href}
      target="_blank"
      rel="noopener noreferrer"
      className="w-full rounded-xl border border-slate-200 bg-white hover:border-[#0054a6]/50 px-3 py-2 transition-colors flex items-center justify-between gap-2"
    >
      <div className="min-w-0">
        <p className="text-xs font-bold text-slate-900 truncate">{item.nama}</p>
        <p className="text-[10.5px] text-slate-500 truncate">{item.subjudul}</p>
      </div>
      <ExternalLink className="w-3.5 h-3.5 text-[#0054a6] shrink-0" />
    </a>
  );
}

function PesanSintaMini({
  msg,
  aktifKetik,
  kurangiGerak,
  onBukaModal,
  onKirimSaran,
  terakhir,
}: {
  msg: SintaChatMessage;
  aktifKetik?: ReturnType<typeof useKetikSinta>;
  kurangiGerak: boolean;
  onBukaModal: (modal: "vidcon" | "permintaan-data" | "pengaduan") => void;
  onKirimSaran: (teks: string) => void;
  terakhir: boolean;
}) {
  const [layananTerbuka, setLayananTerbuka] = useState(
    Boolean(msg.tampilkanLayananLangsung)
  );

  const sedangKetik = Boolean(aktifKetik?.sedangBerjalan);
  const teksTampil = aktifKetik ? aktifKetik.teksTampil : msg.teks;
  const tahap = aktifKetik ? aktifKetik.tahap : "selesai";
  const paragraf = teksTampil.split(/\n\n+/).filter(Boolean);

  return (
    <div className="space-y-2">
      <div className="rounded-2xl rounded-tl-sm bg-[#f4f8fd] border border-[#0054a6]/15 px-3.5 py-2.5 space-y-2 text-xs text-slate-700 leading-relaxed">
        <div className="flex items-center justify-between gap-2">
          <span className="font-extrabold text-[11px] text-[#0054a6]">
            {sedangKetik ? "Sinta sedang menjawab..." : "Sinta · PST Digital"}
          </span>
          {sedangKetik && aktifKetik && (
            <button
              type="button"
              onClick={aktifKetik.percepatSekarang}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#0054a6]/10 hover:bg-[#0054a6] text-[#0054a6] hover:text-white text-[10px] font-bold transition-colors"
            >
              <FastForward className="w-2.5 h-2.5" />
              <span>Tampilkan</span>
            </button>
          )}
        </div>

        <div className="space-y-1.5">
          {paragraf.map((p, idx) => (
            <p key={`${msg.id}-mp-${idx}`}>
              {p}
              {idx === paragraf.length - 1 && tahap === "teks" && !kurangiGerak && (
                <span
                  aria-hidden="true"
                  className="inline-block w-1.5 h-3 align-middle ml-0.5 bg-[#0054a6] rounded-xs animate-pulse"
                />
              )}
            </p>
          ))}
        </div>
      </div>

      {/* Indikator resmi ringkas bila relevan */}
      {tahap === "selesai" && msg.indikatorTerkait && msg.indikatorTerkait.length > 0 && (
        <div className="grid grid-cols-2 gap-1.5">
          {msg.indikatorTerkait.slice(0, 2).map((ind) => (
            <Link
              key={ind.slug}
              href={`/dashboard?dataset=${encodeURIComponent(ind.slug)}`}
              className="rounded-xl bg-[#141f2e] hover:bg-[#0d1826] p-2.5 text-white transition-colors"
            >
              <p className="text-[10px] text-sky-300 font-semibold truncate">
                {ind.nama}
              </p>
              <p className="font-mono text-sm font-extrabold mt-0.5">
                {formatAngkaResmi(ind.nilai)}{" "}
                <span className="text-[10px] font-normal text-slate-300">
                  {ind.satuan ?? ""}
                </span>
              </p>
            </Link>
          ))}
        </div>
      )}

      {/* Layanan terkait on-demand */}
      {tahap === "selesai" && msg.layananTerkait && msg.layananTerkait.length > 0 && (
        <div className="space-y-1.5">
          {!layananTerbuka ? (
            <button
              type="button"
              onClick={() => setLayananTerbuka(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white hover:bg-[#0054a6] text-[#0054a6] hover:text-white border border-[#0054a6]/25 text-[11px] font-bold transition-colors"
            >
              <Compass className="w-3 h-3" />
              <span>Lihat {msg.layananTerkait.length} layanan terkait</span>
              <ChevronDown className="w-3 h-3" />
            </button>
          ) : (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Layanan Terkait
                </span>
                <button
                  type="button"
                  onClick={() => setLayananTerbuka(false)}
                  className="inline-flex items-center gap-0.5 text-[10.5px] font-semibold text-slate-500 hover:text-slate-800"
                >
                  <span>Sembunyikan</span>
                  <ChevronUp className="w-3 h-3" />
                </button>
              </div>
              <div className="space-y-1.5">
                {msg.layananTerkait.slice(0, 3).map((lay) => (
                  <KartuLayananMini
                    key={lay.id}
                    item={lay}
                    onBukaModal={onBukaModal}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {terakhir && tahap === "selesai" && msg.saranLanjutan && msg.saranLanjutan.length > 0 && (
        <div className="flex flex-wrap gap-1 pt-0.5">
          {msg.saranLanjutan.slice(0, 2).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => onKirimSaran(s)}
              className="px-2.5 py-1 rounded-full bg-white hover:bg-[#0054a6] text-[#0054a6] hover:text-white border border-[#0054a6]/25 text-[10.5px] font-semibold transition-colors text-left"
            >
              {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * Widget chatbot ringkas Sinta di pojok kanan bawah halaman depan PeSTa.
 * Terhubung ke layanan resmi, indikator terverifikasi, dan halaman penuh /sinta.
 */
export default function FloatingSintaWidget({
  katalogIndikator,
  tampilDashboard,
  tampilSinta = true,
  tahunSkd,
  pengaturan,
  onOpenVidcon,
  onOpenPermintaanData,
  onOpenPengaduan,
}: FloatingSintaWidgetProps) {
  const kurangiGerak = useKurangiGerak();
  const [terbuka, setTerbuka] = useState(false);
  const [pesan, setPesan] = useState<SintaChatMessage[]>([]);
  const [idAktifKetik, setIdAktifKetik] = useState<string | null>(null);
  const [inputTeks, setInputTeks] = useState("");
  const [sedangBerpikir, setSedangBerpikir] = useState(false);
  const [poseAktif, setPoseAktif] = useState<PoseSintaId>("sapa");

  const counterRef = useRef(1);
  const timerRef = useRef<number | null>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const pesanAktif = useMemo(
    () => (idAktifKetik ? pesan.find((m) => m.id === idAktifKetik) ?? null : null),
    [pesan, idAktifKetik]
  );

  const ketikAktif = useKetikSinta({
    idKunci: pesanAktif?.id ?? "mini-idle",
    teks: pesanAktif?.teks ?? "",
    poinRingkas: undefined,
    kurangiGerak,
    aktif: Boolean(pesanAktif),
  });

  const fokusInputDesktop = useCallback(() => {
    if (typeof window === "undefined") return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    inputRef.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  // Tutup popover dengan Escape
  useEffect(() => {
    if (!terbuka) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setTerbuka(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [terbuka]);

  // Auto-fokus input saat dibuka atau selesai menjawab (desktop)
  useEffect(() => {
    if (!terbuka || sedangBerpikir) return;
    const t = window.setTimeout(fokusInputDesktop, 40);
    return () => window.clearTimeout(t);
  }, [terbuka, sedangBerpikir, ketikAktif.sedangBerjalan, fokusInputDesktop]);

  // Gulir halus ke bawah setiap ada update pesan
  useEffect(() => {
    const el = logRef.current;
    if (!el || !terbuka) return;
    el.scrollTop = el.scrollHeight;
  }, [terbuka, pesan.length, sedangBerpikir, ketikAktif.teksTampil.length, ketikAktif.tahap]);

  const bukaModal = (modal: "vidcon" | "permintaan-data" | "pengaduan") => {
    setTerbuka(false);
    if (modal === "vidcon" && onOpenVidcon) onOpenVidcon();
    else if (modal === "permintaan-data" && onOpenPermintaanData) onOpenPermintaanData();
    else if (modal === "pengaduan" && onOpenPengaduan) onOpenPengaduan();
  };

  const kirimPesan = (mentah: string) => {
    const teks = mentah.trim();
    if (!teks || sedangBerpikir) return;

    setIdAktifKetik(null);
    const layananTerakhir = [...pesan]
      .reverse()
      .find((m) => m.pengirim === "sinta" && m.layananTerkait && m.layananTerkait.length > 0)
      ?.layananTerkait;

    const idUser = `mini-u-${counterRef.current++}`;
    setPesan((lama) => [
      ...lama,
      { id: idUser, pengirim: "pengguna", waktuLabel: "Sekarang", teks },
    ]);
    setInputTeks("");
    setSedangBerpikir(true);
    setPoseAktif("tanya");
    fokusInputDesktop();

    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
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

      const idSinta = `mini-s-${counterRef.current++}`;
      setPesan((lama) => [
        ...lama,
        {
          id: idSinta,
          pengirim: "sinta",
          waktuLabel: "Sekarang",
          teks: balasan.teks,
          pose: balasan.pose,
          layananTerkait: balasan.layananTerkait,
          tampilkanLayananLangsung: balasan.tampilkanLayananLangsung,
          indikatorTerkait: balasan.indikatorTerkait,
          saranLanjutan: balasan.saranLanjutan,
        },
      ]);
      setPoseAktif(balasan.pose);
      setSedangBerpikir(false);
      setIdAktifKetik(idSinta);
    }, kurangiGerak ? 20 : 320);
  };

  const padaSubmit = (e: FormEvent) => {
    e.preventDefault();
    kirimPesan(inputTeks);
  };

  const resetMini = () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setSedangBerpikir(false);
    setIdAktifKetik(null);
    setPesan([]);
    setInputTeks("");
    setPoseAktif("sapa");
    fokusInputDesktop();
  };

  const poseSaatIni: PoseSintaId =
    inputTeks.trim().length > 0 && !sedangBerpikir && !ketikAktif.sedangBerjalan
      ? "headset"
      : poseAktif;
  const infoPose = POSE_SINTA_RUANG[poseSaatIni] ?? POSE_SINTA_RUANG.sapa;

  return (
    <>
      {/* POPOVER CHATBOT RINGKAS SINTA DI KANAN BAWAH */}
      {terbuka && (
        <div
          role="dialog"
          aria-label="Chatbot ringkas Sinta AI"
          className="fixed bottom-20 right-4 sm:right-5 z-50 w-[calc(100vw-2rem)] sm:w-[375px] h-[min(510px,74dvh)] rounded-3xl bg-white border border-slate-200/90 shadow-[0_24px_64px_-20px_rgba(19,28,41,0.34)] flex flex-col overflow-hidden"
        >
          {/* Header Sinta */}
          <div className="shrink-0 bg-[#141f2e] text-white px-4 py-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="relative w-10 h-10 rounded-2xl bg-[#eef5fc] border border-white/20 overflow-hidden shrink-0">
                <Image
                  src={infoPose.src}
                  alt="Sinta AI"
                  fill
                  sizes="40px"
                  className="object-contain object-top scale-110 pt-0.5"
                />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-extrabold leading-tight truncate">
                  Sinta · Asisten PST
                </p>
                <p className="text-[11px] text-emerald-300 font-semibold flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  <span>Siaga 24/7 · Nol Rupiah</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {pesan.length > 0 && (
                <button
                  type="button"
                  onClick={resetMini}
                  title="Mulai ulang chat"
                  aria-label="Mulai ulang percakapan Sinta"
                  className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              )}
              {tampilSinta && (
                <Link
                  href="/sinta"
                  title="Buka Ruang Sinta penuh"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-[#0054a6] text-white text-[11px] font-bold transition-colors"
                >
                  <Maximize2 className="w-3 h-3" />
                  <span className="hidden sm:inline">Penuh</span>
                </Link>
              )}
              <button
                type="button"
                onClick={() => setTerbuka(false)}
                aria-label="Tutup chatbot Sinta"
                className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Log Percakapan Mini (data-lenis-prevent mencegah scroll bertabrakan dengan Lenis) */}
          <div
            ref={logRef}
            data-lenis-prevent
            className="flex-1 min-h-0 overflow-y-auto px-3.5 py-3.5 space-y-3 bg-[#fafaf8]"
          >
            {pesan.length === 0 ? (
              <div className="space-y-3">
                <div className="rounded-2xl rounded-tl-sm bg-[#f4f8fd] border border-[#0054a6]/15 px-3.5 py-3 text-xs text-slate-700 leading-relaxed">
                  Halo! Saya Sinta, petugas layanan virtual BPS Kabupaten Musi
                  Rawas. Pilih pertanyaan cepat di bawah atau tulis langsung
                  kebutuhan Anda ya.
                </div>

                <div className="space-y-1.5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-0.5">
                    Bantuan Cepat
                  </p>
                  <div className="flex flex-col gap-1.5">
                    {SARAN_MINI.map((saran) => (
                      <button
                        key={saran}
                        type="button"
                        onClick={() => kirimPesan(saran)}
                        className="w-full text-left px-3 py-2 rounded-xl bg-white hover:bg-[#0054a6] text-slate-700 hover:text-white border border-slate-200/90 text-xs font-semibold transition-colors flex items-center justify-between gap-2"
                      >
                        <span>{saran}</span>
                        <ArrowRight className="w-3.5 h-3.5 shrink-0 opacity-60" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              pesan.map((msg, idx) => {
                if (msg.pengirim === "pengguna") {
                  return (
                    <div key={msg.id} className="flex justify-end">
                      <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-[#141f2e] text-white px-3.5 py-2 text-xs leading-relaxed">
                        {msg.teks}
                      </div>
                    </div>
                  );
                }
                return (
                  <PesanSintaMini
                    key={msg.id}
                    msg={msg}
                    aktifKetik={msg.id === idAktifKetik ? ketikAktif : undefined}
                    kurangiGerak={kurangiGerak}
                    onBukaModal={bukaModal}
                    onKirimSaran={kirimPesan}
                    terakhir={idx === pesan.length - 1}
                  />
                );
              })
            )}

            {sedangBerpikir && (
              <div className="inline-flex items-center gap-2 rounded-2xl rounded-tl-sm bg-[#f4f8fd] border border-[#0054a6]/15 px-3.5 py-2 text-[11px] font-semibold text-[#0054a6]">
                <span>Sinta sedang menyusun jawaban</span>
                <span className="inline-flex gap-0.5" aria-hidden="true">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#0054a6] animate-bounce" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#16794b] animate-bounce [animation-delay:120ms]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#e07a16] animate-bounce [animation-delay:240ms]" />
                </span>
              </div>
            )}
          </div>

          {/* Input Chat Ringkas */}
          <form
            onSubmit={padaSubmit}
            className="shrink-0 border-t border-slate-200/80 bg-white p-2.5 flex items-center gap-2"
          >
            <label htmlFor="sinta-mini-input" className="sr-only">
              Tulis pesan untuk Sinta
            </label>
            <input
              ref={inputRef}
              id="sinta-mini-input"
              type="text"
              value={inputTeks}
              onChange={(e) => setInputTeks(e.target.value)}
              placeholder="Tanya Sinta..."
              className="flex-1 min-w-0 min-h-10 px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0054a6]"
            />
            <button
              type="submit"
              disabled={sedangBerpikir || !inputTeks.trim()}
              aria-label="Kirim pesan"
              className="min-h-10 min-w-10 px-3 rounded-xl bg-[#0054a6] hover:bg-[#004080] disabled:bg-slate-300 text-white inline-flex items-center justify-center transition-colors shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}

      {/* TOMBOL PELUNCUR CHATBOT SINTA DI KANAN BAWAH */}
      <div className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-40">
        <button
          type="button"
          onClick={() => setTerbuka((v) => !v)}
          aria-expanded={terbuka}
          aria-label={terbuka ? "Tutup chatbot Sinta" : "Buka chatbot Sinta"}
          title="Tanya Sinta (Asisten PST Digital)"
          className="group relative flex items-center gap-2.5 p-2 sm:pl-2 sm:pr-4 rounded-full bg-[#0054a6] hover:bg-[#004080] text-white shadow-2xl shadow-[#0054a6]/35 ring-4 ring-[#0054a6]/20 transition-transform duration-150 hover:scale-[1.04] active:scale-95"
        >
          <span className="relative w-8 h-8 rounded-full bg-[#eef5fc] border border-white/60 overflow-hidden shrink-0 flex items-center justify-center">
            {terbuka ? (
              <X className="w-4 h-4 text-[#0054a6]" />
            ) : (
              <Image
                src={POSE_SINTA_RUANG.sapa.src}
                alt="Sinta AI"
                fill
                sizes="32px"
                className="object-contain object-top scale-110 pt-0.5"
              />
            )}
          </span>
          <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-extrabold">
            <MessageCircle className="w-3.5 h-3.5" />
            <span>{terbuka ? "Tutup Chat" : "Tanya Sinta"}</span>
          </span>
          {!terbuka && (
            <span
              aria-hidden="true"
              className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-400 border-2 border-white"
            />
          )}
        </button>
      </div>
    </>
  );
}
