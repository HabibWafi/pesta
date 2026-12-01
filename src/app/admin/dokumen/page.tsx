"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileText,
  ListTree,
  Loader2,
  Printer,
  Search,
  Workflow,
} from "lucide-react";
import { toast } from "sonner";
import MarkdownDokumenViewer from "@/components/admin/MarkdownDokumenViewer";

interface ItemDaftarIsi {
  level: 2 | 3;
  teks: string;
  anchor: string;
}

interface RingkasanDokumen {
  id: string;
  namaBerkas: string;
  judul: string;
  kategori: string;
  urutan: number;
  versi: string;
  status: string;
  terakhirDiperbarui: string;
  ringkasan: string;
  ukuranByte: number;
  jumlahDiagram: number;
}

interface DetailDokumen extends RingkasanDokumen {
  konten: string;
  daftarIsi: ItemDaftarIsi[];
}

function formatUkuranKb(byte: number): string {
  const kb = Math.max(0.1, byte / 1024);
  return `${kb.toFixed(1).replace(".", ",")} KB`;
}

export default function AdminDokumenPage() {
  const [daftar, setDaftar] = useState<RingkasanDokumen[]>([]);
  const [idAktif, setIdAktif] = useState<string | null>(null);
  const [dokumen, setDokumen] = useState<DetailDokumen | null>(null);
  const [memuatDaftar, setMemuatDaftar] = useState(true);
  const [memuatDetail, setMemuatDetail] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);

  const [kataCari, setKataCari] = useState("");
  const [kategoriAktif, setKategoriAktif] = useState("Semua");
  const [tersalinMd, setTersalinMd] = useState(false);

  const kontenRef = useRef<HTMLDivElement>(null);

  const muatDetail = useCallback(async (idTarget: string) => {
    setIdAktif(idTarget);
    setMemuatDetail(true);
    setGalat(null);
    try {
      const res = await fetch(
        `/api/admin/dokumen?id=${encodeURIComponent(idTarget)}`,
        { cache: "no-store" }
      );
      const data = (await res.json()) as {
        success?: boolean;
        dokumen?: DetailDokumen;
        message?: string;
      };
      if (!res.ok || !data.success || !data.dokumen) {
        setGalat(data.message ?? "Gagal memuat isi dokumen.");
        return;
      }
      setDokumen(data.dokumen);
      setIdAktif(data.dokumen.id);
      kontenRef.current?.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setGalat("Terjadi gangguan jaringan saat memuat dokumen.");
    } finally {
      setMemuatDetail(false);
    }
  }, []);

  // Muat daftar dokumen saat halaman dibuka
  useEffect(() => {
    let aktif = true;
    fetch("/api/admin/dokumen", { cache: "no-store" })
      .then(async (res) => {
        const data = (await res.json()) as {
          success?: boolean;
          daftar?: RingkasanDokumen[];
          message?: string;
        };
        if (!aktif) return;
        if (!res.ok || !data.success || !data.daftar) {
          setGalat(data.message ?? "Gagal mengambil daftar dokumentasi.");
          setMemuatDaftar(false);
          return;
        }
        setDaftar(data.daftar);
        setMemuatDaftar(false);
        if (data.daftar.length > 0) {
          void muatDetail(data.daftar[0].id);
        }
      })
      .catch(() => {
        if (!aktif) return;
        setGalat("Gagal menghubungi API dokumentasi.");
        setMemuatDaftar(false);
      });

    return () => {
      aktif = false;
    };
  }, [muatDetail]);

  const daftarKategori = useMemo(() => {
    const unik = Array.from(new Set(daftar.map((d) => d.kategori)));
    return ["Semua", ...unik];
  }, [daftar]);

  const daftarTersaring = useMemo(() => {
    const q = kataCari.trim().toLowerCase();
    return daftar.filter((d) => {
      const cocokKategori =
        kategoriAktif === "Semua" || d.kategori === kategoriAktif;
      if (!cocokKategori) return false;
      if (!q) return true;
      return `${d.judul} ${d.ringkasan} ${d.kategori} ${d.namaBerkas}`
        .toLowerCase()
        .includes(q);
    });
  }, [daftar, kataCari, kategoriAktif]);

  const totalDiagramSemua = useMemo(
    () => daftar.reduce((acc, item) => acc + item.jumlahDiagram, 0),
    [daftar]
  );

  const indeksSekarang = useMemo(
    () => daftar.findIndex((d) => d.id === idAktif),
    [daftar, idAktif]
  );
  const dokSebelumnya = indeksSekarang > 0 ? daftar[indeksSekarang - 1] : null;
  const dokBerikutnya =
    indeksSekarang >= 0 && indeksSekarang < daftar.length - 1
      ? daftar[indeksSekarang + 1]
      : null;

  const salinMarkdown = async () => {
    if (!dokumen) return;
    try {
      await navigator.clipboard.writeText(dokumen.konten);
      setTersalinMd(true);
      toast.success(`Isi ${dokumen.namaBerkas} berhasil disalin.`);
      window.setTimeout(() => setTersalinMd(false), 1800);
    } catch {
      toast.error("Tidak dapat menyalin ke clipboard.");
    }
  };

  const lompatKeBagian = (anchor: string) => {
    const el = document.getElementById(anchor);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="admin-dokumen-root space-y-5">
      {/* RINGKASAN ATAS & FILTER PENCARIAN */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-2xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#0054a6]/10 text-[#0054a6] flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900 leading-snug">
                Arsip Perancangan &amp; Implementasi PeSTa
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                Pratinjau langsung berkas Markdown dan diagram arsitektur dari
                folder{" "}
                <code className="px-1.5 py-0.5 rounded bg-slate-100 font-mono text-[11px] text-[#0054a6]">
                  doc/
                </code>{" "}
                ({daftar.length} dokumen · {totalDiagramSemua} diagram Mermaid).
              </p>
            </div>
          </div>

          {/* Kotak Pencarian Dokumen */}
          <div className="relative w-full lg:w-72 shrink-0">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={kataCari}
              onChange={(e) => setKataCari(e.target.value)}
              placeholder="Cari judul, topik, atau berkas..."
              aria-label="Cari dokumen sistem"
              className="w-full min-h-10 pl-9 pr-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0054a6]"
            />
          </div>
        </div>

        {/* Chip Kategori */}
        <div className="flex flex-wrap items-center gap-1.5">
          {daftarKategori.map((kat) => {
            const aktif = kat === kategoriAktif;
            return (
              <button
                key={kat}
                type="button"
                onClick={() => setKategoriAktif(kat)}
                className={`min-h-8 px-3 py-1 rounded-full text-xs font-bold transition-colors ${
                  aktif
                    ? "bg-[#0054a6] text-white shadow-2xs"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200/80 dark:hover:bg-slate-700"
                }`}
              >
                {kat}
              </button>
            );
          })}
        </div>
      </div>

      {/* GRID UTAMA: DAFTAR BERKAS (KIRI) + PRATINJAU DOKUMEN (KANAN) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* KOLOM KIRI: DAFTAR BERKAS doc/*.md */}
        <aside
          aria-label="Daftar dokumen sistem PeSTa"
          className="lg:col-span-4 xl:col-span-3 space-y-2 lg:sticky lg:top-20"
        >
          {memuatDaftar ? (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex items-center justify-center gap-2 text-xs text-slate-500">
              <Loader2 className="w-4 h-4 animate-spin text-[#0054a6]" />
              <span>Memuat daftar dokumen...</span>
            </div>
          ) : daftarTersaring.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 text-center text-xs text-slate-500">
              Tidak ada dokumen yang cocok dengan pencarian Anda.
            </div>
          ) : (
            daftarTersaring.map((item) => {
              const dipilih = item.id === idAktif;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => void muatDetail(item.id)}
                  className={`w-full text-left rounded-2xl border p-3.5 transition-all space-y-1.5 ${
                    dipilih
                      ? "bg-[#141f2e] text-white border-[#0054a6] shadow-md"
                      : "bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800 hover:border-[#0054a6]/45 text-slate-900"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        dipilih
                          ? "bg-white/15 text-sky-200"
                          : "bg-[#0054a6]/10 text-[#0054a6] dark:bg-sky-500/15 dark:text-sky-300"
                      }`}
                    >
                      <span>{String(item.urutan).padStart(2, "0")}</span>
                      <span>·</span>
                      <span>{item.kategori}</span>
                    </span>
                    <span
                      className={`font-mono text-[10px] font-semibold ${
                        dipilih ? "text-emerald-300" : "text-slate-400"
                      }`}
                    >
                      {item.versi}
                    </span>
                  </div>

                  <p className="text-xs sm:text-[13px] font-extrabold leading-snug line-clamp-2">
                    {item.judul}
                  </p>

                  <div
                    className={`flex items-center justify-between gap-2 pt-1 text-[10.5px] ${
                      dipilih ? "text-slate-300" : "text-slate-500 dark:text-slate-400"
                    }`}
                  >
                    <span className="font-mono truncate">{item.namaBerkas}</span>
                    <span className="inline-flex items-center gap-1 shrink-0 font-semibold">
                      <Workflow className="w-3 h-3" />
                      <span>{item.jumlahDiagram}</span>
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </aside>

        {/* KOLOM KANAN: PRATINJAU PENUH DOKUMEN & DIAGRAM */}
        <section
          ref={kontenRef}
          aria-label="Pratinjau dokumen aktif"
          className="lg:col-span-8 xl:col-span-9 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs overflow-hidden min-w-0"
        >
          {galat ? (
            <div className="p-8 text-center space-y-2">
              <p className="text-sm font-bold text-rose-600 dark:text-rose-400">
                {galat}
              </p>
              <p className="text-xs text-slate-500">
                Pastikan berkas Markdown tersedia di folder <code>doc/</code>.
              </p>
            </div>
          ) : memuatDetail || !dokumen ? (
            <div className="p-12 flex items-center justify-center gap-2.5 text-sm text-slate-500">
              <Loader2 className="w-5 h-5 animate-spin text-[#0054a6]" />
              <span>Memuat pratinjau dokumen...</span>
            </div>
          ) : (
            <>
              {/* Bar Metadata & Aksi Dokumen */}
              <div className="px-5 sm:px-7 py-4 border-b border-slate-200/80 bg-slate-50 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#16794b]/12 text-[#16794b] dark:text-emerald-300 font-bold">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{dokumen.status}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-slate-600 dark:text-slate-300 font-semibold">
                      <FileText className="w-3 h-3 text-[#0054a6] dark:text-sky-400" />
                      <span>doc/{dokumen.namaBerkas}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                      <Calendar className="w-3 h-3" />
                      <span>{dokumen.terakhirDiperbarui}</span>
                    </span>
                    <span className="text-slate-400">·</span>
                    <span className="text-slate-500 dark:text-slate-400 font-mono">
                      {formatUkuranKb(dokumen.ukuranByte)} ·{" "}
                      {dokumen.jumlahDiagram} diagram
                    </span>
                  </div>

                  {/* Tombol Aksi: Salin, Unduh .md, Cetak */}
                  <div className="flex items-center gap-1.5 print:hidden">
                    <button
                      type="button"
                      onClick={salinMarkdown}
                      className="inline-flex min-h-9 items-center gap-1.5 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 transition-colors"
                    >
                      {tersalinMd ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#16794b]" />
                          <span className="text-[#16794b] dark:text-emerald-400">
                            Tersalin
                          </span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">Salin MD</span>
                        </>
                      )}
                    </button>

                    <a
                      href={`/api/admin/dokumen?id=${encodeURIComponent(
                        dokumen.id
                      )}&unduh=1`}
                      className="inline-flex min-h-9 items-center gap-1.5 px-3 rounded-xl bg-[#0054a6] hover:bg-[#004080] text-white text-xs font-bold transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Unduh .md</span>
                    </a>

                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex min-h-9 items-center gap-1.5 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 transition-colors"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Cetak</span>
                    </button>
                  </div>
                </div>

                {/* Bar Lompat Cepat Daftar Isi */}
                {dokumen.daftarIsi.length > 0 && (
                  <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800/80 flex items-center gap-2 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                    <span className="inline-flex items-center gap-1 text-[10.5px] font-extrabold uppercase tracking-wider text-slate-400 shrink-0">
                      <ListTree className="w-3.5 h-3.5" />
                      <span>Bagian:</span>
                    </span>
                    {dokumen.daftarIsi
                      .filter((it) => it.level === 2)
                      .map((it) => (
                        <button
                          key={it.anchor}
                          type="button"
                          onClick={() => lompatKeBagian(it.anchor)}
                          className="shrink-0 px-2.5 py-1 rounded-full bg-white dark:bg-slate-800 hover:bg-[#0054a6] text-slate-600 dark:text-slate-300 hover:text-white border border-slate-200 dark:border-slate-700 text-[11px] font-semibold transition-colors"
                        >
                          {it.teks}
                        </button>
                      ))}
                  </div>
                )}
              </div>

              {/* Isi Markdown & Diagram Terender */}
              <div className="px-5 sm:px-8 py-6 sm:py-7">
                <MarkdownDokumenViewer
                  konten={dokumen.konten}
                  onPilihDokumen={(target) => void muatDetail(target)}
                />
              </div>

              {/* Navigasi Dokumen Sebelumnya / Berikutnya */}
              <div className="px-5 sm:px-8 py-4 border-t border-slate-200/80 bg-slate-50 flex flex-wrap items-center justify-between gap-3 print:hidden">
                {dokSebelumnya ? (
                  <button
                    type="button"
                    onClick={() => void muatDetail(dokSebelumnya.id)}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-[#0054a6] text-left transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4 text-[#0054a6] shrink-0" />
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">
                        Sebelumnya
                      </p>
                      <p className="text-xs font-bold text-slate-900 line-clamp-1">
                        {dokSebelumnya.judul}
                      </p>
                    </div>
                  </button>
                ) : (
                  <span />
                )}

                {dokBerikutnya && (
                  <button
                    type="button"
                    onClick={() => void muatDetail(dokBerikutnya.id)}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-[#0054a6] text-right transition-colors ml-auto"
                  >
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">
                        Berikutnya
                      </p>
                      <p className="text-xs font-bold text-slate-900 line-clamp-1">
                        {dokBerikutnya.judul}
                      </p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#0054a6] shrink-0" />
                  </button>
                )}
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
