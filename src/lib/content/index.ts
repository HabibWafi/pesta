import { revalidatePath, unstable_cache, revalidateTag } from "next/cache";
import { asc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { faqs, testimonials, type Faq, type Testimonial } from "@/lib/db/schema";
import { catatGalatKonten } from "./settings";

export * from "./settings";

/**
 * Isi landing page yang dikelola dari admin.
 *
 * Semua query di-cache dengan tag "konten". Halaman admin memanggil
 * segarkanKonten() setelah menyimpan, sehingga perubahan langsung terlihat
 * tanpa menunggu masa cache habis.
 */

const ambilTestimoniTercache = unstable_cache(
  async (): Promise<Testimonial[]> => {
    return await db
      .select()
      .from(testimonials)
      .where(eq(testimonials.isPublished, true))
      .orderBy(asc(testimonials.sortOrder), asc(testimonials.id));
  },
  ["testimoni-tayang"],
  { tags: ["konten"], revalidate: 300 }
);

/** Testimoni yang layak tayang, urut sesuai pengaturan admin. */
export async function ambilTestimoni(): Promise<Testimonial[]> {
  try {
    return await ambilTestimoniTercache();
  } catch (error) {
    catatGalatKonten("Gagal membaca testimoni", error);
    return [];
  }
}

const ambilFaqTercache = unstable_cache(
  async (): Promise<Faq[]> => {
    return await db
      .select()
      .from(faqs)
      .where(eq(faqs.isPublished, true))
      .orderBy(asc(faqs.sortOrder), asc(faqs.id));
  },
  ["faq-tayang"],
  { tags: ["konten"], revalidate: 300 }
);

/** FAQ yang layak tayang, urut sesuai pengaturan admin. */
export async function ambilFaq(): Promise<Faq[]> {
  try {
    return await ambilFaqTercache();
  } catch (error) {
    catatGalatKonten("Gagal membaca FAQ", error);
    return [];
  }
}

/**
 * Dipanggil setelah admin menyimpan perubahan konten.
 *
 * `{ expire: 0 }` membuat cache langsung kedaluwarsa, bukan menunggu sisa
 * masa berlaku. Sejak Next 16 argumen profil ini wajib diisi.
 */
export function segarkanKonten(): void {
  revalidateTag("konten", { expire: 0 });
  revalidatePath("/", "page");
  revalidatePath("/dashboard", "page");
  revalidatePath("/sinta", "page");
}
