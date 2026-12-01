"use client";

import { useEffect, type ReactNode } from "react";
import Lenis from "lenis";
import { useKurangiGerak } from "@/lib/use-kurangi-gerak";

/**
 * Mesin inersia gulir halus berbasis Lenis (adaptif otomatis pada 60Hz, 120Hz,
 * hingga 144Hz+ dengan exponential damping delta-time, seperti landonorris.com).
 *
 * Tetap aman bagi aksesibilitas & interaksi:
 * - Otomatis nonaktif saat `Hentikan Gerak` (`a11y-diam`) atau
 *   `prefers-reduced-motion` aktif, atau ketika modal terbuka.
 * - Tidak mengganggu gulir sentuh alami di layar sentuh kasar.
 * - Mengabaikan modal `[role="dialog"]` dan kontainer yang dapat digulir sendiri.
 */
export default function SmoothScrollProvider({
  children,
  terkunci = false,
}: {
  children: ReactNode;
  terkunci?: boolean;
}) {
  const kurangiGerak = useKurangiGerak();

  useEffect(() => {
    const klikAnchorNative = (e: MouseEvent) => {
      const tautan = (e.target as HTMLElement | null)?.closest<HTMLAnchorElement>(
        'a[href^="#"]'
      );
      if (!tautan) return;
      const hash = tautan.getAttribute("href");
      if (!hash || hash.length < 2) return;
      const tujuan = document.getElementById(hash.slice(1));
      if (!tujuan) return;
      e.preventDefault();
      window.history.pushState(null, "", hash);
      const top = Math.max(0, window.scrollY + tujuan.getBoundingClientRect().top - 12);
      window.scrollTo({ top, behavior: kurangiGerak ? "auto" : "smooth" });
    };

    if (kurangiGerak || terkunci) {
      document.addEventListener("click", klikAnchorNative);
      return () => document.removeEventListener("click", klikAnchorNative);
    }

    const pointerHalus = window.matchMedia("(pointer: fine)").matches;
    if (!pointerHalus) {
      document.addEventListener("click", klikAnchorNative);
      return () => document.removeEventListener("click", klikAnchorNative);
    }

    const lenis = new Lenis({
      lerp: 0.1,
      smoothWheel: true,
      wheelMultiplier: 1,
      autoRaf: true,
      prevent: (node) =>
        Boolean(node.closest('[role="dialog"], [data-lenis-prevent]')),
    });

    const klikAnchorLenis = (e: MouseEvent) => {
      const tautan = (e.target as HTMLElement | null)?.closest<HTMLAnchorElement>(
        'a[href^="#"]'
      );
      if (!tautan) return;
      const hash = tautan.getAttribute("href");
      if (!hash || hash.length < 2) return;
      const tujuan = document.getElementById(hash.slice(1));
      if (!tujuan) return;

      e.preventDefault();
      window.history.pushState(null, "", hash);
      lenis.scrollTo(tujuan, { offset: -12, duration: 1.05 });
    };

    document.addEventListener("click", klikAnchorLenis);

    return () => {
      document.removeEventListener("click", klikAnchorLenis);
      lenis.destroy();
    };
  }, [kurangiGerak, terkunci]);

  return <>{children}</>;
}
