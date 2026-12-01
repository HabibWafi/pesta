"use client";

import { useEffect, useState } from "react";

/**
 * Memantau apakah pengunjung meminta gerak halaman dikurangi, baik melalui
 * pengaturan sistem operasi (`prefers-reduced-motion`) maupun melalui saklar
 * manual "Hentikan Gerak" (`html.a11y-diam`) pada AccessibilityWidget.
 *
 * Selalu bernilai `false` pada render pertama di server agar hidrasi cocok,
 * lalu disinkronkan di browser pada frame pertama.
 */
export function useKurangiGerak(): boolean {
  const [kurangi, setKurangi] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const html = document.documentElement;

    const periksa = () => {
      setKurangi(media.matches || html.classList.contains("a11y-diam"));
    };

    periksa();
    media.addEventListener("change", periksa);

    const pengamat = new MutationObserver(periksa);
    pengamat.observe(html, { attributes: true, attributeFilter: ["class"] });

    return () => {
      media.removeEventListener("change", periksa);
      pengamat.disconnect();
    };
  }, []);

  return kurangi;
}
