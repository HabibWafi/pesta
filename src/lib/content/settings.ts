import { unstable_cache } from "next/cache";
import { db } from "@/lib/db";
import { siteSettings } from "@/lib/db/schema";

/**
 * Pengaturan situs: konten yang berubah-ubah, disimpan di database supaya
 * bisa diubah dari admin tanpa deploy.
 *
 * Nilai bawaan di bawah ini adalah teks yang sebelumnya di-hardcode di
 * komponen. Ia dipakai sebagai cadangan bila kunci belum ada di database,
 * sehingga situs tidak pernah tampil kosong walau tabelnya belum diisi.
 */

export type GrupSetting = "kontak" | "peta" | "tampilan" | "istilah" | "vidcon";

type Definisi = {
  grup: GrupSetting;
  label: string;
  bawaan: string;
  /** Petunjuk singkat untuk petugas yang mengisinya di admin. */
  bantuan?: string;
  /** Bentuk isian di halaman admin. */
  jenis?: "teks" | "teks-panjang" | "saklar" | "pilihan";
  pilihan?: { nilai: string; label: string }[];
};

export const DEFINISI_SETTING = {
  // --- Kontak & alamat kantor ---
  "kontak.alamat": {
    grup: "kontak",
    label: "Alamat kantor",
    jenis: "teks-panjang",
    bawaan:
      "Jl. Pangeran Mohammad Amin, Komplek Perkantoran Agropolitan Muara Beliti, Musi Rawas, Sumatera Selatan",
  },
  "kontak.email": {
    grup: "kontak",
    label: "Email resmi",
    bawaan: "bps1605@bps.go.id",
  },
  "kontak.telepon": {
    grup: "kontak",
    label: "Telepon kantor",
    bawaan: "(0733) 7432008",
  },
  "kontak.whatsapp": {
    grup: "kontak",
    label: "WhatsApp layanan",
    bantuan: "Nomor Beregam. Format 62xxx, tanpa tanda + atau spasi.",
    bawaan: "6285169881015",
  },
  "kontak.jam_layanan": {
    grup: "kontak",
    label: "Jam layanan PST",
    jenis: "teks-panjang",
    bawaan: "Senin - Kamis: 08.00 - 15.30 WIB\nJumat: 08.00 - 16.00 WIB",
  },

  // --- Peta lokasi ---
  "peta.jenis": {
    grup: "peta",
    label: "Jenis peta",
    jenis: "pilihan",
    bantuan:
      "Google Hybrid tampil seperti saat membuka Google Maps. Tanpa API key " +
      "pun tetap jalan lewat embed klasik; isi GOOGLE_MAPS_EMBED_KEY di .env " +
      "bila ingin memakai jalur resmi yang lebih stabil.",
    pilihan: [
      { nilai: "google", label: "Google Hybrid (satelit + label)" },
      { nilai: "osm", label: "OpenStreetMap (tanpa API key, tanpa pelacakan)" },
    ],
    bawaan: "google",
  },
  "peta.lat": {
    grup: "peta",
    label: "Lintang (latitude)",
    bantuan: "Titik Kantor BPS Kabupaten Musi Rawas.",
    bawaan: "-3.2348302",
  },
  "peta.lng": {
    grup: "peta",
    label: "Bujur (longitude)",
    bawaan: "103.0115801",
  },
  "peta.zoom": {
    grup: "peta",
    label: "Tingkat perbesaran",
    bantuan:
      "Angka 1 (dunia) sampai 21 (paling dekat). 16 memperlihatkan kompleks " +
      "perkantoran beserta jalan sekitarnya; 18 ke atas terlalu rapat.",
    bawaan: "16",
  },
  "peta.judul": {
    grup: "peta",
    label: "Nama lokasi pada peta",
    bawaan: "Kantor BPS Kabupaten Musi Rawas",
  },

  // --- Saklar tampil tiap bagian landing ---
  "tampilan.testimoni": {
    grup: "tampilan",
    label: "Tampilkan bagian Testimoni",
    jenis: "saklar",
    bantuan:
      "Dimatikan sampai ada testimoni asli. Isi dulu di tab Testimoni, baru nyalakan.",
    bawaan: "0",
  },
  "tampilan.faq": {
    grup: "tampilan",
    label: "Tampilkan bagian FAQ",
    jenis: "saklar",
    bawaan: "1",
  },
  "tampilan.peta": {
    grup: "tampilan",
    label: "Tampilkan peta lokasi",
    jenis: "saklar",
    bawaan: "1",
  },
  "tampilan.inklusi": {
    grup: "tampilan",
    label: "Tampilkan bagian Layanan Inklusif",
    jenis: "saklar",
    bawaan: "1",
  },

  /*
   * Fitur yang masih dikembangkan.
   *
   * Bawaannya MATI, berbeda dari saklar tampilan lain di atas. Keduanya
   * belum siap dipakai warga, dan yang belum siap sebaiknya tidak terlihat
   * lebih dulu - bukan sebaliknya.
   *
   * Saklar ini tidak hanya menyembunyikan tombol di halaman depan; halaman
   * /sinta dan /dashboard ikut tertutup untuk publik. Menyembunyikan
   * tombolnya saja tidak cukup: tautannya bisa tersimpan di riwayat
   * peramban, dibagikan, atau terlanjur terindeks mesin pencari.
   *
   * Petugas yang sedang login TETAP bisa membukanya untuk memeriksa
   * kesiapannya, dengan penanda jelas bahwa halaman itu belum tayang.
   */
  "tampilan.sinta": {
    grup: "tampilan",
    label: "Tampilkan Sinta (asisten AI)",
    jenis: "saklar",
    bantuan:
      "Masih dikembangkan. Selama mati, halaman /sinta tidak bisa dibuka warga - " +
      "petugas yang login tetap bisa memeriksanya lebih dulu.",
    bawaan: "0",
  },
  "tampilan.dashboard": {
    grup: "tampilan",
    label: "Tampilkan Dashboard Data",
    jenis: "saklar",
    bantuan:
      "Perubahan saklar tersimpan langsung. Saat aktif, tautan Dashboard muncul di " +
      "navigasi dan halaman /dashboard dapat dibuka warga. Petugas tetap dapat " +
      "membuka pratayang saat saklar dimatikan.",
    bawaan: "0",
  },

  /*
   * --- Undangan ViDCon lewat WhatsApp ---
   *
   * Tautan rapat dan naskah undangannya disimpan di sini, bukan ditulis
   * tetap di kode. Tautan Zoom berganti saat akun atau jadwal rapat diatur
   * ulang, dan itu urusan petugas PST - bukan alasan untuk menunggu deploy.
   */
  "vidcon.zoom": {
    grup: "vidcon",
    label: "Tautan rapat ViDCon (Zoom)",
    bantuan:
      "Dipakai di setiap undangan yang dikirim ke warga. Ganti di sini bila " +
      "tautan rapatnya berubah - tidak perlu mengubah kode.",
    bawaan: "https://us06web.zoom.us/j/81168446026?pwd=265YNaiIJ9rFQaTcdBJozGOkgSj4mS.1",
  },
  "vidcon.undangan": {
    grup: "vidcon",
    label: "Naskah undangan ViDCon",
    jenis: "teks-panjang",
    bantuan:
      "Variabel yang tersedia: {nama} {instansi} {tanggal} {jam} {topik} {zoom} {tiket}. " +
      "Semuanya diisi otomatis dari permohonan warga.",
    bawaan:
      "🎥 *Undangan Konsultasi Statistik (ViDCon)*\n" +
      "BPS Kabupaten Musi Rawas\n\n" +
      "Halo *{nama}*, permohonan ViDCon Anda sudah kami *setujui*. 🎉\n\n" +
      "📌 *Rincian jadwal*\n" +
      "• Hari/tanggal: {tanggal}\n" +
      "• Pukul: {jam} WIB\n" +
      "• Topik: {topik}\n" +
      "• Nomor tiket: #{tiket}\n\n" +
      "🔗 *Tautan Zoom*\n{zoom}\n\n" +
      "Mohon bergabung 5 menit sebelum waktunya ya. Siapkan juga pertanyaan " +
      "atau data yang ingin dibahas supaya konsultasinya lebih terarah.\n\n" +
      "Berhalangan hadir atau ingin mengubah jadwal? Balas pesan ini saja, " +
      "nanti petugas kami bantu. 🙏",
  },

  // --- Label istilah ---
  // Dipisah ke pengaturan supaya perubahan pembahasaan berikutnya cukup
  // diedit di admin, tidak perlu deploy.
  "istilah.aduan_tab": {
    grup: "istilah",
    label: "Label tab formulir aduan",
    bawaan: "Form Aduan",
  },
  "istilah.aduan_kartu": {
    grup: "istilah",
    label: "Judul kartu aduan di halaman kontak",
    bawaan: "Form Aduan",
  },
  "istilah.aduan_judul": {
    grup: "istilah",
    label: "Judul lengkap kanal aduan",
    bawaan: "Aduan Internal BPS Musi Rawas",
  },
  "istilah.aduan_tombol": {
    grup: "istilah",
    label: "Teks tombol aduan",
    bawaan: "Buat Aduan",
  },
  "istilah.aduan_sukses": {
    grup: "istilah",
    label: "Pesan setelah aduan terkirim",
    bawaan: "Aduan Berhasil Terkirim!",
  },
} as const satisfies Record<string, Definisi>;

export type KunciSetting = keyof typeof DEFINISI_SETTING;

export type Pengaturan = Record<KunciSetting, string>;

/** Nilai bawaan lengkap, dipakai bila database belum diisi. */
export function pengaturanBawaan(): Pengaturan {
  const hasil = {} as Pengaturan;
  for (const [kunci, def] of Object.entries(DEFINISI_SETTING)) {
    hasil[kunci as KunciSetting] = def.bawaan;
  }
  return hasil;
}

function apakahGalatKoneksiLokal(error: unknown): boolean {
  if (process.env.NODE_ENV === "production") return false;
  let saat: unknown = error;
  for (let i = 0; i < 4 && saat; i += 1) {
    if (typeof saat === "object") {
      const rec = saat as { code?: unknown; message?: unknown; cause?: unknown };
      const kode = typeof rec.code === "string" ? rec.code : "";
      const pesan = typeof rec.message === "string" ? rec.message : "";
      if (
        kode === "ECONNREFUSED" ||
        kode === "ENOTFOUND" ||
        kode === "ETIMEDOUT" ||
        pesan.includes("ECONNREFUSED")
      ) {
        return true;
      }
      saat = rec.cause;
    } else {
      break;
    }
  }
  return false;
}

/**
 * Mencatat kegagalan pembacaan konten dari database.
 * Di lingkungan dev lokal saat MySQL sedang mati (`ECONNREFUSED`), pakai
 * `console.warn` agar Next.js Dev Overlay tidak memblokir layar dengan overlay
 * error merah sementara nilai cadangan tetap ditampilkan; di produksi tetap
 * mencatat lewat `console.error`.
 */
export function catatGalatKonten(konteks: string, error: unknown): void {
  if (apakahGalatKoneksiLokal(error)) {
    console.warn(`[dev] ${konteks} (MySQL lokal tidak aktif, memakai nilai bawaan).`);
    return;
  }
  console.error(`${konteks}:`, error);
}

const ambilPengaturanTercache = unstable_cache(
  async (): Promise<Pengaturan> => {
    const hasil = pengaturanBawaan();
    const baris = await db
      .select({ key: siteSettings.key, value: siteSettings.value })
      .from(siteSettings);
    for (const { key, value } of baris) {
      if (key in hasil && value !== null) {
        hasil[key as KunciSetting] = value;
      }
    }
    return hasil;
  },
  ["site-settings"],
  { tags: ["konten"], revalidate: 300 }
);

/**
 * Membaca seluruh pengaturan, digabung dengan nilai bawaan.
 *
 * Di-cache supaya setiap pengunjung tidak memukul MySQL. Ini penting:
 * Hostinger Business membatasi Entry Process, dan halaman utama adalah
 * halaman yang paling sering dibuka. Penangkapan galat diletakkan di luar
 * `unstable_cache` agar nilai cadangan tidak ikut tertahan 5 menit saat
 * MySQL pulih kembali.
 */
export async function ambilPengaturan(): Promise<Pengaturan> {
  try {
    return await ambilPengaturanTercache();
  } catch (error) {
    // Database bermasalah bukan alasan halaman publik ikut mati.
    catatGalatKonten("Gagal membaca site_settings, memakai nilai bawaan", error);
    return pengaturanBawaan();
  }
}

/** Membaca saklar tampil sebagai boolean. */
export function aktif(nilai: string | undefined): boolean {
  return nilai === "1" || nilai === "true";
}
