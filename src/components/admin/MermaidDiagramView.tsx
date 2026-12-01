"use client";

import { useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  Check,
  Code2,
  Copy,
  Database,
  GitBranch,
  Layers,
  Network,
  Workflow,
} from "lucide-react";

interface MermaidDiagramViewProps {
  kode: string;
}

type JenisDiagram = "flowchart" | "sequence" | "er" | "state" | "lainnya";

// ---------------------------------------------------------------------------
// 1. PARSER FLOWCHART (flowchart TB / TD / LR + subgraph + cylinder DB + edges)
// ---------------------------------------------------------------------------
interface FlowNode {
  id: string;
  baris: string[];
  adalahDb: boolean;
  subgraphId?: string;
}

interface FlowSubgraph {
  id: string;
  judul: string;
}

interface FlowEdge {
  dari: string;
  ke: string;
  label?: string;
  putus: boolean;
  duaArah: boolean;
}

interface DataFlowchart {
  arah: "TB" | "LR";
  subgraphs: FlowSubgraph[];
  nodes: Map<string, FlowNode>;
  edges: FlowEdge[];
}

function bersihkanLabel(mentah: string): string[] {
  return mentah
    .trim()
    .replace(/^["']|["']$/g, "")
    .replace(/<br\s*\/?>/gi, "\n")
    .split(/\\n|\n/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function parseFlowchart(kode: string): DataFlowchart {
  const barisList = kode.replace(/\r\n/g, "\n").split("\n");
  const header = barisList[0]?.trim() ?? "";
  const arah: "TB" | "LR" = /\b(LR|RL)\b/i.test(header) ? "LR" : "TB";

  const subgraphs: FlowSubgraph[] = [];
  const nodes = new Map<string, FlowNode>();
  const edges: FlowEdge[] = [];
  let subgraphAktif: string | undefined;

  const pastikanNode = (id: string, label?: string, adalahDb = false) => {
    const lama = nodes.get(id);
    if (!lama) {
      nodes.set(id, {
        id,
        baris: label ? bersihkanLabel(label) : [id],
        adalahDb,
        subgraphId: subgraphAktif,
      });
    } else if (label) {
      lama.baris = bersihkanLabel(label);
      if (adalahDb) lama.adalahDb = true;
      if (!lama.subgraphId && subgraphAktif) lama.subgraphId = subgraphAktif;
    }
  };

  for (let i = 1; i < barisList.length; i++) {
    const line = barisList[i].trim();
    if (!line || line.startsWith("%%")) continue;

    if (line === "end") {
      subgraphAktif = undefined;
      continue;
    }

    const mSub = line.match(/^subgraph\s+([a-zA-Z0-9_-]+)\s*(?:\[(.*)\])?$/);
    if (mSub) {
      const id = mSub[1];
      const judul = (mSub[2] ?? id).replace(/^["']|["']$/g, "").trim();
      subgraphs.push({ id, judul });
      subgraphAktif = id;
      continue;
    }

    // Deteksi rantai edge (termasuk multi-hop seperti A --> B --> C)
    if (/(<-->|-->|-\.->|---)/.test(line)) {
      const tokenPola = /\s*(<-->|-->|-\.->)\s*(?:\|([^|]+)\|)?\s*/g;
      const segmen: string[] = [];
      const panah: { putus: boolean; duaArah: boolean; label?: string }[] = [];
      let terakhir = 0;
      let match: RegExpExecArray | null;

      while ((match = tokenPola.exec(line)) !== null) {
        segmen.push(line.slice(terakhir, match.index).trim());
        panah.push({
          putus: match[1] === "-.->",
          duaArah: match[1] === "<-->",
          label: match[2]?.replace(/^["']|["']$/g, "").trim(),
        });
        terakhir = match.index + match[0].length;
      }
      segmen.push(line.slice(terakhir).trim());

      const ids: string[] = [];
      for (const s of segmen) {
        const mInline = s.match(/^([a-zA-Z0-9_-]+)(?:\[\((.*)\)\]|\[(.*)\]|\((.*)\))?$/);
        if (mInline) {
          const id = mInline[1];
          const label = mInline[2] ?? mInline[3] ?? mInline[4];
          pastikanNode(id, label, Boolean(mInline[2]));
          ids.push(id);
        }
      }

      for (let k = 0; k < panah.length; k++) {
        if (ids[k] && ids[k + 1]) {
          edges.push({
            dari: ids[k],
            ke: ids[k + 1],
            label: panah[k].label,
            putus: panah[k].putus,
            duaArah: panah[k].duaArah,
          });
        }
      }
      continue;
    }

    // Definisi node tunggal (DB cylinder atau kotak biasa)
    const mDb = line.match(/^([a-zA-Z0-9_-]+)\[\((.*)\)\]$/);
    if (mDb) {
      pastikanNode(mDb[1], mDb[2], true);
      continue;
    }
    const mBox = line.match(/^([a-zA-Z0-9_-]+)\[(.*)\]$/);
    if (mBox) {
      pastikanNode(mBox[1], mBox[2], false);
      continue;
    }
    const mRound = line.match(/^([a-zA-Z0-9_-]+)\((.*)\)$/);
    if (mRound) {
      pastikanNode(mRound[1], mRound[2], false);
    }
  }

  return { arah, subgraphs, nodes, edges };
}

function kelompokkanLapisan(
  nodes: Map<string, FlowNode>,
  edges: FlowEdge[]
): FlowNode[][] {
  const level = new Map<string, number>();
  for (const id of nodes.keys()) level.set(id, 0);

  for (let pass = 0; pass < nodes.size; pass++) {
    let berubah = false;
    for (const e of edges) {
      const lDari = level.get(e.dari) ?? 0;
      const lKe = level.get(e.ke) ?? 0;
      if (lKe <= lDari && e.dari !== e.ke) {
        level.set(e.ke, lDari + 1);
        berubah = true;
      }
    }
    if (!berubah) break;
  }

  const maxLevel = Math.max(0, ...Array.from(level.values()));
  const lapisan: FlowNode[][] = Array.from({ length: maxLevel + 1 }, () => []);
  for (const node of nodes.values()) {
    lapisan[level.get(node.id) ?? 0].push(node);
  }
  return lapisan.filter((g) => g.length > 0);
}

// ---------------------------------------------------------------------------
// 2. PARSER SEQUENCE DIAGRAM
// ---------------------------------------------------------------------------
interface SeqPeserta {
  id: string;
  label: string;
  aktor: boolean;
}

interface SeqItem {
  jenis: "pesan" | "blok";
  nomor?: number;
  dari?: string;
  ke?: string;
  teks: string;
  putus?: boolean;
  tipeBlok?: "alt" | "else";
}

interface DataSequence {
  peserta: SeqPeserta[];
  item: SeqItem[];
}

function parseSequence(kode: string): DataSequence {
  const peserta: SeqPeserta[] = [];
  const petaPeserta = new Set<string>();
  const item: SeqItem[] = [];
  let nomor = 1;

  const tambahPeserta = (id: string, label: string, aktor: boolean) => {
    if (!petaPeserta.has(id)) {
      petaPeserta.add(id);
      peserta.push({ id, label, aktor });
    }
  };

  for (const mentah of kode.replace(/\r\n/g, "\n").split("\n").slice(1)) {
    const line = mentah.trim();
    if (!line || line === "autonumber" || line === "end" || line.startsWith("%%")) {
      continue;
    }

    const mPeserta = line.match(
      /^(actor|participant)\s+([a-zA-Z0-9_-]+)(?:\s+as\s+(.+))?$/
    );
    if (mPeserta) {
      tambahPeserta(
        mPeserta[2],
        (mPeserta[3] ?? mPeserta[2]).trim(),
        mPeserta[1] === "actor"
      );
      continue;
    }

    const mAlt = line.match(/^(alt|else)\s+(.+)$/);
    if (mAlt) {
      item.push({
        jenis: "blok",
        tipeBlok: mAlt[1] as "alt" | "else",
        teks: mAlt[2].trim(),
      });
      continue;
    }

    const mPesan = line.match(
      /^([a-zA-Z0-9_-]+)\s*(-->>|->>|-->|->)\s*([a-zA-Z0-9_-]+)\s*:\s*(.+)$/
    );
    if (mPesan) {
      const dari = mPesan[1];
      const panah = mPesan[2];
      const ke = mPesan[3];
      tambahPeserta(dari, dari, false);
      tambahPeserta(ke, ke, false);
      item.push({
        jenis: "pesan",
        nomor: nomor++,
        dari,
        ke,
        teks: mPesan[4].trim(),
        putus: panah.startsWith("--"),
      });
    }
  }

  return { peserta, item };
}

// ---------------------------------------------------------------------------
// 3. PARSER ER DIAGRAM
// ---------------------------------------------------------------------------
interface ErKolom {
  tipe: string;
  nama: string;
  kunci?: string;
}

interface ErEntitas {
  nama: string;
  kolom: ErKolom[];
}

interface ErRelasi {
  dari: string;
  ke: string;
  label: string;
}

interface DataEr {
  entitas: ErEntitas[];
  relasi: ErRelasi[];
}

function parseErDiagram(kode: string): DataEr {
  const entitas: ErEntitas[] = [];
  const relasi: ErRelasi[] = [];
  let aktif: ErEntitas | null = null;

  for (const mentah of kode.replace(/\r\n/g, "\n").split("\n").slice(1)) {
    const line = mentah.trim();
    if (!line || line.startsWith("%%")) continue;

    if (line === "}") {
      if (aktif) {
        entitas.push(aktif);
        aktif = null;
      }
      continue;
    }

    const mEnt = line.match(/^([a-zA-Z0-9_-]+)\s*\{$/);
    if (mEnt) {
      aktif = { nama: mEnt[1], kolom: [] };
      continue;
    }

    if (aktif) {
      const bagian = line.split(/\s+/);
      if (bagian.length >= 2) {
        aktif.kolom.push({
          tipe: bagian[0],
          nama: bagian[1],
          kunci: bagian[2],
        });
      }
      continue;
    }

    const mRel = line.match(
      /^([a-zA-Z0-9_-]+)\s+[|o}{]+--[|o}{]+\s+([a-zA-Z0-9_-]+)\s*:\s*"?([^"]+)"?$/
    );
    if (mRel) {
      relasi.push({
        dari: mRel[1],
        ke: mRel[2],
        label: mRel[3].trim(),
      });
    }
  }

  return { entitas, relasi };
}

// ---------------------------------------------------------------------------
// 4. PARSER STATE DIAGRAM V2
// ---------------------------------------------------------------------------
interface StateTransisi {
  dari: string;
  ke: string;
  pemicu: string;
}

function parseStateDiagram(kode: string): {
  daftarState: string[];
  transisi: StateTransisi[];
} {
  const setState = new Set<string>();
  const transisi: StateTransisi[] = [];

  for (const mentah of kode.replace(/\r\n/g, "\n").split("\n").slice(1)) {
    const line = mentah.trim();
    if (!line || line.startsWith("%%")) continue;
    const m = line.match(/^(\[\*\]|[a-zA-Z0-9_-]+)\s*-->\s*(\[\*\]|[a-zA-Z0-9_-]+)\s*(?::\s*(.+))?$/);
    if (!m) continue;
    const dari = m[1];
    const ke = m[2];
    if (dari !== "[*]") setState.add(dari);
    if (ke !== "[*]") setState.add(ke);
    transisi.push({ dari, ke, pemicu: (m[3] ?? "").trim() });
  }

  return { daftarState: Array.from(setState), transisi };
}

// ---------------------------------------------------------------------------
// KOMPONEN UTAMA
// ---------------------------------------------------------------------------
export default function MermaidDiagramView({ kode }: MermaidDiagramViewProps) {
  const [modeKode, setModeKode] = useState(false);
  const [tersalin, setTersalin] = useState(false);

  const jenis: JenisDiagram = useMemo(() => {
    const baris1 = kode.trim().split("\n")[0]?.trim().toLowerCase() ?? "";
    if (baris1.startsWith("flowchart") || baris1.startsWith("graph")) return "flowchart";
    if (baris1.startsWith("sequencediagram")) return "sequence";
    if (baris1.startsWith("erdiagram")) return "er";
    if (baris1.startsWith("statediagram")) return "state";
    return "lainnya";
  }, [kode]);

  const dataFlow = useMemo(
    () => (jenis === "flowchart" ? parseFlowchart(kode) : null),
    [jenis, kode]
  );
  const dataSeq = useMemo(
    () => (jenis === "sequence" ? parseSequence(kode) : null),
    [jenis, kode]
  );
  const dataEr = useMemo(
    () => (jenis === "er" ? parseErDiagram(kode) : null),
    [jenis, kode]
  );
  const dataState = useMemo(
    () => (jenis === "state" ? parseStateDiagram(kode) : null),
    [jenis, kode]
  );

  const labelJenis =
    jenis === "flowchart"
      ? "Diagram Alur & Arsitektur"
      : jenis === "sequence"
      ? "Diagram Sekuens Interaksi"
      : jenis === "er"
      ? "Diagram Relasi Basis Data (ERD)"
      : jenis === "state"
      ? "Diagram Siklus Status"
      : "Diagram Mermaid";

  const IkonJenis =
    jenis === "er"
      ? Database
      : jenis === "sequence"
      ? Network
      : jenis === "state"
      ? GitBranch
      : jenis === "flowchart"
      ? Workflow
      : Layers;

  const salinKode = async () => {
    try {
      await navigator.clipboard.writeText(kode);
      setTersalin(true);
      window.setTimeout(() => setTersalin(false), 1600);
    } catch {
      // Abaikan bila izin clipboard dibatasi
    }
  };

  const warnaAksen = [
    "border-[#0054a6]/30 bg-[#0054a6]/6 dark:border-sky-500/30 dark:bg-sky-950/35",
    "border-[#16794b]/30 bg-[#16794b]/6 dark:border-emerald-500/30 dark:bg-emerald-950/35",
    "border-[#e07a16]/35 bg-[#e07a16]/6 dark:border-amber-500/30 dark:bg-amber-950/35",
    "border-slate-300 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/60",
  ];

  return (
    <figure className="my-5 rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
      {/* Header Diagram */}
      <div className="px-4 py-2.5 border-b border-slate-200/80 bg-slate-50 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <IkonJenis className="w-4 h-4 text-[#0054a6] shrink-0" />
          <span className="text-xs font-extrabold text-slate-900 truncate">
            {labelJenis}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-0.5">
            <button
              type="button"
              onClick={() => setModeKode(false)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-colors ${
                !modeKode
                  ? "bg-[#0054a6] text-white"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900"
              }`}
            >
              Pratinjau
            </button>
            <button
              type="button"
              onClick={() => setModeKode(true)}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold transition-colors ${
                modeKode
                  ? "bg-[#0054a6] text-white"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900"
              }`}
            >
              <Code2 className="w-3 h-3" />
              <span>Mermaid</span>
            </button>
          </div>

          <button
            type="button"
            onClick={salinKode}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-[11px] font-semibold text-slate-600 dark:text-slate-200 transition-colors"
          >
            {tersalin ? (
              <>
                <Check className="w-3 h-3 text-[#16794b]" />
                <span className="text-[#16794b] dark:text-emerald-400">Tersalin</span>
              </>
            ) : (
              <>
                <Copy className="w-3 h-3" />
                <span>Salin</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Mode Kode Mentah Mermaid */}
      {modeKode || jenis === "lainnya" ? (
        <pre className="p-4 overflow-x-auto text-xs leading-relaxed font-mono bg-[#141f2e] text-slate-100">
          <code>{kode}</code>
        </pre>
      ) : (
        <div className="p-4 sm:p-5 overflow-x-auto bg-slate-50">
          {/* ===============================================================
              RENDERER 1: FLOWCHART (SUBGRAPH ATAU LAPISAN TOPOLOGIS)
             =============================================================== */}
          {dataFlow && (
            <div className="space-y-4">
              {dataFlow.subgraphs.length > 0 ? (
                <>
                  {/* Node lepas di atas subgraph jika ada */}
                  {Array.from(dataFlow.nodes.values()).some((n) => !n.subgraphId) && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                      {Array.from(dataFlow.nodes.values())
                        .filter((n) => !n.subgraphId)
                        .map((node) => (
                          <div
                            key={node.id}
                            className="rounded-xl border border-[#0054a6]/25 bg-white dark:bg-slate-900 px-3.5 py-2.5 shadow-2xs"
                          >
                            <p className="text-xs font-extrabold text-slate-900">
                              {node.baris[0]}
                            </p>
                            {node.baris.slice(1).map((b, i) => (
                              <p
                                key={`${node.id}-${i}`}
                                className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 leading-snug"
                              >
                                {b}
                              </p>
                            ))}
                          </div>
                        ))}
                    </div>
                  )}

                  {/* Kelompok Layer Subgraph */}
                  <div
                    className={`grid gap-3 ${
                      dataFlow.arah === "LR"
                        ? "grid-cols-1 lg:grid-cols-3"
                        : "grid-cols-1 md:grid-cols-2"
                    }`}
                  >
                    {dataFlow.subgraphs.map((sg, idx) => {
                      const anggota = Array.from(dataFlow.nodes.values()).filter(
                        (n) => n.subgraphId === sg.id
                      );
                      return (
                        <div
                          key={sg.id}
                          className={`rounded-2xl border p-3.5 space-y-2.5 ${
                            warnaAksen[idx % warnaAksen.length]
                          }`}
                        >
                          <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-900">
                            {sg.judul}
                          </p>
                          <div className="space-y-2">
                            {anggota.map((node) => (
                              <div
                                key={node.id}
                                className={`rounded-xl border px-3 py-2.5 shadow-2xs ${
                                  node.adalahDb
                                    ? "bg-[#141f2e] text-white border-slate-700"
                                    : "bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-700"
                                }`}
                              >
                                <div className="flex items-start gap-2">
                                  {node.adalahDb && (
                                    <Database className="w-3.5 h-3.5 text-amber-300 shrink-0 mt-0.5" />
                                  )}
                                  <div className="min-w-0">
                                    <p
                                      className={`text-xs font-extrabold leading-snug ${
                                        node.adalahDb
                                          ? "text-white"
                                          : "text-slate-900"
                                      }`}
                                    >
                                      {node.baris[0]}
                                    </p>
                                    {node.baris.slice(1).map((b, i) => (
                                      <p
                                        key={`${node.id}-b-${i}`}
                                        className={`text-[11px] mt-0.5 leading-snug ${
                                          node.adalahDb
                                            ? "text-slate-300"
                                            : "text-slate-600 dark:text-slate-300"
                                        }`}
                                      >
                                        {b}
                                      </p>
                                    ))}
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Alur Koneksi Antar-Komponen */}
                  {dataFlow.edges.length > 0 && (
                    <div className="rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900/90 p-3 space-y-2">
                      <p className="text-[10.5px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Alur Koneksi &amp; Relasi ({dataFlow.edges.length})
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {dataFlow.edges.map((e, i) => {
                          const nDari = dataFlow.nodes.get(e.dari)?.baris[0] ?? e.dari;
                          const nKe = dataFlow.nodes.get(e.ke)?.baris[0] ?? e.ke;
                          return (
                            <div
                              key={`${e.dari}-${e.ke}-${i}`}
                              className="inline-flex flex-wrap items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 text-[11px]"
                            >
                              <span className="font-bold text-slate-900">
                                {nDari}
                              </span>
                              <span className="text-[#0054a6] dark:text-sky-400 font-mono font-bold">
                                {e.duaArah ? "↔" : e.putus ? "⇢" : "→"}
                              </span>
                              {e.label && (
                                <span className="px-1.5 py-0.5 rounded bg-[#0054a6]/10 text-[#0054a6] dark:bg-sky-500/20 dark:text-sky-300 font-semibold text-[10px]">
                                  {e.label}
                                </span>
                              )}
                              <span className="font-bold text-slate-900">
                                {nKe}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                /* Flowchart tanpa subgraph: susun berdasar lapisan topologis */
                (() => {
                  const lapisan = kelompokkanLapisan(dataFlow.nodes, dataFlow.edges);
                  const horizontal = dataFlow.arah === "LR" && lapisan.length <= 5;
                  return (
                    <div
                      className={
                        horizontal
                          ? "flex flex-col lg:flex-row lg:items-stretch gap-2.5"
                          : "flex flex-col gap-2"
                      }
                    >
                      {lapisan.map((grup, idx) => (
                        <div
                          key={`layer-${idx}`}
                          className={
                            horizontal
                              ? "flex-1 flex flex-col lg:flex-row lg:items-center gap-2.5"
                              : "flex flex-col items-center gap-2"
                          }
                        >
                          <div
                            className={`w-full grid gap-2.5 ${
                              grup.length === 1
                                ? "grid-cols-1"
                                : grup.length === 2
                                ? "grid-cols-1 sm:grid-cols-2"
                                : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
                            }`}
                          >
                            {grup.map((node) => (
                              <div
                                key={node.id}
                                className={`rounded-xl border px-3.5 py-2.5 shadow-2xs ${
                                  idx === 0
                                    ? "bg-[#141f2e] text-white border-slate-700"
                                    : "bg-white dark:bg-slate-900 border-[#0054a6]/25 dark:border-sky-500/30"
                                }`}
                              >
                                <p
                                  className={`text-xs font-extrabold leading-snug ${
                                    idx === 0
                                      ? "text-white"
                                      : "text-slate-900"
                                  }`}
                                >
                                  {node.baris[0]}
                                </p>
                                {node.baris.slice(1).map((b, i) => (
                                  <p
                                    key={`${node.id}-${i}`}
                                    className={`text-[11px] mt-0.5 leading-snug ${
                                      idx === 0
                                        ? "text-slate-300"
                                        : "text-slate-600 dark:text-slate-300"
                                    }`}
                                  >
                                    {b}
                                  </p>
                                ))}
                              </div>
                            ))}
                          </div>
                          {idx < lapisan.length - 1 && (
                            <div
                              aria-hidden="true"
                              className="flex items-center justify-center text-[#0054a6] dark:text-sky-400 shrink-0"
                            >
                              {horizontal ? (
                                <ArrowRight className="w-4 h-4 rotate-90 lg:rotate-0" />
                              ) : (
                                <ArrowDown className="w-4 h-4" />
                              )}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  );
                })()
              )}
            </div>
          )}

          {/* ===============================================================
              RENDERER 2: SEQUENCE DIAGRAM (LIFELINES & PANAH BERNOMOR)
             =============================================================== */}
          {dataSeq && dataSeq.peserta.length > 0 && (
            <div className="min-w-[640px] space-y-3">
              {/* Baris Peserta / Aktor */}
              <div
                className="grid gap-2"
                style={{
                  gridTemplateColumns: `repeat(${dataSeq.peserta.length}, minmax(0, 1fr))`,
                }}
              >
                {dataSeq.peserta.map((p) => (
                  <div
                    key={p.id}
                    className={`rounded-xl border px-2.5 py-2 text-center shadow-2xs ${
                      p.aktor
                        ? "bg-[#141f2e] text-white border-slate-700"
                        : "bg-white dark:bg-slate-900 border-[#0054a6]/30 dark:border-sky-500/30 text-slate-900"
                    }`}
                  >
                    <p className="text-[11px] font-extrabold leading-tight">
                      {p.label}
                    </p>
                  </div>
                ))}
              </div>

              {/* Baris Pesan Berurutan */}
              <div className="relative space-y-2 pt-1">
                {dataSeq.item.map((it, idx) => {
                  if (it.jenis === "blok") {
                    return (
                      <div
                        key={`blk-${idx}`}
                        className={`px-3 py-1 rounded-lg border text-[11px] font-bold ${
                          it.tipeBlok === "alt"
                            ? "bg-[#e07a16]/10 border-[#e07a16]/30 text-[#b85d08] dark:text-amber-300"
                            : "bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
                        }`}
                      >
                        {it.tipeBlok === "alt" ? "Jika:" : "Selain itu:"} {it.teks}
                      </div>
                    );
                  }

                  const idxDari = dataSeq.peserta.findIndex((p) => p.id === it.dari);
                  const idxKe = dataSeq.peserta.findIndex((p) => p.id === it.ke);
                  const total = dataSeq.peserta.length;
                  const kiri = ((Math.min(idxDari, idxKe) + 0.5) / total) * 100;
                  const kanan = ((Math.max(idxDari, idxKe) + 0.5) / total) * 100;
                  const keKanan = idxKe >= idxDari;
                  const diriSendiri = idxDari === idxKe;

                  return (
                    <div
                      key={`msg-${idx}`}
                      className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/90 px-3 py-2 space-y-1.5"
                    >
                      <div className="flex items-center gap-2 text-xs">
                        <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#0054a6] text-white font-mono text-[10px] font-bold shrink-0">
                          {it.nomor}
                        </span>
                        <span className="font-bold text-slate-900">
                          {dataSeq.peserta[idxDari]?.label ?? it.dari}
                        </span>
                        <span className="font-mono text-[#0054a6] dark:text-sky-400 font-bold">
                          {it.putus ? "⇢" : "→"}
                        </span>
                        <span className="font-bold text-slate-900">
                          {dataSeq.peserta[idxKe]?.label ?? it.ke}
                        </span>
                        <span className="text-slate-400">·</span>
                        <span className="text-slate-700 dark:text-slate-200 font-medium">
                          {it.teks}
                        </span>
                      </div>

                      {/* Garis Arah Posisi Relatif */}
                      <div className="relative h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className={`absolute top-0 bottom-0 rounded-full ${
                            it.putus
                              ? "bg-[#16794b]/60 dark:bg-emerald-400/60"
                              : "bg-[#0054a6]/75 dark:bg-sky-400/80"
                          }`}
                          style={{
                            left: `${diriSendiri ? Math.max(0, kiri - 4) : kiri}%`,
                            width: `${diriSendiri ? 8 : Math.max(4, kanan - kiri)}%`,
                          }}
                        />
                        {!diriSendiri && (
                          <span
                            aria-hidden="true"
                            className="absolute -top-0.5 text-[9px] font-bold text-white"
                            style={{
                              left: keKanan ? `calc(${kanan}% - 10px)` : `${kiri}%`,
                            }}
                          >
                            {keKanan ? "▸" : "◂"}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ===============================================================
              RENDERER 3: ER DIAGRAM (KARTU TABEL + PK/FK/UK + RELASI)
             =============================================================== */}
          {dataEr && dataEr.entitas.length > 0 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {dataEr.entitas.map((ent) => (
                  <div
                    key={ent.nama}
                    className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden shadow-2xs"
                  >
                    <div className="px-3 py-1.5 bg-[#141f2e] text-white flex items-center gap-1.5">
                      <Database className="w-3 h-3 text-sky-300 shrink-0" />
                      <span className="font-mono text-[11px] font-bold truncate">
                        {ent.nama}
                      </span>
                    </div>
                    <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                      {ent.kolom.map((k) => (
                        <li
                          key={`${ent.nama}-${k.nama}`}
                          className="px-3 py-1 flex items-center justify-between gap-2 text-[11px]"
                        >
                          <span className="font-mono text-slate-900 truncate">
                            {k.nama}
                          </span>
                          <div className="flex items-center gap-1 shrink-0">
                            <span className="font-mono text-[10px] text-slate-400">
                              {k.tipe}
                            </span>
                            {k.kunci && (
                              <span
                                className={`px-1.5 py-0.5 rounded text-[9px] font-extrabold ${
                                  k.kunci === "PK"
                                    ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                                    : k.kunci === "FK"
                                    ? "bg-[#0054a6]/15 text-[#0054a6] dark:text-sky-300"
                                    : "bg-[#16794b]/15 text-[#16794b] dark:text-emerald-300"
                                }`}
                              >
                                {k.kunci}
                              </span>
                            )}
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              {dataEr.relasi.length > 0 && (
                <div className="rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-2">
                  <p className="text-[10.5px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Relasi Antar-Tabel ({dataEr.relasi.length})
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {dataEr.relasi.map((r, i) => (
                      <span
                        key={`${r.dari}-${r.ke}-${i}`}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-[11px]"
                      >
                        <code className="font-bold text-[#0054a6] dark:text-sky-300">
                          {r.dari}
                        </code>
                        <span className="text-slate-400">1 ── 0..N</span>
                        <code className="font-bold text-[#16794b] dark:text-emerald-300">
                          {r.ke}
                        </code>
                        <span className="text-slate-500 dark:text-slate-400">
                          ({r.label})
                        </span>
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ===============================================================
              RENDERER 4: STATE DIAGRAM V2
             =============================================================== */}
          {dataState && dataState.daftarState.length > 0 && (
            <div className="space-y-3.5">
              {/* Bar Status Utama */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#141f2e] text-white text-[11px] font-bold">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  <span>Mulai</span>
                </span>
                {dataState.daftarState.map((st, idx) => (
                  <div key={st} className="inline-flex items-center gap-2">
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                    <span
                      className={`px-3 py-1 rounded-full border text-xs font-extrabold ${
                        idx === dataState.daftarState.length - 1
                          ? "bg-[#16794b]/12 border-[#16794b]/35 text-[#16794b] dark:text-emerald-300"
                          : "bg-white dark:bg-slate-900 border-[#0054a6]/30 dark:border-sky-500/30 text-slate-900"
                      }`}
                    >
                      {st}
                    </span>
                  </div>
                ))}
              </div>

              {/* Daftar Transisi Status */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {dataState.transisi.map((tr, i) => (
                  <div
                    key={`${tr.dari}-${tr.ke}-${i}`}
                    className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-xs space-y-1"
                  >
                    <div className="flex items-center gap-1.5 font-bold">
                      <span className="text-[#0054a6] dark:text-sky-300">
                        {tr.dari === "[*]" ? "● Awal" : tr.dari}
                      </span>
                      <span className="text-slate-400">→</span>
                      <span className="text-[#16794b] dark:text-emerald-300">
                        {tr.ke === "[*]" ? "● Selesai" : tr.ke}
                      </span>
                    </div>
                    {tr.pemicu && (
                      <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                        {tr.pemicu}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </figure>
  );
}
