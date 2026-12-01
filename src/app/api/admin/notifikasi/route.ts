import { NextResponse } from "next/server";
import { count, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { contacts, pengaduans, permintaanData, vidconRequests } from "@/lib/db/schema";
import { getAdminSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

/**
 * Hitungan hal yang belum ditangani pada keempat kanal layanan warga, untuk
 * lonceng header dan lencana ringkas sidebar admin.
 *
 * Hanya mengembalikan angka hasil COUNT, bukan isi datanya — ringan untuk
 * polling berkala 60 detik pada Hostinger Business.
 */
async function hitung(query: PromiseLike<{ n: number }[]>): Promise<number> {
  const [row] = await query;
  return Number(row?.n ?? 0);
}

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  try {
    const [vidconBaru, permintaanDataBaru, aduanBaru, kontakBelumDibaca] = await Promise.all([
      hitung(
        db
          .select({ n: count() })
          .from(vidconRequests)
          .where(eq(vidconRequests.status, "PENDING"))
      ),
      hitung(
        db
          .select({ n: count() })
          .from(permintaanData)
          .where(eq(permintaanData.status, "PENDING"))
      ),
      hitung(
        db.select({ n: count() }).from(pengaduans).where(eq(pengaduans.status, "PENDING"))
      ),
      hitung(db.select({ n: count() }).from(contacts).where(eq(contacts.status, "UNREAD"))),
    ]);

    return NextResponse.json({
      success: true,
      total: vidconBaru + permintaanDataBaru + aduanBaru + kontakBelumDibaca,
      rincian: [
        { label: "Permohonan ViDCon menunggu", jumlah: vidconBaru, href: "/admin/vidcon" },
        {
          label: "Permintaan data menunggu",
          jumlah: permintaanDataBaru,
          href: "/admin/permintaan-data",
        },
        { label: "Aduan belum ditindaklanjuti", jumlah: aduanBaru, href: "/admin/pengaduan" },
        { label: "Pesan kontak belum dibaca", jumlah: kontakBelumDibaca, href: "/admin/contact" },
      ],
    });
  } catch (error) {
    console.error("API Admin Notifikasi Error:", error);
    return NextResponse.json(
      { success: false, message: "Gagal memuat notifikasi" },
      { status: 500 }
    );
  }
}
