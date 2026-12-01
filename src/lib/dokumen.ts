import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";

/**
 * Loader sisi server untuk membaca berkas dokumentasi Markdown dari folder `doc/`.
 * Hanya mengizinkan berkas `.md` tingkat atas yang benar-benar ada di dalam `DOC_ROOT`
 * (whitelist ketat — kebal terhadap path traversal).
 */
const DOC_ROOT = path.join(process.cwd(), "doc");
const POLA_NAMA_BERKAS = /^[a-z0-9][a-z0-9._-]*\.md$/i;

export interface ItemDaftarIsi {
  level: 2 | 3;
  teks: string;
  anchor: string;
}

export interface RingkasanDokumen {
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

export interface DetailDokumen extends RingkasanDokumen {
  konten: string;
  kontenMentah: string;
  daftarIsi: ItemDaftarIsi[];
}

export function buatAnchorHeading(teks: string): string {
  return teks
    .toLowerCase()
    .replace(/[`*_~()[\]{}.,:;!?/\\'"“”‘’]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function parseFrontmatter(mentah: string): {
  meta: Record<string, string>;
  isi: string;
} {
  const normal = mentah.replace(/\r\n/g, "\n");
  if (!normal.startsWith("---\n")) {
    return { meta: {}, isi: normal };
  }

  const akhir = normal.indexOf("\n---\n", 4);
  if (akhir === -1) {
    return { meta: {}, isi: normal };
  }

  const blok = normal.slice(4, akhir);
  const isi = normal.slice(akhir + 5).trimStart();
  const meta: Record<string, string> = {};

  for (const baris of blok.split("\n")) {
    const cocok = baris.match(/^([a-zA-Z0-9_-]+)\s*:\s*(.*)$/);
    if (!cocok) continue;
    const kunci = cocok[1].trim();
    let nilai = cocok[2].trim();
    if (
      (nilai.startsWith('"') && nilai.endsWith('"')) ||
      (nilai.startsWith("'") && nilai.endsWith("'"))
    ) {
      nilai = nilai.slice(1, -1);
    }
    meta[kunci] = nilai;
  }

  return { meta, isi };
}

function bersihkanTeksHeading(teks: string): string {
  return teks
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .trim();
}

function ekstrakDaftarIsi(isiMarkdown: string): ItemDaftarIsi[] {
  const hasil: ItemDaftarIsi[] = [];
  let diDalamKode = false;

  for (const baris of isiMarkdown.split("\n")) {
    if (baris.trim().startsWith("```")) {
      diDalamKode = !diDalamKode;
      continue;
    }
    if (diDalamKode) continue;

    const m2 = baris.match(/^##\s+(.+)$/);
    if (m2) {
      const mentah = m2[1].trim();
      hasil.push({
        level: 2,
        teks: bersihkanTeksHeading(mentah),
        anchor: buatAnchorHeading(mentah),
      });
      continue;
    }
    const m3 = baris.match(/^###\s+(.+)$/);
    if (m3) {
      const mentah = m3[1].trim();
      hasil.push({
        level: 3,
        teks: bersihkanTeksHeading(mentah),
        anchor: buatAnchorHeading(mentah),
      });
    }
  }

  return hasil;
}

function bentukRingkasan(
  namaBerkas: string,
  meta: Record<string, string>,
  isi: string,
  ukuranByte: number
): RingkasanDokumen {
  const idDefault = namaBerkas.replace(/\.md$/i, "").toLowerCase();
  const judulBarisPertama =
    isi.match(/^#\s+(.+)$/m)?.[1]?.trim() ?? idDefault;
  const jumlahDiagram = (isi.match(/```mermaid\b/g) ?? []).length;
  const urutanAngka = Number(meta.urutan);

  return {
    id: meta.id?.trim() || idDefault,
    namaBerkas,
    judul: meta.judul?.trim() || judulBarisPertama,
    kategori: meta.kategori?.trim() || "Dokumentasi",
    urutan: Number.isFinite(urutanAngka) ? urutanAngka : 99,
    versi: meta.versi?.trim() || "v1",
    status: meta.status?.trim() || "Aktif",
    terakhirDiperbarui: meta.terakhir_diperbarui?.trim() || "-",
    ringkasan: meta.ringkasan?.trim() || "",
    ukuranByte,
    jumlahDiagram,
  };
}

async function daftarBerkasMdAman(): Promise<string[]> {
  try {
    const entri = await readdir(DOC_ROOT, { withFileTypes: true });
    return entri
      .filter((e) => e.isFile() && POLA_NAMA_BERKAS.test(e.name))
      .map((e) => e.name)
      .sort((a, b) => a.localeCompare(b));
  } catch {
    return [];
  }
}

export async function ambilDaftarDokumen(): Promise<RingkasanDokumen[]> {
  const berkas = await daftarBerkasMdAman();
  const daftar: RingkasanDokumen[] = [];

  for (const namaBerkas of berkas) {
    const fullPath = path.join(DOC_ROOT, namaBerkas);
    const [mentah, info] = await Promise.all([
      readFile(fullPath, "utf8"),
      stat(fullPath),
    ]);
    const { meta, isi } = parseFrontmatter(mentah);
    daftar.push(bentukRingkasan(namaBerkas, meta, isi, info.size));
  }

  return daftar.sort(
    (a, b) => a.urutan - b.urutan || a.namaBerkas.localeCompare(b.namaBerkas)
  );
}

/**
 * Mengambil satu dokumen berdasar `id` frontmatter atau nama berkas tanpa `.md`.
 * Pencocokan dilakukan murni terhadap daftar whitelist file aktual di `DOC_ROOT`.
 */
export async function ambilDetailDokumen(
  kunci: string
): Promise<DetailDokumen | null> {
  const bersih = kunci.trim().replace(/^\.\//, "").replace(/\.md$/i, "");
  if (!bersih || bersih.includes("..") || bersih.includes("/") || bersih.includes("\\")) {
    return null;
  }

  const berkas = await daftarBerkasMdAman();

  for (const namaBerkas of berkas) {
    const fullPath = path.join(DOC_ROOT, namaBerkas);
    const [mentah, info] = await Promise.all([
      readFile(fullPath, "utf8"),
      stat(fullPath),
    ]);
    const { meta, isi } = parseFrontmatter(mentah);
    const ringkas = bentukRingkasan(namaBerkas, meta, isi, info.size);
    const basisNama = namaBerkas.replace(/\.md$/i, "").toLowerCase();

    if (
      ringkas.id.toLowerCase() === bersih.toLowerCase() ||
      basisNama === bersih.toLowerCase()
    ) {
      return {
        ...ringkas,
        konten: isi,
        kontenMentah: mentah,
        daftarIsi: ekstrakDaftarIsi(isi),
      };
    }
  }

  return null;
}
