"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, m } from "framer-motion";
import {
  ArrowRight,
  Award,
  Building2,
  Code2,
  Compass,
  ExternalLink,
  FileCheck2,
  FileSpreadsheet,
  FlaskConical,
  Globe,
  LayoutDashboard,
  Library,
  Map,
  MapPin,
  MessageCircle,
  Search,
  ShieldAlert,
  Video,
  X,
} from "lucide-react";
import type {
  IkonLayananId,
  KelompokLayanan,
  LayananSintaItem,
} from "@/lib/sinta-ui/katalog-layanan";
import { useKurangiGerak } from "@/lib/use-kurangi-gerak";

export function IkonLayanan({
  id,
  className = "w-4 h-4",
}: {
  id: IkonLayananId;
  className?: string;
}) {
  switch (id) {
    case "video":
      return <Video className={className} />;
    case "file-spreadsheet":
      return <FileSpreadsheet className={className} />;
    case "dashboard":
      return <LayoutDashboard className={className} />;
    case "shield-alert":
      return <ShieldAlert className={className} />;
    case "message-circle":
      return <MessageCircle className={className} />;
    case "globe":
      return <Globe className={className} />;
    case "map-pin":
      return <MapPin className={className} />;
    case "file-check":
      return <FileCheck2 className={className} />;
    case "award":
      return <Award className={className} />;
    case "map":
      return <Map className={className} />;
    case "library":
      return <Library className={className} />;
    case "flask":
      return <FlaskConical className={className} />;
    case "code":
      return <Code2 className={className} />;
    case "building":
      return <Building2 className={className} />;
  }
}

interface SintaDirektoriDrawerProps {
  terbuka: boolean;
  tabAwal: KelompokLayanan | "semua";
  daftarLayanan: LayananSintaItem[];
  onTutup: () => void;
  onBukaModal: (modal: "vidcon" | "permintaan-data" | "pengaduan") => void;
  onTanyaLayanan: (layanan: LayananSintaItem) => void;
}

const TAB_KELOMPOK: { id: KelompokLayanan | "semua"; label: string }[] = [
  { id: "semua", label: "Semua" },
  { id: "pesta", label: "Web PeSTa" },
  { id: "musirawas", label: "BPS Musi Rawas" },
  { id: "pusat", label: "BPS Pusat RI" },
];

/**
 * Panel laci Direktori Layanan Terpadu — menampilkan seluruh layanan
 * PeSTa, BPS Kabupaten Musi Rawas, dan BPS RI Pusat yang dapat dibuka langsung
 * atau ditanyakan lebih lanjut kepada Sinta AI.
 */
export default function SintaDirektoriDrawer({
  terbuka,
  tabAwal,
  daftarLayanan,
  onTutup,
  onBukaModal,
  onTanyaLayanan,
}: SintaDirektoriDrawerProps) {
  const kurangiGerak = useKurangiGerak();
  const [tabAktif, setTabAktif] = useState<KelompokLayanan | "semua">(tabAwal);
  const [cari, setCari] = useState("");

  // Tutup dengan Escape
  useEffect(() => {
    if (!terbuka) return;
    const padaTombol = (e: KeyboardEvent) => {
      if (e.key === "Escape") onTutup();
    };
    window.addEventListener("keydown", padaTombol);
    return () => window.removeEventListener("keydown", padaTombol);
  }, [terbuka, onTutup]);

  const tersaring = daftarLayanan.filter((item) => {
    const cocokTab = tabAktif === "semua" || item.kelompok === tabAktif;
    const q = cari.trim().toLowerCase();
    const cocokCari =
      !q ||
      `${item.nama} ${item.subjudul} ${item.ringkas} ${item.labelKelompok}`
        .toLowerCase()
        .includes(q);
    return cocokTab && cocokCari;
  });

  return (
    <AnimatePresence>
      {terbuka && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Direktori Layanan PST Digital BPS"
        >
          {/* Backdrop */}
          <m.div
            initial={kurangiGerak ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={kurangiGerak ? undefined : { opacity: 0 }}
            onClick={onTutup}
            className="fixed inset-0 bg-[#131c29]/45 backdrop-blur-xs"
            aria-hidden="true"
          />

          {/* Panel Kanan */}
          <m.div
            initial={kurangiGerak ? false : { x: "100%" }}
            animate={{ x: 0 }}
            exit={kurangiGerak ? undefined : { x: "100%" }}
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-[30rem] h-full bg-[#f6f6f2] shadow-2xl border-l border-slate-200 flex flex-col"
          >
            {/* Header Laci */}
            <div className="px-5 py-4 bg-[#141f2e] text-white flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
                  <Compass className="w-4 h-4 text-sky-300" />
                </div>
                <div className="min-w-0">
                  <h2 className="pesta-display text-base font-extrabold truncate">
                    Direktori Layanan Resmi
                  </h2>
                  <p className="text-[11px] text-slate-300 truncate">
                    PeSTa · BPS Kab. Musi Rawas · BPS RI Pusat
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onTutup}
                aria-label="Tutup Direktori Layanan"
                className="min-h-10 min-w-10 rounded-xl bg-white/10 hover:bg-white/20 text-white inline-flex items-center justify-center transition-colors shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Pencarian & Tab Kelompok */}
            <div className="px-5 py-3.5 bg-white border-b border-slate-200/90 space-y-3 shrink-0">
              <div className="relative">
                <label htmlFor="sinta-cari-direktori" className="sr-only">
                  Cari layanan BPS
                </label>
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="sinta-cari-direktori"
                  type="search"
                  value={cari}
                  onChange={(e) => setCari(e.target.value)}
                  placeholder="Cari layanan, mis. ViDCon, ROMANTIK, publikasi..."
                  className="w-full min-h-11 pl-10 pr-3.5 py-2 rounded-xl bg-[#f6f6f2] border border-slate-200 text-xs sm:text-sm text-[#131c29] placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-[#0054a6]"
                />
              </div>

              <div
                role="tablist"
                aria-label="Kelompok layanan"
                className="flex flex-wrap gap-1.5"
              >
                {TAB_KELOMPOK.map((tab) => {
                  const aktif = tabAktif === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={aktif}
                      onClick={() => setTabAktif(tab.id)}
                      className={`min-h-10 sm:min-h-8 px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${
                        aktif
                          ? "bg-[#131c29] text-white"
                          : "bg-[#f6f6f2] text-slate-600 border border-slate-200 hover:border-[#0054a6]/40 hover:text-[#0054a6]"
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Daftar Layanan */}
            <div className="flex-1 min-h-0 overflow-y-auto px-5 py-4 space-y-3">
              {tersaring.length === 0 ? (
                <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center space-y-2">
                  <p className="text-sm font-bold text-[#131c29]">
                    Layanan tidak ditemukan.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setCari("");
                      setTabAktif("semua");
                    }}
                    className="text-xs font-bold text-[#0054a6] hover:underline"
                  >
                    Tampilkan semua layanan
                  </button>
                </div>
              ) : (
                tersaring.map((item) => {
                  const warnaIkon =
                    item.aksen === "emerald"
                      ? "bg-[#16794b]/10 text-[#16794b]"
                      : item.aksen === "amber"
                      ? "bg-[#e07a16]/12 text-[#b85d08]"
                      : "bg-[#0054a6]/10 text-[#0054a6]";

                  return (
                    <article
                      key={item.id}
                      className="rounded-2xl bg-white border border-slate-200/90 p-4 space-y-3 shadow-2xs"
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${warnaIkon}`}
                        >
                          <IkonLayanan id={item.ikon} className="w-5 h-5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <span className="pesta-mono text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            {item.labelKelompok}
                          </span>
                          <h3 className="pesta-display text-sm font-extrabold text-[#131c29] leading-snug">
                            {item.nama}
                          </h3>
                          <p className="text-xs text-[#526073] mt-1 leading-relaxed">
                            {item.ringkas}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
                        {item.aksi.jenis === "modal" ? (
                          <button
                            type="button"
                            onClick={() => {
                              onTutup();
                              if (item.aksi.jenis === "modal") {
                                onBukaModal(item.aksi.modal);
                              }
                            }}
                            className="inline-flex min-h-10 items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#0054a6] hover:bg-[#004080] text-white text-xs font-bold transition-colors"
                          >
                            <span>{item.aksi.labelTombol}</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        ) : item.aksi.jenis === "internal" ? (
                          <Link
                            href={item.aksi.href}
                            onClick={onTutup}
                            className="inline-flex min-h-10 items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#0054a6] hover:bg-[#004080] text-white text-xs font-bold transition-colors"
                          >
                            <span>{item.aksi.labelTombol}</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        ) : (
                          <a
                            href={item.aksi.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-10 items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#141f2e] hover:bg-[#0054a6] text-white text-xs font-bold transition-colors"
                          >
                            <span>{item.aksi.labelTombol}</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}

                        <button
                          type="button"
                          onClick={() => {
                            onTutup();
                            onTanyaLayanan(item);
                          }}
                          className="inline-flex min-h-10 items-center gap-1 px-3 py-1.5 rounded-full bg-[#f6f6f2] hover:bg-[#0054a6]/10 text-[#131c29] hover:text-[#0054a6] border border-slate-200 text-xs font-semibold transition-colors"
                        >
                          <span>Tanya Sinta</span>
                        </button>
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          </m.div>
        </div>
      )}
    </AnimatePresence>
  );
}
