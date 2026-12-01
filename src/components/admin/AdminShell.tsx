"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  Archive,
  BarChart3,
  BookOpen,
  Bot,
  ChartNoAxesCombined,
  ChevronLeft,
  ChevronRight,
  Database,
  ExternalLink,
  Home,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Moon,
  Settings2,
  ShieldAlert,
  ShieldCheck,
  Sun,
  Video,
  X,
} from "lucide-react";
import { toast } from "sonner";
import LonengNotifikasi, {
  type RincianNotifikasi,
} from "@/components/admin/LonengNotifikasi";

interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: string;
}

interface NavGroup {
  label: string;
  items: {
    name: string;
    href: string;
    icon: React.ComponentType<{ className?: string }>;
  }[];
}

const KELOMPOK_NAV: NavGroup[] = [
  {
    label: "Utama",
    items: [{ name: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard }],
  },
  {
    label: "Layanan Masuk",
    items: [
      { name: "Permohonan ViDCon", href: "/admin/vidcon", icon: Video },
      { name: "Permintaan Data", href: "/admin/permintaan-data", icon: Database },
      { name: "Pengaduan Publik", href: "/admin/pengaduan", icon: ShieldAlert },
      { name: "Pesan Kontak PST", href: "/admin/contact", icon: Mail },
    ],
  },
  {
    label: "Data & Publikasi",
    items: [
      { name: "Kelola Dashboard Data", href: "/admin/data", icon: ChartNoAxesCombined },
      { name: "Statistik Pengunjung", href: "/admin/analytics", icon: BarChart3 },
      { name: "Kelola Konten", href: "/admin/konten", icon: Settings2 },
      { name: "Bot WhatsApp Beregam", href: "/admin/beregam", icon: Bot },
    ],
  },
  {
    label: "Sistem",
    items: [
      { name: "Akun Administrator", href: "/admin/users", icon: ShieldCheck },
      { name: "Dokumentasi Sistem", href: "/admin/dokumen", icon: BookOpen },
      { name: "Arsip Beranda Lama", href: "/admin/arsip-beranda", icon: Archive },
    ],
  },
];

const JUDUL_HALAMAN: Record<string, string> = {
  "/admin/dashboard": "Ringkasan Layanan PST",
  "/admin/vidcon": "Permohonan ViDCon",
  "/admin/permintaan-data": "Permintaan Data Resmi",
  "/admin/pengaduan": "Pengaduan Publik",
  "/admin/contact": "Pesan Kontak PST",
  "/admin/data": "Kelola Dashboard Data",
  "/admin/analytics": "Statistik Pengunjung",
  "/admin/konten": "Kelola Konten & Saklar",
  "/admin/beregam": "Bot WhatsApp Beregam",
  "/admin/users": "Akun Administrator",
  "/admin/dokumen": "Dokumentasi Sistem",
  "/admin/arsip-beranda": "Arsip Beranda Lama",
};

function inisialNama(nama: string | undefined): string {
  if (!nama) return "AD";
  const bagian = nama.trim().split(/\s+/);
  if (bagian.length === 1) return bagian[0].slice(0, 2).toUpperCase();
  return `${bagian[0][0] ?? ""}${bagian[1][0] ?? ""}`.toUpperCase();
}

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const adalahHalamanBebas =
    pathname === "/admin/login" ||
    pathname === "/admin" ||
    pathname === "/admin/arsip-beranda";

  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  const [authSelesai, setAuthSelesai] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [jumlahPerMenu, setJumlahPerMenu] = useState<Record<string, number>>({});

  // Sinkronkan preferensi tema tersimpan saat masuk area panel admin
  useEffect(() => {
    if (adalahHalamanBebas) {
      document.documentElement.classList.remove("dark");
      return;
    }
    const savedTheme =
      (window.localStorage.getItem("pesta_admin_theme") as "light" | "dark" | null) || "light";
    document.documentElement.classList.toggle("dark", savedTheme === "dark");
    const t = window.setTimeout(() => setTheme(savedTheme), 0);
    return () => window.clearTimeout(t);
  }, [adalahHalamanBebas]);

  // Verifikasi sesi admin untuk menampilkan profil di header & sidebar
  useEffect(() => {
    if (adalahHalamanBebas) return;
    let aktif = true;
    fetch("/api/auth/me")
      .then(async (res) => {
        const data = (await res.json()) as { success?: boolean; user?: AdminUser };
        if (!aktif) return;
        if (!res.ok || !data.success || !data.user) {
          router.push("/admin/login");
          return;
        }
        setAdminUser(data.user);
      })
      .catch(() => {
        if (aktif) router.push("/admin/login");
      })
      .finally(() => {
        if (aktif) setAuthSelesai(true);
      });
    return () => {
      aktif = false;
    };
  }, [adalahHalamanBebas, pathname, router]);

  // Tutup drawer mobile saat berpindah rute (pola React state adjustment saat render)
  const [pathnameSebelumnya, setPathnameSebelumnya] = useState(pathname);
  if (pathname !== pathnameSebelumnya) {
    setPathnameSebelumnya(pathname);
    setMobileOpen(false);
  }

  const toggleTheme = () => {
    const nextTheme = theme === "light" ? "dark" : "light";
    setTheme(nextTheme);
    window.localStorage.setItem("pesta_admin_theme", nextTheme);
    document.documentElement.classList.toggle("dark", nextTheme === "dark");
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    document.documentElement.classList.remove("dark");
    toast.success("Logout Berhasil", {
      description: "Anda telah keluar dari panel administrator.",
    });
    router.push("/admin/login");
  };

  const terimaRincianNotifikasi = useCallback((rincian: RincianNotifikasi[]) => {
    const peta: Record<string, number> = {};
    for (const item of rincian) {
      peta[item.href] = item.jumlah;
    }
    setJumlahPerMenu(peta);
  }, []);

  const tanggalHariIni = useMemo(
    () =>
      new Intl.DateTimeFormat("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "Asia/Jakarta",
      }).format(new Date()),
    []
  );

  if (adalahHalamanBebas) {
    return <>{children}</>;
  }

  if (!authSelesai) {
    return (
      <div className="min-h-screen bg-[#141f2e] flex items-center justify-center text-white text-sm">
        <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-3.5">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-[#38bdf8] border-t-transparent" />
          <span className="font-medium text-slate-200">Memverifikasi sesi administrator…</span>
        </div>
      </div>
    );
  }

  const gelap = theme === "dark";
  const judulAktif = JUDUL_HALAMAN[pathname] ?? "Panel Administrator";

  const renderDaftarNav = (kompak: boolean, padaKlik?: () => void) => (
    <nav className="space-y-5" aria-label="Navigasi panel administrator">
      {KELOMPOK_NAV.map((grup) => (
        <div key={grup.label}>
          {!kompak && (
            <p className="pesta-mono mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
              {grup.label}
            </p>
          )}
          <div className="space-y-1">
            {grup.items.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              const jumlahMenunggu = jumlahPerMenu[item.href] ?? 0;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={padaKlik}
                  aria-current={active ? "page" : undefined}
                  className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-semibold transition-all ${
                    active
                      ? "bg-[#0054a6] text-white shadow-md shadow-[#0054a6]/30"
                      : "text-slate-300/85 hover:bg-white/[0.07] hover:text-white"
                  } ${kompak ? "justify-center" : "justify-between"}`}
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        active ? "text-white" : "text-slate-400 group-hover:text-sky-300"
                      }`}
                    />
                    {!kompak && <span className="truncate">{item.name}</span>}
                  </span>

                  {!kompak && jumlahMenunggu > 0 && (
                    <span
                      className={`pesta-mono shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${
                        active
                          ? "bg-white/20 text-white"
                          : "bg-[#e07a16]/20 text-amber-300 border border-[#e07a16]/35"
                      }`}
                    >
                      {jumlahMenunggu > 99 ? "99+" : jumlahMenunggu}
                    </span>
                  )}

                  {kompak && jumlahMenunggu > 0 && (
                    <span
                      aria-hidden="true"
                      className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#e07a16]"
                    />
                  )}

                  {kompak && (
                    <div className="pointer-events-none absolute left-full z-50 ml-3 whitespace-nowrap rounded-xl border border-white/15 bg-[#0e1622] px-3 py-1.5 text-xs font-bold text-white opacity-0 shadow-xl transition-opacity group-hover:opacity-100">
                      {item.name}
                      {jumlahMenunggu > 0 ? ` (${jumlahMenunggu})` : ""}
                    </div>
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );

  return (
    <div
      className={`min-h-screen flex transition-colors duration-200 selection:bg-[#0054a6] selection:text-white ${
        gelap ? "bg-[#0b111c] text-slate-100 dark" : "bg-[#f6f6f2] text-[#131c29]"
      }`}
    >
      {/* DRAWER SIDEBAR MOBILE */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <button
            type="button"
            aria-label="Tutup menu"
            onClick={() => setMobileOpen(false)}
            className="absolute inset-0 bg-[#0b111c]/65 backdrop-blur-xs"
          />
          <div className="relative flex h-full w-72 max-w-[85vw] flex-col justify-between overflow-y-auto bg-[#141f2e] p-5 text-white shadow-2xl">
            <div>
              <div className="mb-6 flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white p-0.5 shadow-sm">
                    <Image
                      src="/images/pesta_logo.png"
                      alt="Logo PeSTa BPS"
                      width={34}
                      height={34}
                      className="h-full w-full rounded-lg object-contain"
                    />
                  </div>
                  <div>
                    <p className="pesta-display text-sm font-extrabold tracking-tight text-white">
                      PeSTa <span className="text-sky-300">Admin</span>
                    </p>
                    <p className="text-[10px] font-medium text-slate-400">BPS Musi Rawas</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl bg-white/8 p-1.5 text-slate-300 hover:bg-white/15 hover:text-white"
                  aria-label="Tutup menu"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {renderDaftarNav(false, () => setMobileOpen(false))}
            </div>

            <div className="mt-6 border-t border-white/10 pt-4 text-center">
              <p className="pesta-mono text-[10px] text-slate-400">
                BPS KAB. MUSI RAWAS · 1605
              </p>
            </div>
          </div>
        </div>
      )}

      {/* SIDEBAR DESKTOP (MIDNIGHT OBSIDIAN #141f2e) */}
      <aside
        className={`sticky top-0 z-40 hidden h-screen shrink-0 flex-col justify-between overflow-y-auto border-r border-white/10 bg-[#141f2e] p-4 text-white transition-all duration-300 lg:flex ${
          isCollapsed ? "w-[76px]" : "w-[262px]"
        }`}
      >
        <div>
          {/* Identitas & Tombol Lipat */}
          <div className="mb-6 flex items-center justify-between border-b border-white/10 pb-4">
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white p-0.5 shadow-sm">
                <Image
                  src="/images/pesta_logo.png"
                  alt="Logo PeSTa BPS"
                  width={34}
                  height={34}
                  className="h-full w-full rounded-lg object-contain"
                />
              </div>
              {!isCollapsed && (
                <div className="overflow-hidden">
                  <div className="flex items-center gap-1.5">
                    <span className="pesta-display text-sm font-extrabold tracking-tight text-white whitespace-nowrap">
                      PeSTa
                    </span>
                    <span className="rounded bg-[#0054a6] px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white">
                      ADMIN
                    </span>
                  </div>
                  <p className="text-[10px] font-medium text-slate-400 whitespace-nowrap">
                    BPS Kab. Musi Rawas
                  </p>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setIsCollapsed((v) => !v)}
              className="shrink-0 rounded-xl bg-white/8 p-1.5 text-slate-300 transition-colors hover:bg-white/15 hover:text-white"
              title={isCollapsed ? "Bentangkan sidebar" : "Lipat sidebar"}
              aria-label={isCollapsed ? "Bentangkan sidebar" : "Lipat sidebar"}
            >
              {isCollapsed ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <ChevronLeft className="h-4 w-4" />
              )}
            </button>
          </div>

          {renderDaftarNav(isCollapsed)}
        </div>

        {/* Kaki Sidebar dengan Aksen Triwarna BPS */}
        <div className="mt-6 border-t border-white/10 pt-4 text-center">
          <div className="mb-2 flex items-center justify-center gap-1" aria-hidden="true">
            <span className="h-1.5 w-1.5 rounded-full bg-[#38bdf8]" />
            <span className="h-1.5 w-1.5 rounded-full bg-[#34d399]" />
            <span className="h-1.5 w-1.5 rounded-full bg-[#fbbf24]" />
          </div>
          {!isCollapsed ? (
            <p className="pesta-mono text-[10px] text-slate-400">
              BPS MUSI RAWAS · PESTA
            </p>
          ) : (
            <span className="pesta-mono text-[9px] font-bold text-slate-400">1605</span>
          )}
        </div>
      </aside>

      {/* AREA KONTEN UTAMA */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* TOPBAR KONTEKSTUAL */}
        <header
          className={`sticky top-0 z-30 flex items-center justify-between gap-4 border-b px-5 py-3.5 transition-colors sm:px-8 ${
            gelap
              ? "border-white/10 bg-[#0e1622]/92 text-white backdrop-blur-md"
              : "border-slate-200/90 bg-[#f6f6f2]/95 text-[#131c29] backdrop-blur-md"
          }`}
        >
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
              className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border lg:hidden ${
                gelap
                  ? "border-white/12 bg-white/[0.06] text-slate-200"
                  : "border-slate-200 bg-white text-[#131c29]"
              }`}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>

            <div className="min-w-0">
              <p className="pesta-display truncate text-sm sm:text-base font-extrabold leading-tight">
                {judulAktif}
              </p>
              <p
                className={`hidden sm:block text-[11px] font-medium ${
                  gelap ? "text-slate-400" : "text-[#526073]"
                }`}
              >
                {tanggalHariIni}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            <LonengNotifikasi gelap={gelap} onUpdateRincian={terimaRincianNotifikasi} />

            {/* Saklar Terang / Gelap */}
            <button
              type="button"
              onClick={toggleTheme}
              className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border transition-colors ${
                gelap
                  ? "border-white/12 bg-white/[0.06] text-amber-300 hover:bg-white/[0.12]"
                  : "border-slate-200/90 bg-white text-[#334155] hover:border-[#0054a6]/40 hover:text-[#0054a6]"
              }`}
              title={gelap ? "Ubah ke Mode Terang" : "Ubah ke Mode Gelap"}
              aria-label={gelap ? "Ubah ke Mode Terang" : "Ubah ke Mode Gelap"}
            >
              {gelap ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {/* Profil Petugas */}
            <div
              className={`hidden sm:flex items-center gap-2.5 rounded-xl border px-2.5 py-1.5 ${
                gelap
                  ? "border-white/12 bg-white/[0.05]"
                  : "border-slate-200/90 bg-white shadow-2xs"
              }`}
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0054a6] text-[11px] font-extrabold text-white">
                {inisialNama(adminUser?.name)}
              </div>
              <div className="text-left leading-tight pr-1">
                <p className="text-xs font-bold">{adminUser?.name ?? "Administrator"}</p>
                <span className="pesta-mono block text-[9.5px] font-semibold uppercase tracking-wider text-[#0054a6] dark:text-sky-300">
                  {adminUser?.role ?? "ADMIN"}
                </span>
              </div>
            </div>

            {/* Web Utama */}
            <Link
              href="/"
              target="_blank"
              className={`inline-flex h-10 items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition-colors ${
                gelap
                  ? "border-white/12 bg-white/[0.06] text-slate-200 hover:bg-white/[0.12]"
                  : "border-slate-200/90 bg-white text-[#334155] hover:border-[#0054a6]/40 hover:text-[#0054a6]"
              }`}
              title="Buka Web Utama PeSTa"
            >
              <Home className="h-3.5 w-3.5 text-[#0054a6] dark:text-sky-300" />
              <span className="hidden md:inline">Web Utama</span>
              <ExternalLink className="h-3 w-3 opacity-60" />
            </Link>

            {/* Logout */}
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-rose-500/25 bg-rose-500/10 px-3 text-xs font-bold text-rose-600 transition-colors hover:bg-rose-600 hover:text-white dark:text-rose-400 dark:hover:text-white"
              title="Keluar dari Panel Admin"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Logout</span>
            </button>
          </div>
        </header>

        {/* Konten Dinamis Halaman */}
        <main className="flex-1 overflow-y-auto px-5 py-6 sm:px-8 sm:py-8">
          <div className="mx-auto max-w-[1280px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
