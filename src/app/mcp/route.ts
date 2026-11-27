import * as z from "zod";
import { aktif, ambilPengaturan } from "@/lib/content/settings";
import { getDashboardCatalog } from "@/lib/dashboard-data/queries";
import { headerBatasDashboard, periksaBatasDashboard } from "@/lib/dashboard-data/rate-limit";
import { MAX_QUERY_LENGTH, MCP_CAPABILITIES, MCP_PROTOCOL, MCP_SERVER, PUBLIC_TOOLS } from "@/lib/mcp-tools";
import { daftarHalamanPublik } from "@/lib/public-site";
import { BPS_PORTAL, SITE_ORIGIN } from "@/lib/site-identity";

export const runtime = "nodejs";

const MAX_BODY_BYTES = 16 * 1024;
const PROTOCOL_VERSIONS = new Set(["2025-03-26", "2025-06-18", MCP_PROTOCOL]);
const idSchema = z.union([z.string().max(128), z.number().int()]);
const pesanSchema = z.object({ jsonrpc: z.literal("2.0"), id: idSchema.optional(), method: z.string().min(1).max(128), params: z.record(z.string(), z.unknown()).optional() });
const inisialisasiSchema = z.object({ protocolVersion: z.string().min(1).max(40), clientInfo: z.object({ name: z.string(), version: z.string() }), capabilities: z.record(z.string(), z.unknown()) });
const panggilanSchema = z.object({ name: z.string().max(128), arguments: z.record(z.string(), z.unknown()).optional() });
const querySchema = z.strictObject({ query: z.string().trim().min(1).max(MAX_QUERY_LENGTH) });
const kosongSchema = z.strictObject({});

function asalDiizinkan(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin || origin === SITE_ORIGIN || origin === "https://www.bpskabmusirawas.com") return true;
  const url = new URL(req.url);
  const host = req.headers.get("host") ?? "";
  return (url.hostname === "127.0.0.1" || url.hostname === "localhost")
    && /^(?:127\.0\.0\.1|localhost)(?::\d+)?$/.test(host)
    && origin === `${url.protocol}//${host}`;
}

function galat(code: number, message: string, id: string | number | null = null, status = 200, headers?: HeadersInit) {
  const output = new Headers(headers);
  output.set("Cache-Control", "no-store");
  return Response.json({ jsonrpc: "2.0", id, error: { code, message } }, { status, headers: output });
}

export function GET(req: Request) {
  if (!asalDiizinkan(req)) return galat(-32000, "Origin not allowed", null, 403);
  return new Response(null, { status: 405, headers: { Allow: "POST", "Cache-Control": "no-store" } });
}

export const DELETE = GET;

async function bacaBadan(req: Request) {
  const pembaca = req.body?.getReader();
  if (!pembaca) throw new SyntaxError("Missing request body");
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let teks = "";
  let byte = 0;
  try {
    for (;;) {
      const { value, done } = await pembaca.read();
      if (done) break;
      byte += value.byteLength;
      if (byte > MAX_BODY_BYTES) {
        void pembaca.cancel().catch(() => {});
        return undefined;
      }
      teks += decoder.decode(value, { stream: true });
    }
    return JSON.parse(teks + decoder.decode()) as unknown;
  } finally {
    pembaca.releaseLock();
  }
}

function teksAlat(data: object) {
  return { content: [{ type: "text", text: JSON.stringify(data) }], structuredContent: data };
}

async function cariDataset(query: string) {
  const pengaturan = await ambilPengaturan();
  const portal = `${BPS_PORTAL}/statistics-table`;
  if (!aktif(pengaturan["tampilan.dashboard"])) return { tersedia: false, datasets: [], portal };

  const kata = query.toLocaleLowerCase("id");
  const katalog = await getDashboardCatalog();
  const datasets = katalog.filter(({ nama, tema, kode, levels }) =>
    levels.length > 0 && `${nama} ${tema} ${kode}`.toLocaleLowerCase("id").includes(kata),
  ).slice(0, 10).map(({ slug, nama, tema, satuan, sourceUrl }) => ({
    nama, tema, satuan, sumber: sourceUrl,
    website: `${SITE_ORIGIN}/dashboard?dataset=${encodeURIComponent(slug)}`,
    csv: `${SITE_ORIGIN}/api/data/datasets/${encodeURIComponent(slug)}/csv`,
  }));
  return { tersedia: true, datasets, portal };
}

export async function POST(req: Request) {
  if (!asalDiizinkan(req)) return galat(-32000, "Origin not allowed", null, 403);
  const batas = periksaBatasDashboard(req);
  const headers = new Headers(headerBatasDashboard(batas));
  headers.set("Cache-Control", "no-store");
  if (!batas.boleh) return galat(-32000, "Too many requests", null, 429, headers);
  if (req.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase() !== "application/json") {
    return galat(-32600, "Expected application/json", null, 415, headers);
  }
  if (Number(req.headers.get("content-length")) > MAX_BODY_BYTES) {
    return galat(-32600, "Request body too large", null, 413, headers);
  }
  const versiHeader = req.headers.get("mcp-protocol-version");
  if (versiHeader && !PROTOCOL_VERSIONS.has(versiHeader)) {
    return galat(-32600, "Unsupported MCP protocol version", null, 400, headers);
  }

  let badan: unknown;
  try {
    badan = await bacaBadan(req);
  } catch {
    return galat(-32700, "Invalid JSON", null, 400, headers);
  }
  if (badan === undefined) return galat(-32600, "Request body too large", null, 413, headers);
  const pesan = pesanSchema.safeParse(badan);
  if (!pesan.success) return galat(-32600, "Invalid JSON-RPC request", null, 400, headers);

  const { id, method, params } = pesan.data;
  if (id === undefined) return new Response(null, { status: 202, headers });
  const kirim = (result: object) => Response.json({ jsonrpc: "2.0", id, result }, { headers });
  const masukanSalah = () => galat(-32602, "Invalid parameters", id, 200, headers);

  if (method === "initialize") {
    const data = inisialisasiSchema.safeParse(params);
    if (!data.success) return masukanSalah();
    const versi = data.data.protocolVersion;
    return kirim({ protocolVersion: PROTOCOL_VERSIONS.has(versi) ? versi : MCP_PROTOCOL, serverInfo: MCP_SERVER, capabilities: MCP_CAPABILITIES });
  }
  if (method === "ping") return kirim({});
  if (method === "tools/list") return kirim({ tools: PUBLIC_TOOLS });
  if (method !== "tools/call") return galat(-32601, "Method not found", id, 200, headers);

  const panggilan = panggilanSchema.safeParse(params);
  if (!panggilan.success) return masukanSalah();
  const argumen = panggilan.data.arguments ?? {};
  try {
    if (panggilan.data.name === "list_public_pages" && kosongSchema.safeParse(argumen).success) {
      const halaman = await daftarHalamanPublik();
      return kirim(teksAlat({ halaman: halaman.map(({ path, title, description }) => ({ judul: title, deskripsi: description, url: `${SITE_ORIGIN}${path}` })) }));
    }
    if (panggilan.data.name === "find_statistical_datasets") {
      const input = querySchema.safeParse(argumen);
      if (input.success) return kirim(teksAlat(await cariDataset(input.data.query)));
    }
    return masukanSalah();
  } catch {
    return kirim({ content: [{ type: "text", text: "Data publik belum dapat dimuat." }], isError: true });
  }
}
