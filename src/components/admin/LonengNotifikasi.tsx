"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Bell, CheckCircle2 } from "lucide-react";

export interface RincianNotifikasi {
  label: string;
  jumlah: number;
  href: string;
}

/**
 * Lonceng "hal yang perlu ditangani" di header admin.
 *
 * Polling ringan tiap 60 detik hanya mengambil angka COUNT (bukan isi data).
 * Sekaligus meneruskan rincian ke AdminShell agar sidebar menampilkan lencana
 * jumlah antrean per menu tanpa polling tambahan.
 */
export default function LonengNotifikasi({
  gelap,
  onUpdateRincian,
}: {
  gelap: boolean;
  onUpdateRincian?: (rincian: RincianNotifikasi[]) => void;
}) {
  const [total, setTotal] = useState(0);
  const [rincian, setRincian] = useState<RincianNotifikasi[]>([]);
  const [buka, setBuka] = useState(false);
  const wadah = useRef<HTMLDivElement>(null);
  const callbackRef = useRef(onUpdateRincian);

  useEffect(() => {
    callbackRef.current = onUpdateRincian;
  }, [onUpdateRincian]);

  const ambil = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/notifikasi");
      if (!res.ok) return;
      const json = (await res.json()) as {
        success?: boolean;
        total?: number;
        rincian?: RincianNotifikasi[];
      };
      if (json.success && Array.isArray(json.rincian)) {
        setTotal(json.total ?? 0);
        setRincian(json.rincian);
        callbackRef.current?.(json.rincian);
      }
    } catch {
      // Gagal memuat notifikasi tidak boleh mengganggu pekerjaan petugas.
    }
  }, []);

  useEffect(() => {
    let aktif = true;
    const jalankan = () => {
      if (aktif) void ambil();
    };
    const awal = window.setTimeout(jalankan, 0);
    const timer = window.setInterval(jalankan, 60_000);
    return () => {
      aktif = false;
      window.clearTimeout(awal);
      window.clearInterval(timer);
    };
  }, [ambil]);

  // Tutup saat mengklik di luar panel atau menekan Escape.
  useEffect(() => {
    if (!buka) return;
    const luar = (e: MouseEvent) => {
      if (wadah.current && !wadah.current.contains(e.target as Node)) setBuka(false);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setBuka(false);
    };
    document.addEventListener("mousedown", luar);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("mousedown", luar);
      document.removeEventListener("keydown", escape);
    };
  }, [buka]);

  const aktifItem = rincian.filter((r) => r.jumlah > 0);

  return (
    <div className="relative" ref={wadah}>
      <button
        type="button"
        onClick={() => setBuka((v) => !v)}
        aria-label={
          total > 0 ? `Notifikasi, ${total} hal perlu ditangani` : "Notifikasi, tidak ada yang baru"
        }
        aria-expanded={buka}
        className={`relative inline-flex h-10 w-10 items-center justify-center rounded-xl border transition-colors ${
          gelap
            ? "border-white/12 bg-white/[0.06] text-slate-200 hover:bg-white/[0.12]"
            : "border-slate-200/90 bg-white text-[#334155] hover:border-[#0054a6]/40 hover:text-[#0054a6]"
        }`}
        title="Antrean perlu ditangani"
      >
        <Bell className="h-4 w-4" />
        {total > 0 && (
          <span className="pesta-mono absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#e07a16] px-1 text-[10px] font-extrabold text-white shadow-xs">
            {total > 99 ? "99+" : total}
          </span>
        )}
      </button>

      {buka && (
        <div
          className={`absolute right-0 z-50 mt-2 w-80 overflow-hidden rounded-2xl border shadow-2xl ${
            gelap
              ? "border-white/12 bg-[#141f2e] text-slate-100"
              : "border-slate-200/90 bg-white text-[#131c29]"
          }`}
        >
          <div
            className={`flex items-center justify-between border-b px-4 py-3 ${
              gelap ? "border-white/10" : "border-slate-100"
            }`}
          >
            <span className="text-xs font-extrabold">Perlu Ditangani</span>
            <span className="pesta-mono text-[10px] font-semibold text-[#526073] dark:text-slate-400">
              {total} antrean
            </span>
          </div>

          {total === 0 ? (
            <div className="flex flex-col items-center gap-2 px-4 py-7 text-center">
              <CheckCircle2 className="h-7 w-7 text-[#16794b]" />
              <p className={`text-xs font-medium ${gelap ? "text-slate-300" : "text-[#526073]"}`}>
                Semua permohonan &amp; pesan sudah ditangani.
              </p>
            </div>
          ) : (
            <ul className={gelap ? "divide-y divide-white/10" : "divide-y divide-slate-100"}>
              {aktifItem.map((r) => (
                <li key={r.href}>
                  <Link
                    href={r.href}
                    onClick={() => setBuka(false)}
                    className={`group flex items-center justify-between gap-3 px-4 py-3 text-xs transition-colors ${
                      gelap
                        ? "text-slate-200 hover:bg-white/[0.06]"
                        : "text-[#334155] hover:bg-[#f6f6f2]"
                    }`}
                  >
                    <span className="font-semibold">{r.label}</span>
                    <span className="flex items-center gap-1.5 shrink-0">
                      <span className="pesta-mono flex h-[22px] min-w-[22px] items-center justify-center rounded-full bg-[#e07a16] px-1.5 text-[10px] font-extrabold text-white">
                        {r.jumlah}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 text-slate-400 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
