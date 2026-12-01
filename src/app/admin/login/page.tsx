"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Database,
  Eye,
  EyeOff,
  Lock,
  Mail,
  MessageSquare,
  ShieldCheck,
  Video,
} from "lucide-react";
import { toast } from "sonner";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [tampilPassword, setTampilPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  /*
   * TIDAK ADA lagi pemeriksaan sesi di sisi klien di sini.
   *
   * Formulir langsung tampil pada HTML awal dari server, dan pengguna yang
   * sudah memiliki sesi valid dialihkan lebih awal oleh src/proxy.ts.
   */

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error("Email dan kata sandi wajib diisi");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Login gagal");
      }

      toast.success("Login Admin Berhasil!", {
        description: `Selamat datang kembali, ${data.user.name}`,
      });

      /*
       * Dibaca dari window saat submit (bukan useSearchParams) agar halaman
       * tidak jatuh ke BAILOUT_TO_CLIENT_SIDE_RENDERING. Tetap memvalidasi
       * tujuan hanya di dalam /admin untuk mencegah open-redirect.
       */
      const lanjut = new URLSearchParams(window.location.search).get("lanjut");
      const tujuan = lanjut && /^\/admin(\/|$)/.test(lanjut) ? lanjut : "/admin/dashboard";
      router.push(tujuan);
    } catch (err) {
      toast.error("Gagal Autentikasi Admin", {
        description:
          err instanceof Error ? err.message : "Periksa kembali email dan kata sandi Anda.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#f6f6f2] text-[#131c29] selection:bg-[#0054a6] selection:text-white">
      {/* PANEL KIRI: Identitas Editorial BPS Musi Rawas (Midnight Obsidian #141f2e) */}
      <aside className="relative hidden lg:flex lg:col-span-6 flex-col justify-between overflow-hidden bg-[#141f2e] p-12 xl:p-16 text-white">
        {/* Foto arsitektur Ruang PST Digital lembut di latar belakang */}
        <Image
          src="/images/pesta-editorial/hero-pst-musirawas.jpg"
          alt="Ruang Pelayanan Statistik Terpadu BPS Kabupaten Musi Rawas"
          fill
          priority
          sizes="50vw"
          className="object-cover opacity-20 mix-blend-luminosity"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-br from-[#0e1622]/92 via-[#141f2e]/88 to-[#0054a6]/35"
        />

        {/* Garis kontur topografi halus */}
        <svg
          aria-hidden="true"
          viewBox="0 0 720 900"
          fill="none"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.14]"
        >
          <path
            d="M-40 180 C 160 90, 380 260, 760 150"
            stroke="#38bdf8"
            strokeWidth="1.5"
          />
          <path
            d="M-40 460 C 180 370, 420 550, 760 420"
            stroke="#34d399"
            strokeWidth="1.5"
          />
          <path
            d="M-40 740 C 210 660, 460 800, 760 690"
            stroke="#f59e0b"
            strokeWidth="1.2"
          />
        </svg>

        {/* Merek PeSTa BPS */}
        <div className="relative z-10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-2xl bg-[#ffffff] p-1 shadow-lg">
              <Image
                src="/images/pesta_logo.png"
                alt="Logo PeSTa BPS Kabupaten Musi Rawas"
                width={40}
                height={40}
                className="h-full w-full rounded-xl object-contain"
                priority
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="pesta-display text-lg font-extrabold tracking-tight text-white">
                  PeSTa
                </span>
                <span className="rounded-md bg-[#0054a6] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                  ADMIN
                </span>
              </div>
              <p className="text-xs text-slate-300">BPS Kabupaten Musi Rawas</p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/8 px-3 py-1.5">
            <span className="h-2 w-2 rounded-full bg-[#38bdf8]" />
            <span className="h-2 w-2 rounded-full bg-[#34d399]" />
            <span className="h-2 w-2 rounded-full bg-[#fbbf24]" />
          </span>
        </div>

        {/* Tajuk Utama & 3 Ringkasan Peran Panel */}
        <div className="relative z-10 my-auto max-w-lg py-10 space-y-6">
          <p className="pesta-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-sky-300">
            Portal Administrator · PST Digital 1605
          </p>
          <h1 className="pesta-display text-4xl xl:text-[2.85rem] font-extrabold leading-[1.08] text-white">
            Ruang Kendali{" "}
            <span className="pesta-serif italic font-medium text-sky-300 block mt-1">
              Layanan Statistik Digital.
            </span>
          </h1>
          <p className="text-sm leading-relaxed text-slate-300">
            Kelola seluruh layanan publik BPS Kabupaten Musi Rawas secara terpadu, cepat ditindaklanjuti, dan tetap menjaga kerahasiaan data pemohon.
          </p>

          <ul className="space-y-3 pt-2 text-xs text-slate-200">
            <li className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3">
              <Video className="h-4 w-4 shrink-0 text-sky-300" />
              <span>Verifikasi jadwal Virtual Data Consultation (ViDCon) &amp; jalur prioritas inklusif.</span>
            </li>
            <li className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3">
              <Database className="h-4 w-4 shrink-0 text-emerald-300" />
              <span>Tindak lanjut permintaan data khusus serta pembaruan Dashboard Data terverifikasi.</span>
            </li>
            <li className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3">
              <MessageSquare className="h-4 w-4 shrink-0 text-amber-300" />
              <span>Respon cepat pengaduan publik mandiri dan pesan kontak PST masyarakat.</span>
            </li>
          </ul>
        </div>

        {/* Kaki Geografis BPS */}
        <div className="relative z-10 flex items-center justify-between border-t border-white/12 pt-5 text-[11px] text-slate-400 pesta-mono">
          <span>AGROPOLITAN MUARA BELITI</span>
          <span>BPS KAB. MUSI RAWAS · 1605</span>
        </div>
      </aside>

      {/* PANEL KANAN: Formulir Masuk Bersih & Kontras Tinggi */}
      <main className="relative lg:col-span-6 flex flex-col justify-between px-5 py-8 sm:px-10 lg:px-14 bg-[#f6f6f2]">
        <div aria-hidden="true" className="pesta-grain pointer-events-none absolute inset-0" />

        {/* Baris Navigasi Atas */}
        <div className="relative z-10 flex items-center justify-between gap-3">
          <Link
            href="/pesta"
            className="inline-flex min-h-10 items-center gap-2 rounded-full border border-slate-200/90 bg-[#ffffff] px-4 text-xs font-bold text-[#334155] shadow-xs hover:border-[#0054a6]/40 hover:text-[#0054a6] transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Kembali ke Portal</span>
          </Link>

          <span className="pesta-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#526073]">
            PeSTa v2.0
          </span>
        </div>

        {/* Kartu Login Utama */}
        <div className="relative z-10 mx-auto my-8 w-full max-w-[440px]">
          {/* Identitas ringkas khusus mobile */}
          <div className="mb-6 flex items-center gap-3 lg:hidden">
            <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-[#ffffff] p-1 shadow-xs">
              <Image
                src="/images/pesta_logo.png"
                alt="Logo PeSTa BPS"
                width={40}
                height={40}
                className="h-full w-full rounded-xl object-contain"
              />
            </div>
            <div>
              <p className="pesta-display text-base font-extrabold text-[#131c29]">
                PeSTa Admin <span className="text-[#0054a6]">BPS</span>
              </p>
              <p className="text-xs text-[#526073]">BPS Kabupaten Musi Rawas</p>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-3xl border border-slate-200/90 bg-[#ffffff] p-7 sm:p-9 shadow-[0_24px_60px_-24px_rgba(19,28,41,0.16)]">
            {/* Garis aksen triwarna BPS di tepi atas kartu */}
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#0054a6] via-[#16794b] to-[#e07a16]"
            />

            <div className="mb-7">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#0054a6]/20 bg-[#0054a6]/8 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#0054a6]">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Akses Petugas PST</span>
              </span>
              <h2 className="pesta-display mt-3.5 text-2xl sm:text-[1.75rem] font-extrabold text-[#131c29]">
                Masuk Administrator
              </h2>
              <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-[#526073]">
                Gunakan akun email dan kata sandi resmi petugas BPS Kabupaten Musi Rawas.
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label
                  htmlFor="admin-email"
                  className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[#334155]"
                >
                  <Mail className="h-3.5 w-3.5 text-[#0054a6]" />
                  <span>Email Administrator</span>
                </label>
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="petugas@bps.go.id"
                  className="min-h-12 w-full rounded-2xl border border-slate-200 bg-[#f6f6f2] px-4 py-3 text-sm font-medium text-[#131c29] placeholder:text-slate-400 transition-colors focus:border-[#0054a6] focus:bg-[#ffffff] focus:outline-none focus:ring-2 focus:ring-[#0054a6]/15"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[#334155]"
                >
                  <Lock className="h-3.5 w-3.5 text-[#0054a6]" />
                  <span>Kata Sandi</span>
                </label>
                <div className="relative">
                  <input
                    id="admin-password"
                    type={tampilPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan kata sandi"
                    className="min-h-12 w-full rounded-2xl border border-slate-200 bg-[#f6f6f2] pl-4 pr-12 py-3 text-sm font-medium text-[#131c29] placeholder:text-slate-400 transition-colors focus:border-[#0054a6] focus:bg-[#ffffff] focus:outline-none focus:ring-2 focus:ring-[#0054a6]/15"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setTampilPassword((v) => !v)}
                    aria-label={tampilPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                    className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-200/70 hover:text-[#131c29] transition-colors"
                  >
                    {tampilPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="mt-2 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#141f2e] hover:bg-[#0054a6] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#141f2e]/18 transition-colors disabled:cursor-not-allowed disabled:opacity-55 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0054a6]"
              >
                <span>{loading ? "Memverifikasi sesi…" : "Masuk ke Panel Admin"}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <div className="mt-7 flex items-center justify-center gap-2 border-t border-slate-100 pt-5 text-center text-[11px] font-medium text-[#526073]">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#16794b]" />
              <span>Sistem Terproteksi Sesi Terenkripsi · BPS Musi Rawas</span>
            </div>
          </div>
        </div>

        {/* Catatan Kaki Ringkas */}
        <p className="relative z-10 text-center text-[11px] text-[#526073]">
          Lupa kata sandi? Hubungi Superadmin PST BPS Kabupaten Musi Rawas untuk pengaturan ulang.
        </p>
      </main>
    </div>
  );
}
