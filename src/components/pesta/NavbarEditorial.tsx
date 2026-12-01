"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { m, useScroll } from "framer-motion";
import { Menu, Video, X } from "lucide-react";
import { RollText } from "@/components/pesta/KineticMotionPrimitives";
import { useKurangiGerak } from "@/lib/use-kurangi-gerak";

interface NavbarEditorialProps {
  tampilFaq: boolean;
  babAktif: string;
  temaAktif: "terang" | "gelap";
  onOpenVidcon: () => void;
}

export default function NavbarEditorial({
  tampilFaq,
  babAktif,
  temaAktif,
  onOpenVidcon,
}: NavbarEditorialProps) {
  const [tergulir, setTergulir] = useState(false);
  const [menuTerbuka, setMenuTerbuka] = useState(false);
  const kurangiGerak = useKurangiGerak();

  const { scrollYProgress } = useScroll();

  useEffect(() => {
    const pantau = () => setTergulir(window.scrollY > 24);
    pantau();
    const bingkai = window.requestAnimationFrame(pantau);
    window.addEventListener("scroll", pantau, { passive: true });
    window.addEventListener("hashchange", pantau);
    return () => {
      window.cancelAnimationFrame(bingkai);
      window.removeEventListener("scroll", pantau);
      window.removeEventListener("hashchange", pantau);
    };
  }, []);

  useEffect(() => {
    if (!menuTerbuka) return;
    const padaTombol = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuTerbuka(false);
    };
    window.addEventListener("keydown", padaTombol);
    return () => window.removeEventListener("keydown", padaTombol);
  }, [menuTerbuka]);

  const tautan = [
    { id: "hero", nama: "Beranda", href: "#hero" },
    { id: "layanan", nama: "Layanan", href: "#layanan" },
    { id: "integrasi", nama: "Integrasi", href: "#integrasi" },
    { id: "vidcon", nama: "ViDCon", href: "#vidcon" },
    { id: "layanan-khusus", nama: "Inovasi", href: "#layanan-khusus" },
    { id: "nol-rupiah", nama: "Nol Rupiah", href: "#nol-rupiah" },
    ...(tampilFaq ? [{ id: "faq", nama: "FAQ", href: "#faq" }] : []),
    { id: "kontak", nama: "Kontak", href: "#kontak" },
  ];

  const gelap = temaAktif === "gelap";

  const gayaHeader =
    tergulir || gelap
      ? gelap
        ? "bg-[#141f2e]/96 border-b border-white/10 text-white py-3 shadow-md shadow-black/15"
        : "bg-[#f6f6f2]/96 border-b border-slate-200/90 text-[#131c29] py-3"
      : "bg-transparent py-4 text-[#131c29]";

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-[background-color,border-color,padding,color] duration-200 ${gayaHeader}`}
    >
      <div className="max-w-[86.25rem] mx-auto px-5 sm:px-8">
        <div className="flex items-center justify-between gap-4">
          {/* Merek PeSTa */}
          <Link
            href="/pesta"
            className="flex items-center gap-3 group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0054a6] rounded-xl"
          >
            <div className="relative w-9 h-9 rounded-xl bg-white border border-slate-200 shadow-xs overflow-hidden flex items-center justify-center p-0.5 transition-transform group-hover:scale-105">
              <Image
                src="/images/pesta_logo.png"
                alt="Logo PESTA BPS Kabupaten Musi Rawas"
                width={36}
                height={36}
                className="object-contain rounded-lg w-full h-full"
                priority
              />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span
                  className={`pesta-display font-extrabold text-lg tracking-tight transition-colors duration-200 ${
                    gelap ? "text-white" : "text-[#131c29]"
                  }`}
                >
                  PeSTa
                </span>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-[#0054a6] text-white uppercase tracking-wider">
                  BPS
                </span>
              </div>
              <p
                className={`text-[11px] font-medium ${
                  gelap ? "text-slate-400" : "text-slate-500"
                }`}
              >
                Musi Rawas Digital
              </p>
            </div>
          </Link>

          {/* Navigasi Desktop Ramping & Tenang */}
          <nav
            aria-label="Navigasi utama PeSTa"
            className={`hidden xl:flex items-center gap-1 px-1.5 py-1 rounded-full border transition-colors ${
              gelap
                ? "bg-white/10 border-white/15"
                : "bg-white/95 border-slate-200/90 shadow-xs"
            }`}
          >
            {tautan.map((item) => {
              const aktif = item.id === babAktif;
              const kelas = `pesta-roll-btn px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0054a6] ${
                aktif
                  ? gelap
                    ? "bg-white text-[#141f2e] font-bold"
                    : "bg-[#131c29] text-white font-bold"
                  : gelap
                  ? "text-slate-300 hover:text-white"
                  : "text-slate-600 hover:text-[#0054a6]"
              }`;

              return (
                <a
                  key={item.id}
                  href={item.href}
                  aria-current={aktif ? "location" : undefined}
                  className={kelas}
                >
                  <RollText
                    text={item.nama}
                    accentClassName={aktif ? "text-current" : gelap ? "text-sky-300" : "text-[#0054a6]"}
                  />
                </a>
              );
            })}
          </nav>

          {/* Tombol Aksi & Menu Mobile */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onOpenVidcon}
              className="pesta-roll-btn hidden sm:inline-flex items-center gap-2 min-h-10 px-4 py-2 rounded-full bg-[#0054a6] hover:bg-[#004080] text-white text-xs font-bold shadow-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0054a6]"
            >
              <Video className="w-3.5 h-3.5" />
              <RollText text="ViDCon 0 Rp" accentClassName="text-white" />
            </button>

            <button
              type="button"
              onClick={() => setMenuTerbuka((v) => !v)}
              aria-label={menuTerbuka ? "Tutup menu navigasi" : "Buka menu navigasi"}
              aria-expanded={menuTerbuka}
              className={`xl:hidden w-10 h-10 rounded-xl flex items-center justify-center border transition-colors ${
                gelap
                  ? "border-white/20 bg-white/8 text-white"
                  : "border-slate-200 bg-white text-[#131c29]"
              }`}
            >
              {menuTerbuka ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Garis progres gulir tipis triwarna BPS */}
      <div aria-hidden="true" className="absolute bottom-0 left-0 right-0 h-[2px] bg-transparent">
        <m.div
          style={{
            scaleX: kurangiGerak ? 0 : scrollYProgress,
            transformOrigin: "left",
          }}
          className="h-full w-full bg-gradient-to-r from-[#0054a6] via-[#16794b] to-[#e07a16] will-change-transform"
        />
      </div>

      {/* Drawer Navigasi Mobile */}
      <div
        className={`xl:hidden grid transition-all duration-300 ease-out ${
          menuTerbuka ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
        aria-hidden={!menuTerbuka}
      >
        <div className="overflow-hidden">
          <div className="bg-white border-b border-slate-200 px-5 pt-4 pb-6 mt-3 shadow-xl text-[#131c29]">
            <div className="flex flex-col gap-1">
              {tautan.map((item) => (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={() => setMenuTerbuka(false)}
                  className="px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:text-[#0054a6] rounded-xl transition-colors"
                >
                  {item.nama}
                </a>
              ))}
              <button
                type="button"
                onClick={() => {
                  setMenuTerbuka(false);
                  onOpenVidcon();
                }}
                className="mt-2 min-h-11 inline-flex items-center justify-center gap-2 rounded-full bg-[#0054a6] text-white text-sm font-bold"
              >
                <Video className="w-4 h-4" />
                <span>Jadwalkan ViDCon Gratis (0 Rp)</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
