import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { ambilDaftarDokumen, ambilDetailDokumen } from "@/lib/dokumen";

export const dynamic = "force-dynamic";

/**
 * API baca-saja (read-only) untuk menampilkan dokumentasi perancangan &
 * implementasi dari folder `doc/` di dalam panel admin.
 *
 * - GET /api/admin/dokumen               -> daftar seluruh dokumen beserta metadata
 * - GET /api/admin/dokumen?id=<slug>     -> isi lengkap satu dokumen + daftar isi
 * - GET /api/admin/dokumen?id=<slug>&unduh=1 -> unduh berkas `.md` mentah
 */
export async function GET(req: NextRequest) {
  const sesi = await getAdminSession();
  if (!sesi) {
    return NextResponse.json(
      { success: false, message: "Sesi admin diperlukan untuk mengakses dokumentasi." },
      { status: 401 }
    );
  }

  const id = req.nextUrl.searchParams.get("id");
  const unduh = req.nextUrl.searchParams.get("unduh") === "1";

  try {
    if (!id) {
      const daftar = await ambilDaftarDokumen();
      return NextResponse.json({ success: true, daftar });
    }

    const dokumen = await ambilDetailDokumen(id);
    if (!dokumen) {
      return NextResponse.json(
        { success: false, message: "Dokumen tidak ditemukan." },
        { status: 404 }
      );
    }

    if (unduh) {
      return new NextResponse(dokumen.kontenMentah, {
        status: 200,
        headers: {
          "Content-Type": "text/markdown; charset=utf-8",
          "Content-Disposition": `attachment; filename="${dokumen.namaBerkas}"`,
          "Cache-Control": "no-store",
        },
      });
    }

    return NextResponse.json({
      success: true,
      dokumen: {
        id: dokumen.id,
        namaBerkas: dokumen.namaBerkas,
        judul: dokumen.judul,
        kategori: dokumen.kategori,
        urutan: dokumen.urutan,
        versi: dokumen.versi,
        status: dokumen.status,
        terakhirDiperbarui: dokumen.terakhirDiperbarui,
        ringkasan: dokumen.ringkasan,
        ukuranByte: dokumen.ukuranByte,
        jumlahDiagram: dokumen.jumlahDiagram,
        konten: dokumen.konten,
        daftarIsi: dokumen.daftarIsi,
      },
    });
  } catch {
    return NextResponse.json(
      { success: false, message: "Gagal memuat dokumen sistem." },
      { status: 500 }
    );
  }
}
