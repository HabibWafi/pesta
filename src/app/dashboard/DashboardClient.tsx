"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { domAnimation, LazyMotion, m, useScroll } from "framer-motion";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUpRight,
  BarChart3,
  Bot,
  Check,
  CheckCircle2,
  Copy,
  Database,
  Download,
  ExternalLink,
  Layers,
  LineChart,
  LoaderCircle,
  Map as MapIcon,
  MapPin,
  PieChart,
  RotateCcw,
  Search,
  ShieldCheck,
  Table2,
  TrendingUp,
  Users,
  X,
} from "lucide-react";
import DataChart from "./DataChart";
import styles from "./dashboard.module.css";
import {
  AmbientBlueprintDecor,
  ClipMaskHeading,
  OrganicContourBackdrop,
  OutToInMotion,
  RollText,
} from "@/components/pesta/KineticMotionPrimitives";
import { useKurangiGerak } from "@/lib/use-kurangi-gerak";
import type {
  DatasetDetail,
  DatasetRingkas,
  ObservasiDashboard,
} from "@/lib/schemas/dashboard-data";

const Pesta3DCanvas = dynamic(() => import("@/components/pesta/Pesta3DCanvas"), {
  ssr: false,
});

const AccessibilityWidget = dynamic(
  () => import("@/components/AccessibilityWidget"),
  { ssr: false }
);

type ApiDetail = DatasetDetail & {
  success: true;
  pagination: { page: number; limit: number; total: number; totalPages: number };
};
type GeoPosition = [number, number];
type GeoGeometry = {
  type: "Polygon" | "MultiPolygon";
  coordinates: GeoPosition[][] | GeoPosition[][][];
};
type GeoFeature = {
  type: "Feature";
  properties: { kode: string; nama: string; level: string; kodeInduk?: string };
  geometry: GeoGeometry;
};
type GeoCollection = { type: "FeatureCollection"; features: GeoFeature[] };

export type FeaturedTrendMap = Record<string, { periode: string; nilai: number }[]>;

export interface DashboardInitialSelection {
  slug?: string;
  search?: string;
  period?: string;
  areaLevel?: string;
  areaCode?: string;
  dimensions?: Record<string, string>;
  view?: keyof typeof visualLabels;
}

const EMPTY_INITIAL_SELECTION: DashboardInitialSelection = {};
const EMPTY_TRENDS: FeaturedTrendMap = {};

function matchSearch(item: DatasetRingkas, search: string) {
  return `${item.nama} ${item.tema} ${item.kode}`
    .toLocaleLowerCase("id")
    .includes(search.toLocaleLowerCase("id"));
}

const visualLabels = {
  number: "Angka",
  line: "Garis",
  bar: "Batang",
  stacked: "Bertumpuk",
  composition: "Komposisi",
  map: "Peta",
} as const;

async function fetchDatasetDetail(slug: string): Promise<ApiDetail> {
  const firstResponse = await fetch(
    `/api/data/datasets/${encodeURIComponent(slug)}?page=1&limit=1000`
  );
  const first = (await firstResponse.json()) as
    | ApiDetail
    | { success: false; message?: string };
  if (!firstResponse.ok || !first.success) {
    throw new Error("message" in first ? first.message : "Gagal memuat dataset");
  }
  if (first.pagination.totalPages <= 1) return first;
  const rest = await Promise.all(
    Array.from({ length: first.pagination.totalPages - 1 }, (_, index) =>
      fetch(
        `/api/data/datasets/${encodeURIComponent(slug)}?page=${index + 2}&limit=1000`
      ).then(async (response) => {
        const body = (await response.json()) as
          | ApiDetail
          | { success: false; message?: string };
        if (!response.ok || !body.success) {
          throw new Error("message" in body ? body.message : "Gagal memuat halaman data");
        }
        return body.observations;
      })
    )
  );
  return { ...first, observations: [first.observations, ...rest].flat() };
}

function formatValue(value: string): string {
  const cleaned = value.replace(/(\.\d*?)0+$/, "$1").replace(/\.$/, "");
  const match = cleaned.match(/^(-?)(\d+)(?:\.(\d+))?$/);
  if (!match) return cleaned;
  const [, sign, integer, fraction] = match;
  const grouped = integer.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${sign}${grouped}${fraction ? `,${fraction}` : ""}`;
}

function temaStyle(tema: string) {
  const lower = tema.toLocaleLowerCase("id");
  if (lower.includes("miskin") || lower.includes("sosial")) {
    return {
      hex: "#e07a16",
      badge: "bg-[#e07a16]/12 text-[#b85d08] border-[#e07a16]/25",
      dot: "bg-[#e07a16]",
      icon: TrendingUp,
    };
  }
  if (lower.includes("penduduk") || lower.includes("demografi")) {
    return {
      hex: "#0054a6",
      badge: "bg-[#0054a6]/10 text-[#0054a6] border-[#0054a6]/25",
      dot: "bg-[#0054a6]",
      icon: Users,
    };
  }
  return {
    hex: "#16794b",
    badge: "bg-[#16794b]/10 text-[#16794b] border-[#16794b]/25",
    dot: "bg-[#16794b]",
    icon: BarChart3,
  };
}

function colorFor(value: number, min: number, max: number): string {
  if (!Number.isFinite(value)) return "#e2e8f0";
  const ratio = max === min ? 0.7 : (value - min) / (max - min);
  return `hsl(208 82% ${76 - ratio * 44}%)`;
}

function geometryPositions(geometry: GeoGeometry): GeoPosition[] {
  if (geometry.type === "Polygon") return geometry.coordinates.flat() as GeoPosition[];
  return geometry.coordinates.flat(2) as GeoPosition[];
}

function geometryPath(
  geometry: GeoGeometry,
  bounds: { minX: number; minY: number; maxX: number; maxY: number }
): string {
  const width = Math.max(bounds.maxX - bounds.minX, 0.000001);
  const height = Math.max(bounds.maxY - bounds.minY, 0.000001);
  const project = ([x, y]: GeoPosition) => [
    18 + ((x - bounds.minX) / width) * 764,
    18 + (1 - (y - bounds.minY) / height) * 424,
  ];
  const polygons: GeoPosition[][][] =
    geometry.type === "Polygon"
      ? [geometry.coordinates as GeoPosition[][]]
      : (geometry.coordinates as GeoPosition[][][]);
  return polygons
    .flatMap((polygon) => polygon.map((ring) => ring.map(project)))
    .map(
      (ring) =>
        `${ring
          .map(([x, y], index) => `${index ? "L" : "M"}${x.toFixed(2)} ${y.toFixed(2)}`)
          .join(" ")} Z`
    )
    .join(" ");
}

function MiniSparkline({
  points,
  color,
}: {
  points: { periode: string; nilai: number }[];
  color: string;
}) {
  if (points.length < 2) return null;
  const vals = points.map((p) => p.nilai);
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  const span = max - min || 1;
  const coords = points.map((p, idx) => {
    const x = 4 + (idx / (points.length - 1)) * 92;
    const y = 26 - ((p.nilai - min) / span) * 20;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });

  return (
    <svg
      viewBox="0 0 100 30"
      className="h-7 w-24 shrink-0"
      role="img"
      aria-label={`Tren ${points[0].periode} hingga ${points[points.length - 1].periode}`}
    >
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={coords.join(" ")}
      />
      <circle
        cx={coords[coords.length - 1].split(",")[0]}
        cy={coords[coords.length - 1].split(",")[1]}
        r="3"
        fill={color}
      />
    </svg>
  );
}

function ChoroplethMap({
  rows,
  level,
  parent,
  onDrillDown,
  onResetParent,
}: {
  rows: ObservasiDashboard[];
  level: "kecamatan" | "desa";
  parent: string | null;
  onDrillDown: (kode: string) => void;
  onResetParent: () => void;
}) {
  const [geo, setGeo] = useState<GeoCollection | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    fetch(`/data/wilayah/musi-rawas-${level}.geojson`)
      .then((response) => {
        if (!response.ok) throw new Error("GeoJSON belum tersedia");
        return response.json() as Promise<GeoCollection>;
      })
      .then((value) => {
        if (active) setGeo(value);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [level]);

  if (failed) {
    return (
      <p className="py-20 text-center text-sm text-[#526073]">
        Peta belum diaktifkan karena GeoJSON resmi belum dipasang atau belum lolos validasi kode
        wilayah.
      </p>
    );
  }
  if (!geo) {
    return (
      <p className="flex items-center justify-center gap-2 py-20 text-sm text-[#526073]">
        <LoaderCircle className="h-4 w-4 animate-spin text-[#0054a6]" /> Memuat peta wilayah…
      </p>
    );
  }

  const features =
    parent && level === "desa"
      ? geo.features.filter((feature) => feature.properties.kodeInduk === parent)
      : geo.features;
  const positions = features.flatMap((feature) => geometryPositions(feature.geometry));
  if (!positions.length) {
    return (
      <p className="py-20 text-center text-sm text-[#526073]">Bentuk wilayah tidak ditemukan.</p>
    );
  }

  const xs = positions.map(([x]) => x);
  const ys = positions.map(([, y]) => y);
  const bounds = {
    minX: Math.min(...xs),
    maxX: Math.max(...xs),
    minY: Math.min(...ys),
    maxY: Math.max(...ys),
  };
  const values = new Map(rows.map((row) => [row.wilayahKode, Number(row.nilai)]));
  const numeric = [...values.values()].filter(Number.isFinite);
  const min = numeric.length ? Math.min(...numeric) : 0;
  const max = numeric.length ? Math.max(...numeric) : 1;

  return (
    <div className="space-y-3">
      {parent && level === "desa" && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onResetParent}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-slate-200 bg-[#f6f6f2] px-3 text-xs font-semibold text-[#0054a6] hover:bg-slate-100"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Kembali ke seluruh kecamatan</span>
          </button>
        </div>
      )}

      <svg
        viewBox="0 0 800 460"
        className="min-h-80 w-full"
        role="img"
        aria-label={`Peta data tingkat ${level}`}
      >
        {features.map((feature) => {
          const value = values.get(feature.properties.kode);
          const available = value !== undefined && Number.isFinite(value);
          const interactive = level === "kecamatan";
          const activate = () => interactive && onDrillDown(feature.properties.kode);
          return (
            <path
              key={feature.properties.kode}
              d={geometryPath(feature.geometry, bounds)}
              fill={available ? colorFor(value, min, max) : "#e2e8f0"}
              stroke="#ffffff"
              strokeWidth="0.9"
              role={interactive ? "button" : undefined}
              tabIndex={interactive ? 0 : undefined}
              aria-label={
                interactive
                  ? `${feature.properties.nama}: ${
                      available ? formatValue(String(value)) : "data tidak tersedia"
                    }. Buka rincian desa.`
                  : undefined
              }
              className={
                interactive
                  ? "cursor-pointer transition-opacity hover:opacity-80 focus:outline-none focus:stroke-[#0054a6] focus:stroke-[3]"
                  : ""
              }
              onClick={activate}
              onKeyDown={(event) => {
                if (interactive && (event.key === "Enter" || event.key === " ")) {
                  event.preventDefault();
                  activate();
                }
              }}
            >
              <title>{`${feature.properties.nama}: ${
                available ? formatValue(String(value)) : "Data tidak tersedia"
              }`}</title>
            </path>
          );
        })}
      </svg>

      {/* Legenda Skala Warna Choropleth */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#f6f6f2] px-4 py-2.5 text-xs text-[#526073]">
        <div className="flex items-center gap-2.5">
          <span className="pesta-mono font-semibold">{formatValue(String(min))}</span>
          <span
            aria-hidden="true"
            className="h-2.5 w-28 rounded-full"
            style={{
              background:
                "linear-gradient(90deg, hsl(208 82% 76%) 0%, hsl(208 82% 54%) 50%, hsl(208 82% 32%) 100%)",
            }}
          />
          <span className="pesta-mono font-semibold">{formatValue(String(max))}</span>
        </div>
        <p className="text-[11px]">
          Abu-abu: belum tersedia.
          {level === "kecamatan" ? " Klik kecamatan untuk melihat rincian desa." : ""}
        </p>
      </div>
    </div>
  );
}

/** Kontrol select bergaya editorial dengan 1 indikator bawaan browser yang konsisten lintas perangkat. */
function SelectKontrol({
  label,
  value,
  onChange,
  children,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  children: ReactNode;
}) {
  return (
    <label className="block min-w-[148px] flex-1">
      <span className="pesta-mono block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#526073] mb-1.5">
        {label}
      </span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="min-h-11 w-full rounded-xl border border-slate-200/90 bg-[#f6f6f2] px-3.5 py-2 text-sm font-semibold text-[#131c29] transition-colors hover:border-slate-300 focus:border-[#0054a6] focus:bg-white focus:outline-none"
      >
        {children}
      </select>
    </label>
  );
}

export default function DashboardClient({
  initialDatasets,
  initialSelection = EMPTY_INITIAL_SELECTION,
  initialLoadError = false,
  featuredTrends = EMPTY_TRENDS,
  tampilSinta = false,
  children,
}: {
  initialDatasets: DatasetRingkas[];
  initialSelection?: DashboardInitialSelection;
  initialLoadError?: boolean;
  featuredTrends?: FeaturedTrendMap;
  tampilSinta?: boolean;
  children?: ReactNode;
}) {
  const kurangiGerak = useKurangiGerak();
  const { scrollYProgress } = useScroll();

  const requestedSlug = initialDatasets.some((item) => item.slug === initialSelection.slug)
    ? initialSelection.slug
    : undefined;
  const initialSearch = initialSelection.search ?? "";
  const [search, setSearch] = useState(initialSearch);
  const initialResults = initialSearch
    ? initialDatasets.filter((item) => matchSearch(item, initialSearch))
    : initialDatasets;
  const initialSlug =
    requestedSlug ??
    initialResults
      .filter((item) => item.isFeatured && item.latestPeriod)
      .sort((a, b) => a.featuredOrder - b.featuredOrder)[0]?.slug ??
    initialResults.find((item) => item.latestPeriod)?.slug ??
    initialResults[0]?.slug ??
    "";

  const [theme, setTheme] = useState("Semua tema");
  const [selectedSlug, setSelectedSlug] = useState(initialSlug);
  const [detail, setDetail] = useState<DatasetDetail | null>(null);
  const [loading, setLoading] = useState(Boolean(initialSlug));
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [period, setPeriod] = useState(initialSelection.period ?? "");
  const [level, setLevel] = useState(initialSelection.areaLevel ?? "");
  const [area, setArea] = useState(initialSelection.areaCode ?? "");
  const [dimensions, setDimensions] = useState<Record<string, string>>(
    initialSelection.dimensions ?? {}
  );
  const [view, setView] = useState<keyof typeof visualLabels>(initialSelection.view ?? "line");
  const [mapParent, setMapParent] = useState<string | null>(null);
  const [shareMessage, setShareMessage] = useState("");
  const firstLoad = useRef(true);

  const themes = useMemo(
    () => ["Semua tema", ...new Set(initialDatasets.map((item) => item.tema))],
    [initialDatasets]
  );
  const datasets = useMemo(
    () =>
      initialDatasets.filter(
        (item) => (theme === "Semua tema" || item.tema === theme) && matchSearch(item, search)
      ),
    [initialDatasets, search, theme]
  );
  const featured = useMemo(
    () =>
      initialDatasets
        .filter((item) => item.isFeatured && item.latestValue !== null)
        .sort((a, b) => a.featuredOrder - b.featuredOrder)
        .slice(0, 4),
    [initialDatasets]
  );

  // Periode paling mutakhir dari katalog nyata (tanpa angka karangan)
  const periodeMutakhir = useMemo(() => {
    const daftar = initialDatasets
      .map((item) => item.latestPeriod)
      .filter((p): p is string => Boolean(p))
      .sort();
    return daftar.at(-1) ?? null;
  }, [initialDatasets]);

  useEffect(() => {
    if (!selectedSlug) return;
    let active = true;
    fetchDatasetDetail(selectedSlug)
      .then((body) => {
        if (!active) return;
        setDetail(body);
        if (firstLoad.current && selectedSlug === requestedSlug) {
          setView(initialSelection.view ?? body.dataset.defaultView);
        } else {
          setPeriod(body.dataset.defaultView === "line" ? "" : body.periods.at(-1)?.kode ?? "");
          setLevel("");
          setArea("");
          setDimensions(
            Object.fromEntries(
              Object.entries(body.dimensionOptions)
                .filter(([, options]) => options.includes("Total"))
                .map(([key]) => [key, "Total"])
            )
          );
          setView(body.dataset.defaultView);
        }
        firstLoad.current = false;
        setMapParent(null);
      })
      .catch((reason: unknown) => {
        if (!active) return;
        setDetail(null);
        setError(reason instanceof Error ? reason.message : "Dataset gagal dimuat.");
        firstLoad.current = false;
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [initialSelection.view, reloadKey, requestedSlug, selectedSlug]);

  function selectDataset(slug: string, scrollKeExplorer = true) {
    if (scrollKeExplorer) {
      document.getElementById("jelajah-data")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    if (slug === selectedSlug) return;
    setDetail(null);
    setLoading(true);
    setError(null);
    setSelectedSlug(slug);
  }

  function resetFilters() {
    setPeriod("");
    setLevel("");
    setArea("");
    setDimensions({});
    setMapParent(null);
  }

  async function copyViewLink() {
    const params = new URLSearchParams();
    params.set("dataset", selectedSlug);
    if (period) params.set("period", period);
    if (level) params.set("areaLevel", level);
    if (area) params.set("areaCode", area);
    if (view) params.set("view", view);
    for (const [key, value] of Object.entries(dimensions)) {
      if (value) params.set(`dim.${key}`, value);
    }
    const url = `${window.location.origin}/dashboard?${params.toString()}`;
    try {
      await navigator.clipboard.writeText(url);
      setShareMessage("Tautan disalin");
    } catch {
      window.history.replaceState(null, "", url);
      setShareMessage("Tersalin di bilah alamat");
    }
    window.setTimeout(() => setShareMessage(""), 2800);
  }

  const rows = useMemo(
    () =>
      detail?.observations.filter(
        (item) =>
          (!period || item.periodeKode === period) &&
          (!level || item.wilayahLevel === level) &&
          (!area || item.wilayahKode === area) &&
          Object.entries(dimensions).every(([key, value]) => !value || item.dimensi[key] === value)
      ) ?? [],
    [detail, period, level, area, dimensions]
  );

  // Deduplikasi catatan tabel: bila seluruh baris berbagi catatan sama, tampilkan 1 kali di bawah tabel
  const catatanUnik = useMemo(() => {
    const setCatatan = new Set(
      rows.map((r) => (r.catatan ?? "").trim()).filter((c) => c.length > 0)
    );
    return setCatatan;
  }, [rows]);
  const catatanBersama = catatanUnik.size === 1 ? [...catatanUnik][0] : null;
  const tampilKolomCatatan = catatanUnik.size > 1;

  const csvParams = new URLSearchParams();
  if (period) csvParams.set("period", period);
  if (level) csvParams.set("areaLevel", level);
  if (area) csvParams.set("areaCode", area);
  for (const [key, value] of Object.entries(dimensions)) {
    if (value) csvParams.set(`dim.${key}`, value);
  }

  const selectedLevel = level === "desa" ? "desa" : "kecamatan";
  const adaFilterAktif =
    Boolean(period) ||
    Boolean(level) ||
    Boolean(area) ||
    Object.values(dimensions).some(Boolean);

  const areaFiltered = detail
    ? detail.areas.filter((item) => !level || item.level === level)
    : [];
  const multiLevel = (detail?.dataset.levels.length ?? 0) > 1;
  const multiArea = areaFiltered.length > 1;
  const gridFeaturedCols =
    featured.length >= 4
      ? "sm:grid-cols-2 lg:grid-cols-4"
      : featured.length === 2
      ? "sm:grid-cols-2"
      : "sm:grid-cols-2 lg:grid-cols-3";

  return (
    <LazyMotion features={domAnimation} strict>
      <div className={`${styles.root} min-h-screen bg-[#f6f6f2] text-[#131c29] flex flex-col`}>
        {/* NAVBAR EDITORIAL KHUSUS DASHBOARD DATA */}
        <header className="sticky top-0 z-50 border-b border-slate-200/90 bg-[#f6f6f2]/95 backdrop-blur-md">
          <div className="mx-auto flex max-w-[85rem] items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
            <div className="flex items-center gap-3.5 min-w-0">
              <Link
                href="/pesta"
                className="flex items-center gap-3 group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0054a6] rounded-xl"
              >
                <div className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white p-0.5 shadow-xs transition-transform group-hover:scale-105">
                  <Image
                    src="/images/pesta_logo.png"
                    alt="Logo PeSTa BPS Kabupaten Musi Rawas"
                    width={36}
                    height={36}
                    className="h-full w-full rounded-lg object-contain"
                    priority
                  />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="pesta-display text-base sm:text-lg font-extrabold tracking-tight text-[#131c29]">
                      PeSTa
                    </span>
                    <span className="rounded-md bg-[#0054a6] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                      DATA
                    </span>
                  </div>
                  <p className="truncate text-[11px] font-medium text-[#526073]">
                    Dashboard Statistik Musi Rawas
                  </p>
                </div>
              </Link>
            </div>

            {/* Navigasi Lompat Seksi Desktop */}
            <nav
              aria-label="Navigasi Dashboard Data"
              className="hidden lg:flex items-center gap-1 rounded-full border border-slate-200/90 bg-white px-1.5 py-1 shadow-xs"
            >
              <Link
                href="/pesta"
                className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-[#526073] hover:text-[#0054a6] transition-colors"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Portal PeSTa</span>
              </Link>
              <span aria-hidden="true" className="h-4 w-px bg-slate-200" />
              {featured.length > 0 && (
                <a
                  href="#sorotan"
                  className="pesta-roll-btn rounded-full px-3.5 py-1.5 text-xs font-semibold text-slate-600 hover:text-[#0054a6] transition-colors"
                >
                  <RollText text="Sorotan" accentClassName="text-[#0054a6]" />
                </a>
              )}
              {children && (
                <a
                  href="#demografi"
                  className="pesta-roll-btn rounded-full px-3.5 py-1.5 text-xs font-semibold text-slate-600 hover:text-[#0054a6] transition-colors"
                >
                  <RollText text="Demografi" accentClassName="text-[#0054a6]" />
                </a>
              )}
              <a
                href="#jelajah-data"
                className="pesta-roll-btn rounded-full bg-[#141f2e] px-3.5 py-1.5 text-xs font-bold text-white transition-colors hover:bg-[#0054a6]"
              >
                <RollText text="Penjelajah Data" accentClassName="text-white" />
              </a>
            </nav>

            {/* Lencana Terverifikasi & Pintasan */}
            <div className="flex items-center gap-2">
              <Link
                href="/pesta"
                className="lg:hidden inline-flex min-h-9 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 text-xs font-bold text-[#131c29]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>PeSTa</span>
              </Link>
              {tampilSinta && (
                <Link
                  href="/sinta"
                  className="hidden sm:inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#0054a6]/25 bg-[#0054a6]/10 px-3.5 text-xs font-bold text-[#0054a6] hover:bg-[#0054a6]/16 transition-colors"
                >
                  <Bot className="h-3.5 w-3.5" />
                  <span>Sinta AI</span>
                </Link>
              )}
              <span className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-[#16794b]/25 bg-[#16794b]/10 px-3 py-1.5 text-[11px] font-bold text-[#16794b]">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Terverifikasi BPS</span>
              </span>
            </div>
          </div>

          {/* Garis Progres Gulir Triwarna BPS */}
          <div aria-hidden="true" className="h-[2px] w-full bg-transparent">
            <m.div
              style={{
                scaleX: kurangiGerak ? 0 : scrollYProgress,
                transformOrigin: "left",
              }}
              className="h-full w-full bg-gradient-to-r from-[#0054a6] via-[#16794b] to-[#e07a16] will-change-transform"
            />
          </div>
        </header>

        <main className="flex-1">
          {/* HERO EDITORIAL 2-KOLOM + PATUNG 3D STATISTIK + TELEMETRI KATALOG */}
          <section className="relative overflow-x-clip bg-[#f6f6f2] pt-8 pb-12 sm:pt-12 sm:pb-16">
            <OrganicContourBackdrop tema="terang" className="absolute inset-0 z-0" />
            <div aria-hidden="true" className="pesta-grain pointer-events-none absolute inset-0 z-[1]" />
            <AmbientBlueprintDecor
              tema="terang"
              labelKiri="KAB. MUSI RAWAS · KODE 1605"
              labelKanan="DASHBOARD DATA STRATEGIS · BPS RI"
              topOffsetClassName="pt-3"
            />

            <div className="relative z-10 mx-auto max-w-[85rem] px-5 pt-6 sm:px-8">
              <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
                {/* Kolom Kiri: Tajuk Editorial & Aksi */}
                <div className="lg:col-span-7 space-y-5">
                  <div className="inline-flex items-center gap-2 rounded-full border border-slate-200/90 bg-white px-3.5 py-1.5 shadow-xs">
                    <span className="flex items-center gap-1" aria-hidden="true">
                      <span className="h-2 w-2 rounded-full bg-[#0054a6]" />
                      <span className="h-2 w-2 rounded-full bg-[#16794b]" />
                      <span className="h-2 w-2 rounded-full bg-[#e07a16]" />
                    </span>
                    <span className="text-[11px] sm:text-xs font-semibold tracking-wide text-slate-700">
                      BPS Kabupaten Musi Rawas · Portal Data Resmi
                    </span>
                  </div>

                  <h1 className="pesta-display text-[clamp(2.35rem,4.5vw,4rem)] font-extrabold leading-[1.05] text-[#131c29]">
                    <ClipMaskHeading segera>
                      <span className="block">Musi Rawas,</span>
                    </ClipMaskHeading>
                    <ClipMaskHeading segera delay={0.09}>
                      <span className="pesta-serif italic font-medium text-[#0054a6] block mt-1">
                        Melalui Data Resmi.
                      </span>
                    </ClipMaskHeading>
                  </h1>

                  <p className="max-w-xl text-sm sm:text-base leading-relaxed text-[#526073]">
                    Telusuri indikator kependudukan dan sosial Kabupaten Musi Rawas dalam
                    visualisasi interaktif berbasis publikasi terverifikasi BPS. Pahami definisinya,
                    saring dimensi, lalu unduh tabel CSV siap olah secara{" "}
                    <strong className="font-semibold text-[#131c29]">100% Nol Rupiah</strong>.
                  </p>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <a
                      href="#jelajah-data"
                      className="pesta-roll-btn inline-flex min-h-12 items-center gap-2 rounded-2xl bg-[#0054a6] px-5 text-sm font-bold text-white shadow-lg shadow-[#0054a6]/20 hover:bg-[#004080] transition-colors"
                    >
                      <BarChart3 className="h-4 w-4" />
                      <RollText text="Jelajahi Indikator" accentClassName="text-white" />
                      <ArrowDown className="h-4 w-4" />
                    </a>
                    <a
                      href="https://musirawaskab.bps.go.id/id/statistics-table?subject=519&sortBy=date%2Ctitle&sortOrder=desc%2Casc"
                      target="_blank"
                      rel="noreferrer"
                      className="pesta-roll-btn inline-flex min-h-12 items-center gap-2 rounded-2xl border border-slate-300/90 bg-white px-5 text-sm font-bold text-[#131c29] shadow-xs hover:bg-slate-50 transition-colors"
                    >
                      <RollText text="Tabel Statistik BPS" accentClassName="text-[#0054a6]" />
                      <ArrowUpRight className="h-4 w-4 text-[#0054a6]" />
                    </a>
                  </div>

                  {/* Strip Telemetri Katalog Nyata (100% dihitung dari initialDatasets) */}
                  <div className="grid max-w-xl grid-cols-3 gap-3 pt-2">
                    <div className="rounded-2xl border border-slate-200/90 bg-white/90 px-4 py-3 shadow-xs">
                      <p className="pesta-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                        Indikator Aktif
                      </p>
                      <p className="pesta-mono mt-1 text-xl font-extrabold text-[#131c29]">
                        {initialDatasets.length}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-slate-200/90 bg-white/90 px-4 py-3 shadow-xs">
                      <p className="pesta-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                        Tema Data
                      </p>
                      <p className="pesta-mono mt-1 text-xl font-extrabold text-[#0054a6]">
                        {Math.max(0, themes.length - 1)}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-slate-200/90 bg-white/90 px-4 py-3 shadow-xs">
                      <p className="pesta-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                        Rilis Terbaru
                      </p>
                      <p className="pesta-mono mt-1 text-xl font-extrabold text-[#16794b]">
                        {periodeMutakhir ?? "—"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Kolom Kanan: Panggung Patung 3D Statistik Three.js (Mengisi Ruang Kanan Secara Bermakna) */}
                <div className="lg:col-span-5 relative flex items-center justify-center">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute h-[320px] w-[320px] sm:h-[390px] sm:w-[390px] rounded-full"
                    style={{
                      background:
                        "radial-gradient(circle, rgba(0,84,166,0.14) 0%, rgba(22,121,75,0.09) 46%, rgba(224,122,22,0.04) 72%, transparent 80%)",
                    }}
                  />
                  <div className="relative h-[18.125rem] w-full max-w-[26.25rem] sm:h-[21.25rem]">
                    <Pesta3DCanvas mode="hero-prism" interaktif className="h-full w-full" />

                    {/* Lencana Konteks Mengambang Atas-Kiri */}
                    <div className="pesta-float-slow pointer-events-none hidden sm:inline-flex items-center gap-2 rounded-2xl border border-slate-200/90 bg-white/95 px-3.5 py-2 shadow-md absolute top-2 left-0">
                      <CheckCircle2 className="h-4 w-4 text-[#16794b]" />
                      <div className="text-left leading-tight">
                        <p className="text-[11px] font-extrabold text-[#131c29]">
                          100% Data Terverifikasi
                        </p>
                        <p className="text-[10px] text-[#526073]">
                          Sumber resmi dapat ditelusuri
                        </p>
                      </div>
                    </div>

                    {/* Petunjuk Interaksi 3D Bawah */}
                    <div className="pointer-events-none absolute bottom-1 left-1/2 -translate-x-1/2 inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-white/90 px-3 py-1 text-[10px] font-semibold text-[#526073] shadow-xs">
                      <Layers className="h-3 w-3 text-[#0054a6]" />
                      <span>Geser untuk memutar model 3D</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* DEK KARTU BENTO KPI "SOROTAN DATA" */}
              {featured.length > 0 && (
                <section id="sorotan" aria-labelledby="highlight-title" className="mt-12 sm:mt-14">
                  <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <p className="pesta-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0054a6]">
                        Indikator Strategis Terpilih
                      </p>
                      <h2
                        id="highlight-title"
                        className="pesta-display mt-1 text-2xl sm:text-3xl font-extrabold text-[#131c29]"
                      >
                        Sorotan{" "}
                        <span className="pesta-serif italic font-medium text-[#0054a6]">
                          Data Utama.
                        </span>
                      </h2>
                    </div>
                    <p className="text-xs text-[#526073]">
                      Klik kartu mana pun untuk membuka grafik &amp; tabel lengkapnya.
                    </p>
                  </div>

                  <div className={`grid gap-4 ${gridFeaturedCols}`}>
                    {featured.map((item, idx) => {
                      const gaya = temaStyle(item.tema);
                      const IconTema = gaya.icon;
                      const trend = featuredTrends[item.slug] ?? [];
                      const aktifTerpilih = selectedSlug === item.slug;

                      return (
                        <OutToInMotion key={item.id} arah="bawah" delay={idx * 0.06}>
                          <button
                            type="button"
                            onClick={() => selectDataset(item.slug)}
                            className={`group relative flex h-full w-full flex-col justify-between overflow-hidden rounded-3xl border bg-white p-6 text-left shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-900/8 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0054a6] ${
                              aktifTerpilih
                                ? "border-[#0054a6] ring-2 ring-[#0054a6]/15"
                                : "border-slate-200/90 hover:border-slate-300"
                            }`}
                          >
                            {/* Aksen garis tipis tema di atas kartu */}
                            <span
                              aria-hidden="true"
                              className="absolute inset-x-0 top-0 h-1"
                              style={{ backgroundColor: gaya.hex }}
                            />

                            <div>
                              <div className="flex items-start justify-between gap-3">
                                <span
                                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold ${gaya.badge}`}
                                >
                                  <IconTema className="h-3 w-3" />
                                  <span>{item.tema}</span>
                                </span>
                                <span className="pesta-mono rounded-full bg-[#f6f6f2] px-2.5 py-1 text-[11px] font-semibold text-[#526073]">
                                  {item.latestPeriod}
                                </span>
                              </div>

                              <p className="mt-4 text-sm font-bold text-[#334155]">
                                {item.highlightTitle ?? item.nama}
                              </p>

                              <div className="mt-2.5 flex items-end justify-between gap-3">
                                <div>
                                  <p className="pesta-mono text-3xl sm:text-4xl font-extrabold tracking-tight text-[#131c29]">
                                    {formatValue(item.latestValue!)}
                                  </p>
                                  <p className="mt-1 text-xs font-medium text-[#526073]">
                                    {item.satuan ?? "Satuan resmi"}
                                  </p>
                                </div>

                                {trend.length >= 2 && (
                                  <MiniSparkline points={trend} color={gaya.hex} />
                                )}
                              </div>

                              {item.highlightNote && (
                                <p className="mt-3.5 text-xs leading-relaxed text-[#526073]">
                                  {item.highlightNote}
                                </p>
                              )}
                            </div>

                            <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5 text-xs font-bold text-[#0054a6]">
                              <span>Lihat grafik &amp; rincian</span>
                              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                            </div>
                          </button>
                        </OutToInMotion>
                      );
                    })}
                  </div>
                </section>
              )}
            </div>
          </section>

          {/* SEKSI DEMOGRAFI KONTRAS GELAP (DashboardOverview Server Component) */}
          {children}

          {/* PENJELAJAH DATA INTERAKTIF */}
          <section id="jelajah-data" className="scroll-mt-24 py-14 sm:py-20 bg-[#f6f6f2]">
            <div className="mx-auto max-w-[85rem] px-5 sm:px-8">
              <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="pesta-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#0054a6]">
                    Eksplorasi Mandiri · Katalog Terverifikasi
                  </p>
                  <h2 className="pesta-display mt-2 text-3xl sm:text-4xl font-extrabold text-[#131c29]">
                    Jelajahi Data{" "}
                    <span className="pesta-serif italic font-medium text-[#0054a6]">
                      Lebih Dekat.
                    </span>
                  </h2>
                  <p className="mt-2 max-w-2xl text-sm text-[#526073]">
                    Pilih indikator di sebelah kiri, atur filter periode atau dimensi, ganti tipe
                    grafik, lalu unduh tabel CSV beserta catatan resminya.
                  </p>
                </div>

                <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-[#334155] shadow-xs">
                  <Database className="h-3.5 w-3.5 text-[#0054a6]" />
                  <span>
                    Menampilkan <strong className="text-[#131c29]">{datasets.length}</strong> dari{" "}
                    {initialDatasets.length} indikator
                  </span>
                </div>
              </div>

              <div className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)] items-start">
                {/* SIDEBAR KATALOG INDIKATOR */}
                <aside className="rounded-3xl border border-slate-200/90 bg-white p-4 sm:p-5 shadow-sm lg:sticky lg:top-20">
                  {/* Pencarian Indikator */}
                  <label htmlFor="dashboard-search" className="sr-only">
                    Cari indikator
                  </label>
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="dashboard-search"
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      placeholder="Cari indikator atau tema…"
                      className="min-h-11 w-full rounded-2xl border border-slate-200 bg-[#f6f6f2] py-2.5 pl-10 pr-9 text-sm font-medium text-[#131c29] placeholder:text-slate-400 transition-colors focus:border-[#0054a6] focus:bg-white focus:outline-none"
                    />
                    {search && (
                      <button
                        type="button"
                        onClick={() => setSearch("")}
                        aria-label="Hapus kata pencarian"
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  {/* Filter Tema: Chip Pills jika <= 6 tema, atau Select Kustom jika > 6 */}
                  {themes.length <= 6 ? (
                    <div
                      className="mt-3 flex flex-wrap gap-1.5"
                      role="group"
                      aria-label="Saring tema indikator"
                    >
                      {themes.map((itemTema) => {
                        const aktifChip = theme === itemTema;
                        return (
                          <button
                            key={itemTema}
                            type="button"
                            onClick={() => setTheme(itemTema)}
                            aria-pressed={aktifChip}
                            className={`min-h-9 rounded-full px-3 text-xs font-bold transition-colors ${
                              aktifChip
                                ? "bg-[#141f2e] text-white shadow-xs"
                                : "border border-slate-200 bg-[#f6f6f2] text-[#526073] hover:border-slate-300 hover:text-[#131c29]"
                            }`}
                          >
                            {itemTema}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="mt-3">
                      <SelectKontrol label="Tema" value={theme} onChange={setTheme}>
                        {themes.map((itemTema) => (
                          <option key={itemTema}>{itemTema}</option>
                        ))}
                      </SelectKontrol>
                    </div>
                  )}

                  {/* Daftar Kartu Indikator */}
                  <div className="mt-4 max-h-[540px] space-y-2 overflow-y-auto pr-0.5">
                    {datasets.map((item) => {
                      const aktifKartu = selectedSlug === item.slug;
                      const gaya = temaStyle(item.tema);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => selectDataset(item.slug, false)}
                          aria-current={aktifKartu ? "true" : undefined}
                          className={`group flex min-h-11 w-full items-start justify-between gap-3 rounded-2xl border p-3.5 text-left transition-all focus-visible:outline-2 focus-visible:outline-[#0054a6] ${
                            aktifKartu
                              ? "border-[#141f2e] bg-[#141f2e] text-white shadow-md"
                              : "border-slate-200/80 bg-[#f6f6f2]/70 text-[#131c29] hover:border-[#0054a6]/40 hover:bg-white"
                          }`}
                        >
                          <div className="min-w-0">
                            <span className="block text-sm font-bold leading-snug">
                              {item.nama}
                            </span>
                            <span
                              className={`mt-1.5 inline-flex items-center gap-1.5 text-[11px] font-medium ${
                                aktifKartu ? "text-sky-200" : "text-[#526073]"
                              }`}
                            >
                              <span
                                aria-hidden="true"
                                className={`h-2 w-2 rounded-full ${
                                  aktifKartu ? "bg-sky-300" : gaya.dot
                                }`}
                              />
                              <span>{item.tema}</span>
                              <span>·</span>
                              <span className="pesta-mono">
                                {!item.latestPeriod ? "Belum tersedia" : item.latestPeriod}
                              </span>
                            </span>
                          </div>
                          <ArrowUpRight
                            className={`mt-0.5 h-4 w-4 shrink-0 transition-transform ${
                              aktifKartu
                                ? "text-sky-300"
                                : "text-slate-400 opacity-60 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#0054a6]"
                            }`}
                          />
                        </button>
                      );
                    })}

                    {!datasets.length && (
                      <div className="rounded-2xl border border-dashed border-slate-200 py-10 text-center text-sm text-[#526073]">
                        Indikator tidak ditemukan.
                      </div>
                    )}
                  </div>
                </aside>

                {/* PANEL DETAIL, FILTER, VISUALISASI & TABEL */}
                <section className="min-w-0 rounded-3xl border border-slate-200/90 bg-white p-5 sm:p-7 shadow-sm">
                  <p className="sr-only" role="status" aria-live="polite">
                    {shareMessage ||
                      (loading
                        ? "Memuat data terverifikasi."
                        : detail
                        ? `${rows.length} observasi ditampilkan.`
                        : error ?? "Tidak ada dataset yang ditampilkan.")}
                  </p>

                  {loading && (
                    <div className="flex flex-col items-center justify-center gap-3 py-28 text-[#526073]">
                      <LoaderCircle className="h-6 w-6 animate-spin text-[#0054a6]" />
                      <p className="text-sm font-medium">Memuat data terverifikasi BPS…</p>
                    </div>
                  )}

                  {!loading && !detail && (
                    <div className="py-24 text-center">
                      <BarChart3 className="mx-auto mb-3 h-10 w-10 text-slate-400" />
                      <p className="font-bold text-[#131c29]">
                        {error ??
                          (initialLoadError
                            ? "Katalog indikator belum dapat dimuat."
                            : search && !datasets.length
                            ? "Tidak ada indikator yang cocok."
                            : initialDatasets.length
                            ? "Pilih indikator di sebelah kiri untuk menampilkan data."
                            : "Belum ada dataset terpublikasi.")}
                      </p>
                      {(error || initialLoadError) && (
                        <button
                          type="button"
                          onClick={() => {
                            if (initialLoadError) {
                              window.location.reload();
                              return;
                            }
                            setLoading(true);
                            setError(null);
                            setReloadKey((value) => value + 1);
                          }}
                          className="mt-4 min-h-11 rounded-2xl bg-[#0054a6] px-5 text-sm font-bold text-white hover:bg-[#004080]"
                        >
                          Coba lagi
                        </button>
                      )}
                    </div>
                  )}

                  {!loading && detail && (
                    <>
                      {/* Kepala Indikator & Tombol Bagikan / CSV */}
                      <div className="flex flex-col gap-4 border-b border-slate-100 pb-6 md:flex-row md:items-start md:justify-between">
                        <div className="min-w-0 md:flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                                temaStyle(detail.dataset.tema).badge
                              }`}
                            >
                              {detail.dataset.tema}
                            </span>
                            {detail.dataset.satuan && (
                              <span className="pesta-mono rounded-full bg-[#f6f6f2] px-2.5 py-0.5 text-[11px] font-semibold text-[#526073]">
                                Satuan: {detail.dataset.satuan}
                              </span>
                            )}
                          </div>
                          <h3 className="pesta-display mt-2.5 text-2xl sm:text-3xl font-extrabold text-[#131c29]">
                            {detail.dataset.nama}
                          </h3>
                          {detail.dataset.definisi && (
                            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#526073]">
                              {detail.dataset.definisi}
                            </p>
                          )}
                        </div>

                        <div className="flex shrink-0 flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => void copyViewLink()}
                            className={`inline-flex min-h-11 items-center gap-2 rounded-2xl border px-4 text-xs font-bold transition-colors ${
                              shareMessage
                                ? "border-[#16794b]/40 bg-[#16794b]/10 text-[#16794b]"
                                : "border-slate-200 bg-[#f6f6f2] text-[#131c29] hover:border-[#0054a6]/40 hover:bg-white"
                            }`}
                          >
                            {shareMessage ? (
                              <Check className="h-4 w-4" />
                            ) : (
                              <Copy className="h-4 w-4 text-[#0054a6]" />
                            )}
                            <span>{shareMessage || "Salin tautan"}</span>
                          </button>

                          <a
                            href={`/api/data/datasets/${detail.dataset.slug}/csv${
                              csvParams.size ? `?${csvParams}` : ""
                            }`}
                            className="inline-flex min-h-11 items-center gap-2 rounded-2xl bg-[#141f2e] px-4 text-xs font-bold text-white shadow-xs hover:bg-[#0054a6] transition-colors"
                          >
                            <Download className="h-4 w-4" />
                            <span>Unduh CSV</span>
                          </a>
                        </div>
                      </div>

                      {/* BILAH FILTER TERPADU (tanpa panah select patah & ringkas saat 1 wilayah) */}
                      <div className="mt-6 rounded-2xl border border-slate-200/80 bg-[#fafaf8] p-4">
                        <div className="flex flex-wrap items-end gap-3">
                          <SelectKontrol label="Periode" value={period} onChange={setPeriod}>
                            <option value="">Semua periode</option>
                            {detail.periods.map((item) => (
                              <option key={item.kode} value={item.kode}>
                                {item.label}
                              </option>
                            ))}
                          </SelectKontrol>

                          {multiLevel && (
                            <SelectKontrol
                              label="Level wilayah"
                              value={level}
                              onChange={(val) => {
                                setLevel(val);
                                setArea("");
                                setMapParent(null);
                              }}
                            >
                              <option value="">Semua level</option>
                              {detail.dataset.levels.map((item) => (
                                <option key={item} value={item}>
                                  {item}
                                </option>
                              ))}
                            </SelectKontrol>
                          )}

                          {multiArea && (
                            <SelectKontrol label="Wilayah" value={area} onChange={setArea}>
                              <option value="">Semua wilayah</option>
                              {areaFiltered.map((item) => (
                                <option key={`${item.level}-${item.kode}`} value={item.kode}>
                                  {item.nama}
                                </option>
                              ))}
                            </SelectKontrol>
                          )}

                          {Object.entries(detail.dimensionOptions).map(([key, options]) => (
                            <SelectKontrol
                              key={key}
                              label={key}
                              value={dimensions[key] ?? ""}
                              onChange={(val) =>
                                setDimensions((old) => ({ ...old, [key]: val }))
                              }
                            >
                              <option value="">Semua</option>
                              {options.map((option) => (
                                <option key={option} value={option}>
                                  {option}
                                </option>
                              ))}
                            </SelectKontrol>
                          ))}

                          <button
                            type="button"
                            onClick={resetFilters}
                            disabled={!adaFilterAktif}
                            className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-bold text-[#526073] transition-colors hover:border-slate-300 hover:text-[#131c29] disabled:cursor-not-allowed disabled:opacity-45"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                            <span>Reset</span>
                          </button>
                        </div>

                        {/* Lencana Konteks Wilayah Ringkas saat dataset tingkat Kabupaten tunggal */}
                        {(!multiLevel || !multiArea) && detail.areas[0] && (
                          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 pt-3 text-xs text-[#526073]">
                            <span className="inline-flex items-center gap-1.5 font-medium">
                              <MapPin className="h-3.5 w-3.5 text-[#0054a6]" />
                              <span>
                                Cakupan wilayah:{" "}
                                <strong className="text-[#131c29]">
                                  {detail.areas[0].nama}
                                </strong>{" "}
                                (tingkat {detail.areas[0].level})
                              </span>
                            </span>
                            <span className="pesta-mono text-[11px] font-semibold text-[#16794b]">
                              {rows.length} observasi tampil
                            </span>
                          </div>
                        )}
                      </div>

                      {/* TAB VISUALISASI SEGMENTED PILL */}
                      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                        <div
                          className="inline-flex flex-wrap items-center gap-1 rounded-2xl border border-slate-200/80 bg-[#f4f4ef] p-1"
                          role="group"
                          aria-label="Jenis visualisasi"
                        >
                          {Object.entries(visualLabels).map(([key, labelText]) => {
                            const Icon =
                              key === "map"
                                ? MapIcon
                                : key === "line"
                                ? LineChart
                                : key === "composition"
                                ? PieChart
                                : key === "bar" || key === "number"
                                ? BarChart3
                                : Table2;
                            const mapUnavailable =
                              key === "map" &&
                              !detail.dataset.levels.some(
                                (item) => item === "kecamatan" || item === "desa"
                              );
                            const aktifTab = view === key;

                            return (
                              <button
                                key={key}
                                type="button"
                                disabled={mapUnavailable}
                                aria-pressed={aktifTab}
                                title={
                                  mapUnavailable
                                    ? "Peta aktif untuk indikator tingkat kecamatan atau desa"
                                    : undefined
                                }
                                onClick={() => setView(key as keyof typeof visualLabels)}
                                className={`inline-flex min-h-11 sm:min-h-10 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all disabled:cursor-not-allowed disabled:opacity-40 ${
                                  aktifTab
                                    ? "bg-[#141f2e] text-white shadow-xs"
                                    : "text-[#526073] hover:bg-white/80 hover:text-[#131c29]"
                                }`}
                              >
                                <Icon className="h-3.5 w-3.5" />
                                <span>{labelText}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* PANGGUNG VISUALISASI */}
                      <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]">
                        <p className="sr-only">
                          Visualisasi {visualLabels[view]} menampilkan {rows.length} observasi.
                          Seluruh nilai yang sama tersedia pada tabel setelah visualisasi.
                        </p>
                        {view === "map" ? (
                          <ChoroplethMap
                            key={`${selectedLevel}-${mapParent ?? "semua"}`}
                            rows={rows.filter((row) => row.wilayahLevel === selectedLevel)}
                            level={selectedLevel}
                            parent={mapParent}
                            onResetParent={() => {
                              setMapParent(null);
                              setLevel("kecamatan");
                              setArea("");
                            }}
                            onDrillDown={(kode) => {
                              if (
                                selectedLevel === "kecamatan" &&
                                detail.dataset.levels.includes("desa")
                              ) {
                                setMapParent(kode);
                                setLevel("desa");
                                setArea("");
                              } else {
                                setArea(kode);
                              }
                            }}
                          />
                        ) : (
                          <DataChart rows={rows} type={view} />
                        )}
                      </div>

                      {/* TABEL DATA TERVERIFIKASI (HEADER STICKY & TANPA PENGULANGAN CATATAN) */}
                      <div className="mt-7">
                        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                          <h4 className="pesta-display text-sm font-extrabold text-[#131c29]">
                            Rincian Tabel Data
                          </h4>
                          <span className="pesta-mono text-[11px] font-semibold text-[#526073]">
                            {rows.length} baris terverifikasi
                          </span>
                        </div>

                        <div className="max-h-[440px] overflow-auto rounded-2xl border border-slate-200/90">
                          <table className="w-full min-w-[640px] text-left text-sm">
                            <caption className="sr-only">
                              Tabel data {detail.dataset.nama}
                            </caption>
                            <thead className="sticky top-0 z-10 bg-[#f4f5f2] text-[11px] font-bold uppercase tracking-wider text-[#526073]">
                              <tr>
                                <th className="px-4 py-3">Periode</th>
                                <th className="px-4 py-3">Wilayah</th>
                                <th className="px-4 py-3">Dimensi</th>
                                <th className="px-4 py-3 text-right">Nilai</th>
                                <th className="px-4 py-3">Satuan</th>
                                {tampilKolomCatatan && <th className="px-4 py-3">Catatan</th>}
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 bg-white">
                              {rows.map((row) => (
                                <tr
                                  key={row.id}
                                  className="transition-colors hover:bg-[#f6f9fc]"
                                >
                                  <td className="pesta-mono whitespace-nowrap px-4 py-3 font-semibold text-[#131c29]">
                                    {row.periode}
                                  </td>
                                  <td className="px-4 py-3">
                                    <span className="font-medium text-[#131c29]">
                                      {row.wilayahNama}
                                    </span>
                                    <span className="block text-[11px] capitalize text-[#526073]">
                                      {row.wilayahLevel}
                                    </span>
                                  </td>
                                  <td className="px-4 py-3 text-xs text-[#526073]">
                                    {Object.entries(row.dimensi)
                                      .map(([key, value]) => `${key}: ${value}`)
                                      .join(" · ") || "—"}
                                  </td>
                                  <td className="pesta-mono whitespace-nowrap px-4 py-3 text-right font-bold text-[#0054a6]">
                                    {formatValue(row.nilai)}
                                  </td>
                                  <td className="whitespace-nowrap px-4 py-3 text-xs text-[#526073]">
                                    {row.satuan ?? "—"}
                                  </td>
                                  {tampilKolomCatatan && (
                                    <td className="px-4 py-3 text-xs text-[#526073]">
                                      {row.catatan ?? "—"}
                                    </td>
                                  )}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                          {!rows.length && (
                            <p className="py-10 text-center text-sm text-[#526073]">
                              Data tidak tersedia untuk kombinasi filter ini.
                            </p>
                          )}
                        </div>

                        {catatanBersama && (
                          <div className="mt-3 rounded-2xl border border-slate-200/80 bg-[#f6f6f2] px-4 py-3 text-xs leading-relaxed text-[#526073]">
                            <span className="font-bold text-[#131c29]">Catatan data: </span>
                            {catatanBersama}
                          </div>
                        )}
                      </div>

                      {/* Kaki Sumber & Pembaruan Dataset */}
                      <footer className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-xs leading-5 text-[#526073]">
                        <div>
                          <p>
                            <span className="font-semibold text-[#131c29]">Sumber:</span>{" "}
                            {detail.dataset.sumberPublikasi ?? "Badan Pusat Statistik"}
                            {detail.dataset.sourceUrl && (
                              <>
                                {" · "}
                                <a
                                  className="inline-flex items-center gap-1 font-semibold text-[#0054a6] underline underline-offset-4 hover:text-[#003b75]"
                                  href={detail.dataset.sourceUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                >
                                  <span>Lihat sumber resmi</span>
                                  <ExternalLink className="h-3 w-3" />
                                </a>
                              </>
                            )}
                          </p>
                          <p className="mt-0.5 text-[11px]">
                            Pembaruan sumber:{" "}
                            {detail.dataset.sourceUpdatedAt
                              ? new Date(detail.dataset.sourceUpdatedAt).toLocaleDateString(
                                  "id-ID",
                                  {
                                    dateStyle: "long",
                                    timeZone: "Asia/Jakarta",
                                  }
                                )
                              : "Tidak dicantumkan"}
                            {" · Status: data resmi terverifikasi."}
                          </p>
                        </div>
                        <span className="pesta-mono rounded-full bg-[#16794b]/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#16794b]">
                          100% Nol Rupiah
                        </span>
                      </footer>
                    </>
                  )}
                </section>
              </div>
            </div>
          </section>
        </main>

        {/* FOOTER EDITORIAL RINGKAS DASHBOARD */}
        <footer className="border-t border-slate-800 bg-[#141f2e] text-slate-300">
          <div className="mx-auto flex max-w-[85rem] flex-col gap-6 px-5 py-10 sm:px-8 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-3.5">
              <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl bg-white p-1">
                <Image
                  src="/images/pesta_logo.png"
                  alt="Logo PeSTa"
                  width={36}
                  height={36}
                  className="h-full w-full object-contain"
                />
              </div>
              <div>
                <p className="pesta-display text-sm font-extrabold text-white">
                  PeSTa · BPS Kabupaten Musi Rawas
                </p>
                <p className="text-xs text-slate-400">
                  Dashboard Data Strategis Terverifikasi · Komplek Agropolitan Muara Beliti
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold">
              <Link href="/pesta" className="hover:text-white transition-colors">
                Portal PeSTa
              </Link>
              <Link href="/" className="hover:text-white transition-colors">
                Beranda Utama
              </Link>
              {tampilSinta && (
                <Link href="/sinta" className="text-sky-300 hover:text-white transition-colors">
                  Tanya Sinta AI
                </Link>
              )}
              <a
                href="https://musirawaskab.bps.go.id"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 hover:text-white transition-colors"
              >
                <span>musirawaskab.bps.go.id</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        </footer>

        <AccessibilityWidget />
      </div>
    </LazyMotion>
  );
}
