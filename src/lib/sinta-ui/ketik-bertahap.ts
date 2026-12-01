"use client";

import { useCallback, useEffect, useState } from "react";

/**
 * Tahap tampilan progresif untuk satu ucapan Sinta:
 * - "teks": paragraf utama sedang diketik perlahan
 * - "poin": daftar poin ringkas sedang muncul satu per satu
 * - "selesai": seluruh teks, poin, dan lampiran kartu siap tampil penuh
 */
export type TahapKetikSinta = "teks" | "poin" | "selesai";

/**
 * Fase sinkronisasi karakter Sinta 3D di Ruang PST Digital:
 * - "sambutan": kondisi awal (0 pertanyaan), balon sambutan tampil di panggung Sinta
 * - "menyimak": pengguna sedang mengetik di kolom input
 * - "berpikir": jeda singkat Sinta menyiapkan rujukan
 * - "mengetik": Sinta sedang mengetik perlahan jawaban di meja percakapan
 * - "siap": jawaban selesai disampaikan, Sinta siap membantu lagi
 */
export type FaseBicaraSinta =
  | "sambutan"
  | "menyimak"
  | "berpikir"
  | "mengetik"
  | "siap";

export interface HasilLangkahKetik {
  indeksBerikutnya: number;
  jedaMs: number;
}

/**
 * Menghitung potongan karakter & jeda alami agar ketikan terasa seperti
 * petugas manusia yang sedang berbicara/mengetik — cepat dan nyaman dibaca
 * baik untuk jawaban ringkas maupun jawaban panjang multi-paragraf.
 */
export function hitungLangkahKetik(
  teks: string,
  indeksSekarang: number
): HasilLangkahKetik {
  const panjangTotal = teks.length;

  // Kecepatan adaptif: makin panjang jawaban, potongan sedikit lebih lincah
  let ukuranPotong = 2;
  let jedaDasar = 24;
  if (panjangTotal > 520) {
    ukuranPotong = 5;
    jedaDasar = 16;
  } else if (panjangTotal > 260) {
    ukuranPotong = 3;
    jedaDasar = 20;
  }

  let indeksBerikutnya = Math.min(panjangTotal, indeksSekarang + ukuranPotong);

  // Jaga agar jeda antar-paragraf (\n\n) tidak terpotong setengah
  if (
    indeksBerikutnya < panjangTotal &&
    teks[indeksBerikutnya - 1] === "\n" &&
    teks[indeksBerikutnya] === "\n"
  ) {
    indeksBerikutnya = Math.min(panjangTotal, indeksBerikutnya + 1);
  }

  const potongan = teks.slice(indeksSekarang, indeksBerikutnya);
  const karakterAkhir = potongan[potongan.length - 1] ?? "";

  // Jeda napas halus pada tanda baca
  let tambahanJeda = 0;
  if (karakterAkhir === "\n") {
    tambahanJeda = 95;
  } else if (
    karakterAkhir === "." ||
    karakterAkhir === "!" ||
    karakterAkhir === "?"
  ) {
    tambahanJeda = 85;
  } else if (
    karakterAkhir === "," ||
    karakterAkhir === ";" ||
    karakterAkhir === ":"
  ) {
    tambahanJeda = 45;
  }

  return {
    indeksBerikutnya,
    jedaMs: jedaDasar + tambahanJeda,
  };
}

interface ProgresKetikState {
  id: string;
  indeksKarakter: number;
  jumlahPoin: number;
  dipaksaSelesai: boolean;
}

export interface OpsiUseKetikSinta {
  idKunci: string;
  teks: string;
  poinRingkas?: string[];
  kurangiGerak: boolean;
  aktif: boolean;
}

export interface HasilUseKetikSinta {
  teksTampil: string;
  jumlahPoinTampil: number;
  tahap: TahapKetikSinta;
  sedangBerjalan: boolean;
  percepatSekarang: () => void;
}

/**
 * Hook efek ketik bertahap adaptif yang kompatibel dengan React 19 & aksesibilitas
 * (`kurangiGerak` langsung menyelesaikan tampilan). Siap menerima aliran teks
 * bertahap ketika backend LLM streaming (/api/sinta/chat) dihubungkan nanti.
 */
export function useKetikSinta({
  idKunci,
  teks,
  poinRingkas,
  kurangiGerak,
  aktif,
}: OpsiUseKetikSinta): HasilUseKetikSinta {
  const totalPoin = poinRingkas?.length ?? 0;

  const [progres, setProgres] = useState<ProgresKetikState>(() => ({
    id: idKunci,
    indeksKarakter: aktif && !kurangiGerak ? 0 : teks.length,
    jumlahPoin: aktif && !kurangiGerak ? 0 : totalPoin,
    dipaksaSelesai: !aktif || kurangiGerak,
  }));

  const cocok = progres.id === idKunci;
  const dipaksaSelesai = cocok ? progres.dipaksaSelesai : false;
  const indeksKarakter = cocok ? Math.min(progres.indeksKarakter, teks.length) : 0;
  const jumlahPoin = cocok ? Math.min(progres.jumlahPoin, totalPoin) : 0;

  const langsungSelesai = !aktif || kurangiGerak || dipaksaSelesai;
  const teksSudahPenuh = langsungSelesai || indeksKarakter >= teks.length;
  const poinSudahPenuh = langsungSelesai || jumlahPoin >= totalPoin;

  useEffect(() => {
    if (langsungSelesai) return;

    if (indeksKarakter < teks.length) {
      const { indeksBerikutnya, jedaMs } = hitungLangkahKetik(
        teks,
        indeksKarakter
      );
      const timer = window.setTimeout(() => {
        setProgres({
          id: idKunci,
          indeksKarakter: indeksBerikutnya,
          jumlahPoin: 0,
          dipaksaSelesai: false,
        });
      }, jedaMs);
      return () => window.clearTimeout(timer);
    }

    if (jumlahPoin < totalPoin) {
      const timer = window.setTimeout(() => {
        setProgres({
          id: idKunci,
          indeksKarakter: teks.length,
          jumlahPoin: jumlahPoin + 1,
          dipaksaSelesai: false,
        });
      }, 145);
      return () => window.clearTimeout(timer);
    }
  }, [
    idKunci,
    teks,
    totalPoin,
    langsungSelesai,
    indeksKarakter,
    jumlahPoin,
  ]);

  const percepatSekarang = useCallback(() => {
    setProgres({
      id: idKunci,
      indeksKarakter: teks.length,
      jumlahPoin: totalPoin,
      dipaksaSelesai: true,
    });
  }, [idKunci, teks.length, totalPoin]);

  const tahap: TahapKetikSinta =
    teksSudahPenuh && poinSudahPenuh
      ? "selesai"
      : teksSudahPenuh
      ? "poin"
      : "teks";

  return {
    teksTampil: teksSudahPenuh ? teks : teks.slice(0, indeksKarakter),
    jumlahPoinTampil: poinSudahPenuh ? totalPoin : jumlahPoin,
    tahap,
    sedangBerjalan: tahap !== "selesai",
    percepatSekarang,
  };
}
