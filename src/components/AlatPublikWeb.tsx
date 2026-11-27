"use client";

import { useEffect } from "react";
import { MCP_PATH, PUBLIC_TOOLS } from "@/lib/mcp-tools";

type Tool = (typeof PUBLIC_TOOLS)[number] & {
  execute: (input: unknown, context?: { signal?: AbortSignal }) => Promise<string>;
};
type ModelContext = {
  registerTool: (tool: Tool, options: { signal: AbortSignal }) => void | Promise<void>;
  unregisterTool?: (name: string) => void;
};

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
          async execute(input, context) {
            const response = await fetch(MCP_PATH, {
              method: "POST",
              credentials: "omit",
              signal: context?.signal ?? controller.signal,
              headers: { "Content-Type": "application/json", Accept: "application/json, text/event-stream" },
              body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: tool.name, arguments: input ?? {} } }),
            });
            if (!response.ok) throw new Error("Layanan data publik PeSTa belum dapat diakses.");
            const { result } = await response.json();
            if (!result || result.isError || typeof result.content?.[0]?.text !== "string") {
              throw new Error("Masukan tidak sah atau data publik belum tersedia.");
            }
            return result.content[0].text;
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
