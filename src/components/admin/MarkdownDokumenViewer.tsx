"use client";

import { useState, type ReactNode } from "react";
import { Check, Copy, ExternalLink } from "lucide-react";
import MermaidDiagramView from "@/components/admin/MermaidDiagramView";

interface MarkdownDokumenViewerProps {
  konten: string;
  onPilihDokumen: (idAtauBerkas: string) => void;
}

function buatAnchorHeading(teks: string): string {
  return teks
    .toLowerCase()
    .replace(/[`*_~()[\]{}.,:;!?/\\'"“”‘’]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function BlokKode({ bahasa, kode }: { bahasa: string; kode: string }) {
  const [tersalin, setTersalin] = useState(false);

  const salin = async () => {
    try {
      await navigator.clipboard.writeText(kode);
      setTersalin(true);
      window.setTimeout(() => setTersalin(false), 1600);
    } catch {
      // Abaikan bila izin clipboard dibatasi
    }
  };

  return (
    <div className="my-4 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-[#141f2e] text-slate-100">
      <div className="px-3.5 py-2 border-b border-white/10 flex items-center justify-between gap-2 bg-white/5">
        <span className="font-mono text-[10.5px] uppercase tracking-wider text-sky-300 font-bold">
          {bahasa || "teks"}
        </span>
        <button
          type="button"
          onClick={salin}
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
        >
          {tersalin ? (
            <>
              <Check className="w-3 h-3 text-emerald-400" />
              <span className="text-emerald-300">Tersalin</span>
            </>
          ) : (
            <>
              <Copy className="w-3 h-3" />
              <span>Salin</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-4 overflow-x-auto text-xs leading-relaxed font-mono">
        <code>{kode}</code>
      </pre>
    </div>
  );
}

/**
 * Parser inline aman (murni React element, tanpa dangerouslySetInnerHTML).
 * Mendukung tautan internal `.md`, tautan eksternal, kode inline, tebal, & miring.
 */
function renderInline(
  teks: string,
  onPilihDokumen: (idAtauBerkas: string) => void,
  prefixKey: string
): ReactNode[] {
  const pola =
    /(\[([^\]]+)\]\(([^)]+)\)|`([^`]+)`|\*\*((?:[^*]|\*(?!\*))+)\*\*|\*([^*]+)\*)/g;
  const hasil: ReactNode[] = [];
  let posisi = 0;
  let cocok: RegExpExecArray | null;
  let idx = 0;

  while ((cocok = pola.exec(teks)) !== null) {
    if (cocok.index > posisi) {
      hasil.push(teks.slice(posisi, cocok.index));
    }

    const key = `${prefixKey}-${idx++}`;
    if (cocok[2] && cocok[3]) {
      const label = cocok[2];
      const href = cocok[3].trim();
      const adalahDocInternal = /^\.?\/?[a-z0-9._-]+\.md$/i.test(href);

      if (adalahDocInternal) {
        hasil.push(
          <button
            key={key}
            type="button"
            onClick={() => onPilihDokumen(href)}
            className="font-semibold text-[#0054a6] dark:text-sky-400 hover:underline underline-offset-2 cursor-pointer"
          >
            {renderInline(label, onPilihDokumen, `${key}-lbl`)}
          </button>
        );
      } else if (/^https?:\/\//i.test(href)) {
        hasil.push(
          <a
            key={key}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-0.5 font-semibold text-[#0054a6] dark:text-sky-400 hover:underline underline-offset-2"
          >
            <span>{label}</span>
            <ExternalLink className="w-3 h-3 inline shrink-0" />
          </a>
        );
      } else {
        hasil.push(
          <span
            key={key}
            className="font-semibold text-[#0054a6] dark:text-sky-400"
          >
            {label}
          </span>
        );
      }
    } else if (cocok[4]) {
      hasil.push(
        <code
          key={key}
          className="px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 font-mono text-[0.84em] text-[#0054a6] dark:text-sky-300"
        >
          {cocok[4]}
        </code>
      );
    } else if (cocok[5]) {
      hasil.push(
        <strong
          key={key}
          className="font-bold text-slate-900"
        >
          {renderInline(cocok[5], onPilihDokumen, `${key}-b`)}
        </strong>
      );
    } else if (cocok[6]) {
      hasil.push(
        <em key={key} className="italic">
          {cocok[6]}
        </em>
      );
    }

    posisi = cocok.index + cocok[0].length;
  }

  if (posisi < teks.length) {
    hasil.push(teks.slice(posisi));
  }

  return hasil;
}

function pisahSelTabel(baris: string): string[] {
  return baris
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((sel) => sel.trim());
}

/**
 * Renderer Markdown murni React untuk seluruh dokumen `doc/*.md` di Panel Admin.
 * Mendukung heading ber-anchor, tabel responsif, blockquote, daftar berurutan/tak
 * berurutan, blok kode, serta pratinjau visual diagram Mermaid tanpa dependency baru.
 */
export default function MarkdownDokumenViewer({
  konten,
  onPilihDokumen,
}: MarkdownDokumenViewerProps) {
  const barisList = konten.replace(/\r\n/g, "\n").split("\n");
  const elemen: ReactNode[] = [];
  let i = 0;

  while (i < barisList.length) {
    const baris = barisList[i];
    const trim = baris.trim();

    if (!trim) {
      i++;
      continue;
    }

    // 1. Fenced code block (```mermaid atau kode lainnya)
    if (trim.startsWith("```")) {
      const bahasa = trim.slice(3).trim().toLowerCase();
      const isiKode: string[] = [];
      i++;
      while (i < barisList.length && !barisList[i].trim().startsWith("```")) {
        isiKode.push(barisList[i]);
        i++;
      }
      i++; // lewati penutup ```
      const kodeGabung = isiKode.join("\n");

      if (bahasa === "mermaid") {
        elemen.push(<MermaidDiagramView key={`mmd-${i}`} kode={kodeGabung} />);
      } else {
        elemen.push(
          <BlokKode key={`code-${i}`} bahasa={bahasa} kode={kodeGabung} />
        );
      }
      continue;
    }

    // 2. Garis pemisah horizontal
    if (/^(-{3,}|\*{3,})$/.test(trim)) {
      elemen.push(
        <hr
          key={`hr-${i}`}
          className="my-6 border-slate-200/90 dark:border-slate-800"
        />
      );
      i++;
      continue;
    }

    // 3. Heading H1–H4
    const mHead = trim.match(/^(#{1,4})\s+(.+)$/);
    if (mHead) {
      const level = mHead[1].length;
      const teks = mHead[2].trim();
      const anchor = buatAnchorHeading(teks);

      if (level === 1) {
        elemen.push(
          <h1
            key={`h1-${i}`}
            id={anchor}
            className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight pb-3 border-b border-slate-200 mb-4 scroll-mt-20"
          >
            {renderInline(teks, onPilihDokumen, `h1-${i}`)}
          </h1>
        );
      } else if (level === 2) {
        elemen.push(
          <h2
            key={`h2-${i}`}
            id={anchor}
            className="text-lg font-extrabold text-slate-900 mt-7 mb-3 flex items-center gap-2 scroll-mt-20"
          >
            <span
              aria-hidden="true"
              className="w-1 h-5 rounded-full bg-[#0054a6] shrink-0"
            />
            <span>{renderInline(teks, onPilihDokumen, `h2-${i}`)}</span>
          </h2>
        );
      } else if (level === 3) {
        elemen.push(
          <h3
            key={`h3-${i}`}
            id={anchor}
            className="text-base font-bold text-slate-800 mt-5 mb-2 scroll-mt-20"
          >
            {renderInline(teks, onPilihDokumen, `h3-${i}`)}
          </h3>
        );
      } else {
        elemen.push(
          <h4
            key={`h4-${i}`}
            id={anchor}
            className="text-sm font-bold text-[#0054a6] mt-4 mb-1.5 scroll-mt-20"
          >
            {renderInline(teks, onPilihDokumen, `h4-${i}`)}
          </h4>
        );
      }
      i++;
      continue;
    }

    // 4. Tabel Markdown
    if (
      trim.startsWith("|") &&
      i + 1 < barisList.length &&
      /^\|[\s:|-]+\|$/.test(barisList[i + 1].trim())
    ) {
      const headerSel = pisahSelTabel(trim);
      const alignSel = pisahSelTabel(barisList[i + 1]).map((a) => {
        if (a.startsWith(":") && a.endsWith(":")) return "text-center";
        if (a.endsWith(":")) return "text-right";
        return "text-left";
      });
      i += 2;
      const barisData: string[][] = [];
      while (i < barisList.length && barisList[i].trim().startsWith("|")) {
        barisData.push(pisahSelTabel(barisList[i]));
        i++;
      }

      elemen.push(
        <div
          key={`tbl-${i}`}
          className="my-4 overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800"
        >
          <table className="w-full text-xs sm:text-[13px] border-collapse">
            <thead>
              <tr className="bg-slate-100/90 dark:bg-slate-800/90 border-b border-slate-200 dark:border-slate-700">
                {headerSel.map((h, idx) => (
                  <th
                    key={`th-${idx}`}
                    className={`px-3.5 py-2.5 font-extrabold text-slate-900 whitespace-nowrap ${
                      alignSel[idx] ?? "text-left"
                    }`}
                  >
                    {renderInline(h, onPilihDokumen, `th-${i}-${idx}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 bg-white dark:bg-slate-900/60">
              {barisData.map((row, rIdx) => (
                <tr
                  key={`tr-${rIdx}`}
                  className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                >
                  {headerSel.map((_, cIdx) => (
                    <td
                      key={`td-${rIdx}-${cIdx}`}
                      className={`px-3.5 py-2.5 text-slate-700 dark:text-slate-200 align-top leading-relaxed ${
                        alignSel[cIdx] ?? "text-left"
                      }`}
                    >
                      {renderInline(
                        row[cIdx] ?? "",
                        onPilihDokumen,
                        `td-${i}-${rIdx}-${cIdx}`
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    // 5. Blockquote / Catatan
    if (trim.startsWith(">")) {
      const kutipan: string[] = [];
      while (i < barisList.length && barisList[i].trim().startsWith(">")) {
        kutipan.push(barisList[i].trim().replace(/^>\s?/, ""));
        i++;
      }
      elemen.push(
        <blockquote
          key={`bq-${i}`}
          className="my-4 rounded-xl border-l-4 border-[#0054a6] bg-slate-50 px-4 py-3 text-xs sm:text-sm text-slate-700 leading-relaxed space-y-1.5"
        >
          {kutipan.map((k, idx) => (
            <p key={`bqp-${idx}`}>
              {renderInline(k, onPilihDokumen, `bq-${i}-${idx}`)}
            </p>
          ))}
        </blockquote>
      );
      continue;
    }

    // 6. Daftar tak berurutan (- atau *)
    if (/^[-*]\s+/.test(trim)) {
      const butir: string[] = [];
      while (i < barisList.length && /^(\s*)[-*]\s+/.test(barisList[i])) {
        butir.push(barisList[i].replace(/^\s*[-*]\s+/, "").trim());
        i++;
      }
      elemen.push(
        <ul
          key={`ul-${i}`}
          className="my-3 space-y-1.5 pl-5 list-disc marker:text-[#0054a6] dark:marker:text-sky-400 text-sm text-slate-700 dark:text-slate-200 leading-relaxed"
        >
          {butir.map((b, idx) => (
            <li key={`li-${idx}`}>
              {renderInline(b, onPilihDokumen, `ul-${i}-${idx}`)}
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // 7. Daftar bernomor (1. 2. ...)
    if (/^\d+\.\s+/.test(trim)) {
      const butir: string[] = [];
      while (i < barisList.length && /^\s*\d+\.\s+/.test(barisList[i])) {
        butir.push(barisList[i].replace(/^\s*\d+\.\s+/, "").trim());
        i++;
      }
      elemen.push(
        <ol
          key={`ol-${i}`}
          className="my-3 space-y-1.5 pl-5 list-decimal marker:font-bold marker:text-[#0054a6] dark:marker:text-sky-400 text-sm text-slate-700 dark:text-slate-200 leading-relaxed"
        >
          {butir.map((b, idx) => (
            <li key={`oli-${idx}`}>
              {renderInline(b, onPilihDokumen, `ol-${i}-${idx}`)}
            </li>
          ))}
        </ol>
      );
      continue;
    }

    // 8. Paragraf biasa (gabungkan baris berdekatan hingga baris kosong atau blok baru)
    const paragrafBaris: string[] = [trim];
    i++;
    while (i < barisList.length) {
      const berikut = barisList[i].trim();
      if (
        !berikut ||
        berikut.startsWith("```") ||
        berikut.startsWith("#") ||
        berikut.startsWith("|") ||
        berikut.startsWith(">") ||
        /^[-*]\s+/.test(berikut) ||
        /^\d+\.\s+/.test(berikut) ||
        /^(-{3,}|\*{3,})$/.test(berikut)
      ) {
        break;
      }
      paragrafBaris.push(berikut);
      i++;
    }

    elemen.push(
      <p
        key={`p-${i}`}
        className="my-3 text-sm text-slate-700 dark:text-slate-200 leading-relaxed"
      >
        {renderInline(paragrafBaris.join(" "), onPilihDokumen, `p-${i}`)}
      </p>
    );
  }

  return <article className="min-w-0">{elemen}</article>;
}
