"use client";

import { useEffect, type FormEvent } from "react";
import { MAX_QUERY_LENGTH, MCP_PATH, PUBLIC_TOOLS } from "@/lib/mcp-tools";

type Tool = (typeof PUBLIC_TOOLS)[number] & {
  execute: (input: unknown, context?: { signal?: AbortSignal }) => Promise<string>;
};
type ModelContext = {
  registerTool: (tool: Tool, options: { signal: AbortSignal }) => void | Promise<void>;
  unregisterTool?: (name: string) => void;
};

async function jalankanAlat(name: string, input: unknown, signal?: AbortSignal): Promise<string> {
  const response = await fetch(MCP_PATH, {
    method: "POST",
    credentials: "omit",
    signal,
    headers: { "Content-Type": "application/json", Accept: "application/json, text/event-stream" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: input ?? {} } }),
  });
  if (!response.ok) throw new Error("Layanan data publik PeSTa belum dapat diakses.");
  const { result } = await response.json();
  if (!result || result.isError || typeof result.content?.[0]?.text !== "string") {
    throw new Error("Masukan tidak sah atau data publik belum tersedia.");
  }
  return result.content[0].text;
}

type SubmitPencarian = SubmitEvent & {
  agentInvoked?: boolean;
  respondWith?: (result: Promise<string>) => void;
};

export function FormCariData() {
  function cari(event: FormEvent<HTMLFormElement>) {
    const submit = event.nativeEvent as SubmitPencarian;
    if (!submit.agentInvoked || !submit.respondWith) return;
    event.preventDefault();
    const query = new FormData(event.currentTarget).get("q");
    submit.respondWith(jalankanAlat("find_statistical_datasets", { query }));
  }

  return (
    <form
      action="/dashboard#jelajah-data"
      method="get"
      role="search"
      className="space-y-2"
      onSubmit={cari}
      {...{
        toolname: "browse_public_datasets",
        tooldescription: "Find published BPS Musi Rawas datasets by keyword.",
        toolautosubmit: "",
      }}
    >
      <label htmlFor="cari-data-beranda" className="text-sm font-semibold text-white">Cari indikator statistik</label>
      <div className="flex flex-wrap items-center gap-2">
        <input id="cari-data-beranda" type="search" name="q" required maxLength={MAX_QUERY_LENGTH} placeholder="Misalnya, penduduk" className="min-h-11 min-w-0 flex-1 rounded-lg border border-slate-500 bg-slate-950 px-3 text-sm text-white placeholder:text-slate-400" />
        <button type="submit" className="min-h-11 rounded-lg bg-cyan-200 px-3 text-sm font-semibold text-slate-950 hover:bg-cyan-100">Cari</button>
      </div>
    </form>
  );
}

export default function AlatPublikWeb() {
  useEffect(() => {
    const konteks = (document as Document & { modelContext?: ModelContext }).modelContext
      ?? (navigator as Navigator & { modelContext?: ModelContext }).modelContext;
    if (!konteks?.registerTool) return;

    const controller = new AbortController();
    const terdaftar: string[] = [];
    for (const tool of PUBLIC_TOOLS) {
      try {
        const hasil = konteks.registerTool({
          ...tool,
          execute(input, context) {
            return jalankanAlat(tool.name, input, context?.signal ?? controller.signal);
          },
        }, { signal: controller.signal });
        terdaftar.push(tool.name);
        void Promise.resolve(hasil).catch(() => {});
      } catch {
        // Browser yang sedang mengembangkan WebMCP dapat menolak pendaftaran.
      }
    }
    return () => {
      controller.abort();
      for (const name of terdaftar) konteks.unregisterTool?.(name);
    };
  }, []);
  return null;
}
