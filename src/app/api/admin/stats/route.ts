import { NextResponse } from "next/server";
import { and, asc, count, desc, eq, gte, inArray } from "drizzle-orm";
import { db } from "@/lib/db";
import { contacts, pengaduans, permintaanData, vidconRequests } from "@/lib/db/schema";
import { getAdminSession } from "@/lib/auth";
import { komponenWib } from "@/lib/waktu";

export const dynamic = "force-dynamic";

export interface ItemAntreanDashboard {
  id: number;
  kategori: "vidcon" | "data" | "aduan" | "pesan";
  nama: string;
  instansi: string | null;
  ringkasan: string;
  status: string;
  sumber: "WEB" | "WHATSAPP";
  prioritasInklusif: boolean;
  jadwal?: string;
  createdAt: string;
  href: string;
}

export interface JadwalVidconTerdekat {
  id: number;
  nama: string;
  asalInstansi: string;
  cakupan: string;
  tanggal: string;
  jam: string;
  status: string;
  prioritasInklusif: boolean;
}

async function hitung(query: PromiseLike<{ n: number }[]>): Promise<number> {
  const [row] = await query;
  return Number(row?.n ?? 0);
}

function potongTeks(teks: string | null | undefined, maks = 110): string {
  const bersih = (teks ?? "").replace(/\s+/g, " ").trim();
  if (bersih.length <= maks) return bersih;
  return `${bersih.slice(0, maks - 1).trimEnd()}…`;
}

function adaInklusif(nilai: string[] | null | undefined): boolean {
  return Array.isArray(nilai) && nilai.length > 0;
}

/**
 * Statistik ringkas + pratinjau antrean operasional untuk `/admin/dashboard`.
 *
 * Hanya memilih kolom aman untuk pratinjau cepat (tidak pernah mengekspos
 * nomor HP lengkap maupun BLOB lampiran) dalam satu permintaan terpadu.
 */
export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  try {
    const hariIniWib = komponenWib().tanggalIso;

    const [
      totalVidcon,
      pendingVidcon,
      totalPermintaanData,
      pendingPermintaanData,
      totalPengaduan,
      pendingPengaduan,
      totalContact,
      unreadContact,
      vidconMenungguRows,
      dataMenungguRows,
      aduanMenungguRows,
      pesanUnreadRows,
      jadwalRows,
    ] = await Promise.all([
      hitung(db.select({ n: count() }).from(vidconRequests)),
      hitung(
        db
          .select({ n: count() })
          .from(vidconRequests)
          .where(eq(vidconRequests.status, "PENDING"))
      ),
      hitung(db.select({ n: count() }).from(permintaanData)),
      hitung(
        db
          .select({ n: count() })
          .from(permintaanData)
          .where(eq(permintaanData.status, "PENDING"))
      ),
      hitung(db.select({ n: count() }).from(pengaduans)),
      hitung(
        db.select({ n: count() }).from(pengaduans).where(eq(pengaduans.status, "PENDING"))
      ),
      hitung(db.select({ n: count() }).from(contacts)),
      hitung(db.select({ n: count() }).from(contacts).where(eq(contacts.status, "UNREAD"))),

      // Maks 4 item menunggu terbaru per kanal layanan (proyeksi kolom minimal & aman)
      db
        .select({
          id: vidconRequests.id,
          nama: vidconRequests.nama,
          asalInstansi: vidconRequests.asalInstansi,
          cakupan: vidconRequests.cakupan,
          tanggal: vidconRequests.tanggal,
          jam: vidconRequests.jam,
          status: vidconRequests.status,
          sumber: vidconRequests.sumber,
          layananInklusif: vidconRequests.layananInklusif,
          createdAt: vidconRequests.createdAt,
        })
        .from(vidconRequests)
        .where(eq(vidconRequests.status, "PENDING"))
        .orderBy(desc(vidconRequests.createdAt))
        .limit(4),

      db
        .select({
          id: permintaanData.id,
          nama: permintaanData.nama,
          asalInstansi: permintaanData.asalInstansi,
          jenisData: permintaanData.jenisData,
          status: permintaanData.status,
          sumber: permintaanData.sumber,
          createdAt: permintaanData.createdAt,
        })
        .from(permintaanData)
        .where(eq(permintaanData.status, "PENDING"))
        .orderBy(desc(permintaanData.createdAt))
        .limit(4),

      db
        .select({
          id: pengaduans.id,
          nama: pengaduans.nama,
          asalInstansi: pengaduans.asalInstansi,
          kategori: pengaduans.kategori,
          detail: pengaduans.detail,
          status: pengaduans.status,
          sumber: pengaduans.sumber,
          createdAt: pengaduans.createdAt,
        })
        .from(pengaduans)
        .where(eq(pengaduans.status, "PENDING"))
        .orderBy(desc(pengaduans.createdAt))
        .limit(4),

      db
        .select({
          id: contacts.id,
          nama: contacts.nama,
          subjek: contacts.subjek,
          pesan: contacts.pesan,
          status: contacts.status,
          createdAt: contacts.createdAt,
        })
        .from(contacts)
        .where(eq(contacts.status, "UNREAD"))
        .orderBy(desc(contacts.createdAt))
        .limit(4),

      // Maks 3 sesi ViDCon mendatang sejak hari ini WIB
      db
        .select({
          id: vidconRequests.id,
          nama: vidconRequests.nama,
          asalInstansi: vidconRequests.asalInstansi,
          cakupan: vidconRequests.cakupan,
          tanggal: vidconRequests.tanggal,
          jam: vidconRequests.jam,
          status: vidconRequests.status,
          layananInklusif: vidconRequests.layananInklusif,
        })
        .from(vidconRequests)
        .where(
          and(
            gte(vidconRequests.tanggal, hariIniWib),
            inArray(vidconRequests.status, ["APPROVED", "PENDING"])
          )
        )
        .orderBy(asc(vidconRequests.tanggal), asc(vidconRequests.jam))
        .limit(3),
    ]);

    const antrean: ItemAntreanDashboard[] = [
      ...vidconMenungguRows.map(
        (r): ItemAntreanDashboard => ({
          id: r.id,
          kategori: "vidcon",
          nama: r.nama,
          instansi: r.asalInstansi || null,
          ringkasan: potongTeks(r.cakupan),
          status: r.status,
          sumber: r.sumber === "WHATSAPP" ? "WHATSAPP" : "WEB",
          prioritasInklusif: adaInklusif(r.layananInklusif),
          jadwal: `${r.tanggal} · ${r.jam} WIB`,
          createdAt: r.createdAt.toISOString(),
          href: "/admin/vidcon",
        })
      ),
      ...dataMenungguRows.map(
        (r): ItemAntreanDashboard => ({
          id: r.id,
          kategori: "data",
          nama: r.nama,
          instansi: r.asalInstansi || null,
          ringkasan: potongTeks(r.jenisData),
          status: r.status,
          sumber: r.sumber === "WHATSAPP" ? "WHATSAPP" : "WEB",
          prioritasInklusif: false,
          createdAt: r.createdAt.toISOString(),
          href: "/admin/permintaan-data",
        })
      ),
      ...aduanMenungguRows.map(
        (r): ItemAntreanDashboard => ({
          id: r.id,
          kategori: "aduan",
          nama: r.nama,
          instansi: r.asalInstansi || null,
          ringkasan: potongTeks(`${r.kategori}: ${r.detail}`),
          status: r.status,
          sumber: r.sumber === "WHATSAPP" ? "WHATSAPP" : "WEB",
          prioritasInklusif: false,
          createdAt: r.createdAt.toISOString(),
          href: "/admin/pengaduan",
        })
      ),
      ...pesanUnreadRows.map(
        (r): ItemAntreanDashboard => ({
          id: r.id,
          kategori: "pesan",
          nama: r.nama,
          instansi: null,
          ringkasan: potongTeks(r.subjek || r.pesan),
          status: r.status,
          sumber: "WEB",
          prioritasInklusif: false,
          createdAt: r.createdAt.toISOString(),
          href: "/admin/contact",
        })
      ),
    ].sort((a, b) => {
      // Jalur prioritas inklusif tampil paling atas, lalu urut terbaru
      if (a.prioritasInklusif !== b.prioritasInklusif) {
        return a.prioritasInklusif ? -1 : 1;
      }
      return b.createdAt.localeCompare(a.createdAt);
    });

    const totalMenunggu =
      pendingVidcon + pendingPermintaanData + pendingPengaduan + unreadContact;

    // Jika semua antrean kosong (Inbox Zero), tampilkan 3 riwayat masuk terakhir agar tetap informatif
    let terbaru: ItemAntreanDashboard[] = [];
    if (totalMenunggu === 0) {
      const [vLast, dLast, pLast, cLast] = await Promise.all([
        db
          .select({
            id: vidconRequests.id,
            nama: vidconRequests.nama,
            asalInstansi: vidconRequests.asalInstansi,
            cakupan: vidconRequests.cakupan,
            status: vidconRequests.status,
            sumber: vidconRequests.sumber,
            layananInklusif: vidconRequests.layananInklusif,
            createdAt: vidconRequests.createdAt,
          })
          .from(vidconRequests)
          .orderBy(desc(vidconRequests.createdAt))
          .limit(2),
        db
          .select({
            id: permintaanData.id,
            nama: permintaanData.nama,
            asalInstansi: permintaanData.asalInstansi,
            jenisData: permintaanData.jenisData,
            status: permintaanData.status,
            sumber: permintaanData.sumber,
            createdAt: permintaanData.createdAt,
          })
          .from(permintaanData)
          .orderBy(desc(permintaanData.createdAt))
          .limit(2),
        db
          .select({
            id: pengaduans.id,
            nama: pengaduans.nama,
            asalInstansi: pengaduans.asalInstansi,
            kategori: pengaduans.kategori,
            status: pengaduans.status,
            sumber: pengaduans.sumber,
            createdAt: pengaduans.createdAt,
          })
          .from(pengaduans)
          .orderBy(desc(pengaduans.createdAt))
          .limit(2),
        db
          .select({
            id: contacts.id,
            nama: contacts.nama,
            subjek: contacts.subjek,
            status: contacts.status,
            createdAt: contacts.createdAt,
          })
          .from(contacts)
          .orderBy(desc(contacts.createdAt))
          .limit(2),
      ]);

      terbaru = [
        ...vLast.map(
          (r): ItemAntreanDashboard => ({
            id: r.id,
            kategori: "vidcon",
            nama: r.nama,
            instansi: r.asalInstansi || null,
            ringkasan: potongTeks(r.cakupan),
            status: r.status,
            sumber: r.sumber === "WHATSAPP" ? "WHATSAPP" : "WEB",
            prioritasInklusif: adaInklusif(r.layananInklusif),
            createdAt: r.createdAt.toISOString(),
            href: "/admin/vidcon",
          })
        ),
        ...dLast.map(
          (r): ItemAntreanDashboard => ({
            id: r.id,
            kategori: "data",
            nama: r.nama,
            instansi: r.asalInstansi || null,
            ringkasan: potongTeks(r.jenisData),
            status: r.status,
            sumber: r.sumber === "WHATSAPP" ? "WHATSAPP" : "WEB",
            prioritasInklusif: false,
            createdAt: r.createdAt.toISOString(),
            href: "/admin/permintaan-data",
          })
        ),
        ...pLast.map(
          (r): ItemAntreanDashboard => ({
            id: r.id,
            kategori: "aduan",
            nama: r.nama,
            instansi: r.asalInstansi || null,
            ringkasan: potongTeks(r.kategori),
            status: r.status,
            sumber: r.sumber === "WHATSAPP" ? "WHATSAPP" : "WEB",
            prioritasInklusif: false,
            createdAt: r.createdAt.toISOString(),
            href: "/admin/pengaduan",
          })
        ),
        ...cLast.map(
          (r): ItemAntreanDashboard => ({
            id: r.id,
            kategori: "pesan",
            nama: r.nama,
            instansi: null,
            ringkasan: potongTeks(r.subjek),
            status: r.status,
            sumber: "WEB",
            prioritasInklusif: false,
            createdAt: r.createdAt.toISOString(),
            href: "/admin/contact",
          })
        ),
      ]
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, 3);
    }

    const jadwalTerdekat: JadwalVidconTerdekat[] = jadwalRows.map((r) => ({
      id: r.id,
      nama: r.nama,
      asalInstansi: r.asalInstansi,
      cakupan: potongTeks(r.cakupan, 80),
      tanggal: r.tanggal,
      jam: r.jam,
      status: r.status,
      prioritasInklusif: adaInklusif(r.layananInklusif),
    }));

    const prioritasInklusifMenunggu = antrean.filter((item) => item.prioritasInklusif).length;

    return NextResponse.json({
      success: true,
      stats: {
        totalVidcon,
        pendingVidcon,
        totalPermintaanData,
        pendingPermintaanData,
        totalPengaduan,
        pendingPengaduan,
        totalContact,
        unreadContact,
      },
      ringkasan: {
        totalMenunggu,
        prioritasInklusifMenunggu,
      },
      antrean,
      jadwalTerdekat,
      terbaru,
    });
  } catch (error) {
    console.error("API Admin Stats Error:", error);
    return NextResponse.json(
      { success: false, message: "Gagal mengambil statistik dashboard" },
      { status: 500 }
    );
  }
}
