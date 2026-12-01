"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Accessibility,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  CalendarClock,
  ChartNoAxesCombined,
  CheckCircle2,
  Clock,
  Database,
  Mail,
  RefreshCw,
  Settings2,
  ShieldAlert,
  Video,
} from "lucide-react";
import type {
  ItemAntreanDashboard,
  JadwalVidconTerdekat,
} from "@/app/api/admin/stats/route";

interface DashboardStatsPayload {
  stats: {
    totalVidcon: number;
    pendingVidcon: number;
    totalPermintaanData: number;
    pendingPermintaanData: number;
    totalPengaduan: number;
    pendingPengaduan: number;
    totalContact: number;
    unreadContact: number;
  };
  ringkasan: {
    totalMenunggu: number;
    prioritasInklusifMenunggu: number;
  };
  antrean: ItemAntreanDashboard[];
  jadwalTerdekat: JadwalVidconTerdekat[];
  terbaru: ItemAntreanDashboard[];
}

type TabKategori = "semua" | "vidcon" | "data" | "aduan" | "pesan";

const META_KATEGORI: Record<
  ItemAntreanDashboard["kategori"],
  {
    label: string;
    href: string;
    tautanLabel: string;
    badge: string;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  vidcon: {
    label: "ViDCon",
    href: "/admin/vidcon",
    tautanLabel: "Buka semua permohonan ViDCon",
    badge: "bg-[#0054a6]/10 text-[#0054a6] border-[#0054a6]/25 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-400/25",
    icon: Video,
  },
  data: {
    label: "Permintaan Data",
    href: "/admin/permintaan-data",
    tautanLabel: "Buka semua permintaan data",
    badge: "bg-[#16794b]/10 text-[#16794b] border-[#16794b]/25 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-400/25",
    icon: Database,
  },
  aduan: {
    label: "Pengaduan",
    href: "/admin/pengaduan",
    tautanLabel: "Buka semua pengaduan publik",
    badge: "bg-[#e07a16]/12 text-[#b85d08] border-[#e07a16]/30 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-400/25",
    icon: ShieldAlert,
  },
  pesan: {
    label: "Pesan PST",
    href: "/admin/contact",
    tautanLabel: "Buka semua pesan kontak",
    badge: "bg-[#0284c7]/10 text-[#0369a1] border-[#0284c7]/25 dark:bg-cyan-500/15 dark:text-cyan-300 dark:border-cyan-400/25",
    icon: Mail,
  },
};

function formatWaktuSingkat(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  const selisihMenit = Math.floor((Date.now() - d.getTime()) / 60_000);
  if (selisihMenit < 1) return "Baru saja";
  if (selisihMenit < 60) return `${selisihMenit} mnt lalu`;
  const selisihJam = Math.floor(selisihMenit / 60);
  if (selisihJam < 24) return `${selisihJam} jam lalu`;
  return d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    timeZone: "Asia/Jakarta",
  });
}

function formatTanggalJadwal(tanggalIso: string): string {
  const bagian = tanggalIso.split("-").map(Number);
  if (bagian.length !== 3 || bagian.some(Number.isNaN)) return tanggalIso;
  const d = new Date(Date.UTC(bagian[0], bagian[1] - 1, bagian[2]));
  return d.toLocaleDateString("id-ID", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}

/**
 * Dashboard Ringkas Administrator PeSTa — dirancang fokus pada informasi
 * operasional paling penting (4 antrean layanan, pratinjau cepat item menunggu,
 * dan jadwal ViDCon terdekat) tanpa keramaian visual.
 */
export default function AdminDashboardPage() {
  const [data, setData] = useState<DashboardStatsPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [menyegarkan, setMenyegarkan] = useState(false);
  const [tabAktif, setTabAktif] = useState<TabKategori>("semua");

  const ambilStatistik = useCallback(async () => {
    const res = await fetch("/api/admin/stats");
    const json = (await res.json()) as { success?: boolean } & Partial<DashboardStatsPayload>;
    if (json.success && json.stats) {
      return {
        stats: json.stats,
        ringkasan: json.ringkasan ?? {
          totalMenunggu: 0,
          prioritasInklusifMenunggu: 0,
        },
        antrean: json.antrean ?? [],
        jadwalTerdekat: json.jadwalTerdekat ?? [],
        terbaru: json.terbaru ?? [],
      } satisfies DashboardStatsPayload;
    }
    return null;
  }, []);

  const segarkan = useCallback(async () => {
    setMenyegarkan(true);
    try {
      const hasil = await ambilStatistik();
      if (hasil) setData(hasil);
    } catch (err) {
      console.error("Fetch Stats Error:", err);
    } finally {
      setMenyegarkan(false);
    }
  }, [ambilStatistik]);

  useEffect(() => {
    let aktif = true;
    ambilStatistik()
      .then((hasil) => {
        if (aktif && hasil) setData(hasil);
      })
      .catch((err) => {
        if (aktif) console.error("Fetch Stats Error:", err);
      })
      .finally(() => {
        if (aktif) setLoading(false);
      });
    return () => {
      aktif = false;
    };
  }, [ambilStatistik]);

  const stats = data?.stats;
  const totalMenunggu = data?.ringkasan.totalMenunggu ?? 0;
  const prioritasInklusif = data?.ringkasan.prioritasInklusifMenunggu ?? 0;

  const daftarTampil = useMemo(() => {
    const sumber = data?.antrean ?? [];
    const disaring =
      tabAktif === "semua" ? sumber : sumber.filter((item) => item.kategori === tabAktif);
    return disaring.slice(0, 5);
  }, [data?.antrean, tabAktif]);

  const kartuLayanan = [
    {
      key: "vidcon" as const,
      judul: "Permohonan ViDCon",
      menunggu: stats?.pendingVidcon ?? 0,
      labelMenunggu: "menunggu",
      total: stats?.totalVidcon ?? 0,
      href: "/admin/vidcon",
      aksen: "#0054a6",
      ikonBg: "bg-[#0054a6]/10 text-[#0054a6] dark:bg-sky-500/15 dark:text-sky-300",
      icon: Video,
    },
    {
      key: "data" as const,
      judul: "Permintaan Data",
      menunggu: stats?.pendingPermintaanData ?? 0,
      labelMenunggu: "menunggu",
      total: stats?.totalPermintaanData ?? 0,
      href: "/admin/permintaan-data",
      aksen: "#16794b",
      ikonBg: "bg-[#16794b]/10 text-[#16794b] dark:bg-emerald-500/15 dark:text-emerald-300",
      icon: Database,
    },
    {
      key: "aduan" as const,
      judul: "Pengaduan Publik",
      menunggu: stats?.pendingPengaduan ?? 0,
      labelMenunggu: "belum direspons",
      total: stats?.totalPengaduan ?? 0,
      href: "/admin/pengaduan",
      aksen: "#e07a16",
      ikonBg: "bg-[#e07a16]/12 text-[#b85d08] dark:bg-amber-500/15 dark:text-amber-300",
      icon: ShieldAlert,
    },
    {
      key: "pesan" as const,
      judul: "Pesan Kontak PST",
      menunggu: stats?.unreadContact ?? 0,
      labelMenunggu: "belum dibaca",
      total: stats?.totalContact ?? 0,
      href: "/admin/contact",
      aksen: "#0284c7",
      ikonBg: "bg-[#0284c7]/10 text-[#0369a1] dark:bg-cyan-500/15 dark:text-cyan-300",
      icon: Mail,
    },
  ];

  const tabPilihan: { id: TabKategori; label: string; jumlah: number }[] = [
    { id: "semua", label: "Semua", jumlah: totalMenunggu },
    { id: "vidcon", label: "ViDCon", jumlah: stats?.pendingVidcon ?? 0 },
    { id: "data", label: "Data", jumlah: stats?.pendingPermintaanData ?? 0 },
    { id: "aduan", label: "Aduan", jumlah: stats?.pendingPengaduan ?? 0 },
    { id: "pesan", label: "Pesan", jumlah: stats?.unreadContact ?? 0 },
  ];

  return (
    <div className="space-y-7">
      {/* HEADER RINGKAS BERBASIS STATUS OPERASIONAL (TANPA BANNER RAKSASA) */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="pesta-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0054a6] dark:text-sky-300">
            Pusat Kendali · BPS Kabupaten Musi Rawas
          </p>
          <h1 className="pesta-display mt-1.5 text-2xl sm:text-3xl font-extrabold tracking-tight text-[#131c29] dark:text-white">
            Ikhtisar{" "}
            <span className="pesta-serif italic font-medium text-[#0054a6] dark:text-sky-300">
              Layanan Hari Ini.
            </span>
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-2.5 text-sm text-[#526073] dark:text-slate-300">
            {loading ? (
              <span>Memuat ringkasan antrean layanan…</span>
            ) : totalMenunggu > 0 ? (
              <span>
                Terdapat{" "}
                <strong className="font-bold text-[#131c29] dark:text-white">
                  {totalMenunggu} antrean
                </strong>{" "}
                yang perlu ditindaklanjuti di keempat kanal PST.
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 font-medium text-[#16794b] dark:text-emerald-300">
                <CheckCircle2 className="h-4 w-4" />
                Seluruh permohonan, pengaduan, dan pesan sudah tertangani.
              </span>
            )}

            {prioritasInklusif > 0 && (
              <Link
                href="/admin/vidcon"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#16794b]/30 bg-[#16794b]/10 px-3 py-0.5 text-xs font-bold text-[#16794b] dark:bg-emerald-500/15 dark:text-emerald-300"
              >
                <Accessibility className="h-3.5 w-3.5" />
                <span>{prioritasInklusif} Prioritas Inklusif</span>
              </Link>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => void segarkan()}
          disabled={menyegarkan}
          className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 self-start rounded-xl border border-slate-200/90 bg-white px-4 text-xs font-bold text-[#334155] shadow-2xs transition-colors hover:border-[#0054a6]/40 hover:text-[#0054a6] disabled:opacity-50 dark:border-white/12 dark:bg-[#141f2e] dark:text-slate-200 dark:hover:border-sky-400/40"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${menyegarkan ? "animate-spin" : ""}`} />
          <span>Segarkan</span>
        </button>
      </div>

      {/* 4 KARTU KPI ANTREAN LAYANAN (FOKUS MENUNGGU VS TENANG SAAT 0) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kartuLayanan.map((kartu) => {
          const Icon = kartu.icon;
          const perluAksi = kartu.menunggu > 0;
          return (
            <Link
              key={kartu.key}
              href={kartu.href}
              className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl border bg-white p-5 transition-all hover:-translate-y-0.5 hover:shadow-lg dark:bg-[#141f2e] ${
                perluAksi
                  ? "border-slate-200/90 shadow-sm dark:border-white/15"
                  : "border-slate-200/75 shadow-2xs dark:border-white/10"
              }`}
            >
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-[3px]"
                style={{ backgroundColor: perluAksi ? kartu.aksen : "transparent" }}
              />

              <div className="flex items-start justify-between gap-3">
                <div className={`rounded-xl p-2.5 ${kartu.ikonBg}`}>
                  <Icon className="h-5 w-5" />
                </div>

                {loading ? (
                  <span className="h-6 w-20 animate-pulse rounded-full bg-slate-100 dark:bg-white/10" />
                ) : perluAksi ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#e07a16]/30 bg-[#e07a16]/12 px-2.5 py-1 text-[11px] font-bold text-[#b85d08] dark:bg-amber-500/15 dark:text-amber-300">
                    <Clock className="h-3 w-3" />
                    <span>
                      {kartu.menunggu} {kartu.labelMenunggu}
                    </span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#16794b]/10 px-2.5 py-1 text-[11px] font-semibold text-[#16794b] dark:bg-emerald-500/15 dark:text-emerald-300">
                    <CheckCircle2 className="h-3 w-3" />
                    <span>Beres</span>
                  </span>
                )}
              </div>

              <div className="mt-5">
                <p className="text-xs font-bold text-[#526073] dark:text-slate-400">
                  {kartu.judul}
                </p>
                <div className="mt-1 flex items-baseline justify-between gap-2">
                  <p className="pesta-mono text-3xl font-extrabold tracking-tight text-[#131c29] dark:text-white">
                    {loading ? "—" : perluAksi ? kartu.menunggu : kartu.total}
                  </p>
                  <span className="pesta-mono text-[11px] font-medium text-[#526073] dark:text-slate-400">
                    {perluAksi ? `Total ${kartu.total}` : "Total masuk"}
                  </span>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-bold text-[#0054a6] dark:border-white/10 dark:text-sky-300">
                <span>Buka menu</span>
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </Link>
          );
        })}
      </div>

      {/* GRID UTAMA 2 KOLOM: PRATINJAU ANTREAN CEPAT (KIRI) + JADWAL & PINTASAN (KANAN) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* KOLOM KIRI: PRATINJAU CEPAT "PERLU TINDAK LANJUT" */}
        <section
          aria-labelledby="judul-pratinjau-antrean"
          className="lg:col-span-8 overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-sm dark:border-white/12 dark:bg-[#141f2e]"
        >
          <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 dark:border-white/10">
            <div>
              <h2
                id="judul-pratinjau-antrean"
                className="pesta-display text-base font-extrabold text-[#131c29] dark:text-white"
              >
                Perlu Tindak Lanjut
              </h2>
              <p className="text-xs text-[#526073] dark:text-slate-400">
                Ringkasan cepat permohonan, pengaduan, &amp; pesan. Klik baris untuk membuka rinciannya.
              </p>
            </div>

            {/* Filter Tab Ringkas */}
            <div
              className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-slate-200/80 bg-[#f6f6f2] p-1 dark:border-white/10 dark:bg-[#0e1622]"
              role="tablist"
              aria-label="Saring pratinjau antrean"
            >
              {tabPilihan.map((tab) => {
                const aktif = tabAktif === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={aktif}
                    onClick={() => setTabAktif(tab.id)}
                    className={`inline-flex min-h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-bold transition-colors ${
                      aktif
                        ? "bg-[#141f2e] text-white dark:bg-[#0054a6]"
                        : "text-[#526073] hover:text-[#131c29] dark:text-slate-400 dark:hover:text-white"
                    }`}
                  >
                    <span>{tab.label}</span>
                    {tab.jumlah > 0 && (
                      <span
                        className={`pesta-mono rounded-full px-1.5 text-[10px] ${
                          aktif
                            ? "bg-white/20 text-white"
                            : "bg-[#e07a16]/15 text-[#b85d08] dark:text-amber-300"
                        }`}
                      >
                        {tab.jumlah}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Daftar Pratinjau (Maks 5 Item) */}
          {loading ? (
            <div className="divide-y divide-slate-100 dark:divide-white/10">
              {[0, 1, 2].map((i) => (
                <div key={i} className="flex items-center gap-4 px-6 py-4">
                  <div className="h-9 w-9 animate-pulse rounded-xl bg-slate-100 dark:bg-white/10" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3.5 w-48 animate-pulse rounded bg-slate-100 dark:bg-white/10" />
                    <div className="h-3 w-72 animate-pulse rounded bg-slate-100 dark:bg-white/10" />
                  </div>
                </div>
              ))}
            </div>
          ) : daftarTampil.length > 0 ? (
            <>
              <ul className="divide-y divide-slate-100 dark:divide-white/10">
                {daftarTampil.map((item) => {
                  const meta = META_KATEGORI[item.kategori];
                  const IconKat = meta.icon;
                  return (
                    <li key={`${item.kategori}-${item.id}`}>
                      <Link
                        href={item.href}
                        className="group flex items-start justify-between gap-4 px-5 py-4 transition-colors hover:bg-[#f6f6f2]/80 sm:px-6 dark:hover:bg-white/[0.04]"
                      >
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10.5px] font-bold ${meta.badge}`}
                            >
                              <IconKat className="h-3 w-3" />
                              <span>{meta.label}</span>
                            </span>

                            {item.prioritasInklusif && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-[#16794b] px-2 py-0.5 text-[10px] font-bold text-white">
                                <Accessibility className="h-3 w-3" />
                                <span>Prioritas</span>
                              </span>
                            )}

                            {item.sumber === "WHATSAPP" && (
                              <span className="pesta-mono rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                                WA
                              </span>
                            )}

                            <span className="truncate text-sm font-bold text-[#131c29] dark:text-white">
                              {item.nama}
                            </span>
                            {item.instansi && (
                              <span className="hidden sm:inline truncate text-xs text-[#526073] dark:text-slate-400">
                                · {item.instansi}
                              </span>
                            )}
                          </div>

                          <p className="truncate text-xs text-[#526073] dark:text-slate-300">
                            {item.ringkasan}
                          </p>

                          {item.jadwal && (
                            <p className="pesta-mono text-[11px] font-semibold text-[#0054a6] dark:text-sky-300">
                              Jadwal diminta: {item.jadwal}
                            </p>
                          )}
                        </div>

                        <div className="flex shrink-0 flex-col items-end gap-1.5 pt-0.5">
                          <span className="pesta-mono text-[11px] font-medium text-[#526073] dark:text-slate-400">
                            {formatWaktuSingkat(item.createdAt)}
                          </span>
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-[#0054a6] opacity-80 transition-all group-hover:opacity-100 dark:text-sky-300">
                            <span className="hidden sm:inline">Tinjau</span>
                            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                          </span>
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>

              {tabAktif !== "semua" && (
                <div className="border-t border-slate-100 bg-[#fafaf8] px-6 py-3 text-right dark:border-white/10 dark:bg-[#0e1622]/60">
                  <Link
                    href={META_KATEGORI[tabAktif].href}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0054a6] hover:underline dark:text-sky-300"
                  >
                    <span>{META_KATEGORI[tabAktif].tautanLabel}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              )}
            </>
          ) : (
            <div className="px-6 py-10 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#16794b]/10 text-[#16794b] dark:bg-emerald-500/15 dark:text-emerald-300">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <p className="pesta-display mt-3 text-sm font-extrabold text-[#131c29] dark:text-white">
                {tabAktif === "semua"
                  ? "Semua antrean layanan sudah tertangani"
                  : `Tidak ada antrean ${META_KATEGORI[tabAktif].label.toLowerCase()} yang menunggu`}
              </p>
              <p className="mt-1 text-xs text-[#526073] dark:text-slate-400">
                Permohonan, pengaduan, atau pesan baru yang masuk akan langsung muncul di sini.
              </p>

              {/* Saat semua bersih di tab Semua, tampilkan 3 riwayat masuk terakhir secara ringkas */}
              {tabAktif === "semua" && (data?.terbaru.length ?? 0) > 0 && (
                <div className="mt-6 border-t border-slate-100 pt-5 text-left dark:border-white/10">
                  <p className="pesta-mono mb-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#526073] dark:text-slate-400">
                    Riwayat Masuk Terakhir
                  </p>
                  <div className="space-y-2">
                    {data!.terbaru.map((item) => {
                      const meta = META_KATEGORI[item.kategori];
                      return (
                        <Link
                          key={`last-${item.kategori}-${item.id}`}
                          href={item.href}
                          className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/70 bg-[#f6f6f2]/60 px-3.5 py-2.5 text-xs transition-colors hover:border-[#0054a6]/35 dark:border-white/10 dark:bg-white/[0.03]"
                        >
                          <span className="truncate font-medium text-[#131c29] dark:text-slate-200">
                            <span className="font-bold text-[#0054a6] dark:text-sky-300">
                              {meta.label}
                            </span>{" "}
                            · {item.nama}: {item.ringkasan}
                          </span>
                          <span className="pesta-mono shrink-0 text-[10.5px] text-[#526073] dark:text-slate-400">
                            {formatWaktuSingkat(item.createdAt)}
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>

        {/* KOLOM KANAN: JADWAL VIDCON TERDEKAT + 3 PINTASAN KELOLA RINGKAS */}
        <div className="lg:col-span-4 space-y-6">
          {/* Blok 1: Jadwal ViDCon Mendatang */}
          <section
            aria-labelledby="judul-jadwal-vidcon"
            className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-5 shadow-sm dark:border-white/12 dark:bg-[#141f2e]"
          >
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-white/10">
              <div className="flex items-center gap-2">
                <CalendarClock className="h-4.5 w-4.5 text-[#0054a6] dark:text-sky-300" />
                <h2
                  id="judul-jadwal-vidcon"
                  className="pesta-display text-sm font-extrabold text-[#131c29] dark:text-white"
                >
                  Jadwal ViDCon Terdekat
                </h2>
              </div>
              <Link
                href="/admin/vidcon"
                className="text-[11px] font-bold text-[#0054a6] hover:underline dark:text-sky-300"
              >
                Semua →
              </Link>
            </div>

            {loading ? (
              <div className="mt-4 space-y-3">
                <div className="h-14 animate-pulse rounded-2xl bg-slate-100 dark:bg-white/10" />
                <div className="h-14 animate-pulse rounded-2xl bg-slate-100 dark:bg-white/10" />
              </div>
            ) : (data?.jadwalTerdekat.length ?? 0) > 0 ? (
              <ul className="mt-4 space-y-2.5">
                {data!.jadwalTerdekat.map((sesi) => (
                  <li key={sesi.id}>
                    <Link
                      href="/admin/vidcon"
                      className="block rounded-2xl border border-slate-200/80 bg-[#f6f6f2]/70 p-3.5 transition-colors hover:border-[#0054a6]/40 hover:bg-white dark:border-white/10 dark:bg-white/[0.03] dark:hover:bg-white/[0.06]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="pesta-mono text-[11px] font-bold text-[#0054a6] dark:text-sky-300">
                          {formatTanggalJadwal(sesi.tanggal)} · {sesi.jam} WIB
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            sesi.status === "APPROVED"
                              ? "bg-[#16794b]/12 text-[#16794b] dark:bg-emerald-500/20 dark:text-emerald-300"
                              : "bg-[#e07a16]/12 text-[#b85d08] dark:bg-amber-500/20 dark:text-amber-300"
                          }`}
                        >
                          {sesi.status === "APPROVED" ? "Disetujui" : "Menunggu"}
                        </span>
                      </div>
                      <p className="mt-1.5 truncate text-xs font-bold text-[#131c29] dark:text-white">
                        {sesi.nama}
                        {sesi.asalInstansi ? ` · ${sesi.asalInstansi}` : ""}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] text-[#526073] dark:text-slate-400">
                        {sesi.cakupan}
                      </p>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="py-6 text-center text-xs text-[#526073] dark:text-slate-400">
                Belum ada sesi ViDCon terjadwal mulai hari ini.
              </p>
            )}
          </section>

          {/* Blok 2: 3 Pintasan Kelola Penting (Tanpa Mengulang Semua Menu Sidebar) */}
          <section
            aria-labelledby="judul-pintasan-kelola"
            className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-sm dark:border-white/12 dark:bg-[#141f2e]"
          >
            <h2
              id="judul-pintasan-kelola"
              className="pesta-display text-sm font-extrabold text-[#131c29] dark:text-white pb-3 border-b border-slate-100 dark:border-white/10"
            >
              Akses Cepat Kelola
            </h2>
            <div className="mt-3 space-y-2">
              {[
                {
                  nama: "Kelola Dashboard Data",
                  ket: "Sinkronisasi & publikasi indikator BPS",
                  href: "/admin/data",
                  icon: ChartNoAxesCombined,
                },
                {
                  nama: "Statistik Pengunjung",
                  ket: "Ringkasan kunjungan & unduhan portal",
                  href: "/admin/analytics",
                  icon: BarChart3,
                },
                {
                  nama: "Kelola Konten & Saklar",
                  ket: "FAQ, kontak, & saklar fitur publik",
                  href: "/admin/konten",
                  icon: Settings2,
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="group flex items-center justify-between gap-3 rounded-2xl border border-transparent px-3 py-2.5 transition-colors hover:border-slate-200/90 hover:bg-[#f6f6f2] dark:hover:border-white/10 dark:hover:bg-white/[0.04]"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#f6f6f2] text-[#0054a6] group-hover:bg-white dark:bg-white/[0.07] dark:text-sky-300">
                        <Icon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-[#131c29] dark:text-white">
                          {item.nama}
                        </p>
                        <p className="truncate text-[11px] text-[#526073] dark:text-slate-400">
                          {item.ket}
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-[#0054a6]" />
                  </Link>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
