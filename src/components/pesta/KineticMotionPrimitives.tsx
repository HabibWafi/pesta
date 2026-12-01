"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { m, useInView, useScroll, useTransform } from "framer-motion";
import { useKurangiGerak } from "@/lib/use-kurangi-gerak";

/**
 * Pembaca media query yang aman SSR (React 19 useSyncExternalStore) untuk
 * menyesuaikan efek sticky/scroll pada layar laptop pendek berskala 125%–150%.
 */
export function useMediaQueryCocok(query: string): boolean {
  return useSyncExternalStore(
    (onStoreChange) => {
      if (typeof window === "undefined") return () => {};
      const mq = window.matchMedia(query);
      mq.addEventListener("change", onStoreChange);
      return () => mq.removeEventListener("change", onStoreChange);
    },
    () => (typeof window !== "undefined" ? window.matchMedia(query).matches : false),
    () => false
  );
}

/**
 * Teks bergulir vertikal lembut saat hover (memakai properti CSS transform
 * murni agar bebas konflik Tailwind v4).
 */
export function RollText({
  text,
  accentClassName = "text-current",
}: {
  text: string;
  accentClassName?: string;
}) {
  return (
    <span className="relative inline-flex overflow-hidden leading-tight whitespace-nowrap">
      <span className="pesta-roll-top inline-block">{text}</span>
      <span
        aria-hidden="true"
        className={`pesta-roll-bottom absolute inset-0 inline-block ${accentClassName}`}
      >
        {text}
      </span>
    </span>
  );
}

function StickyCurtainActive({
  atas,
  bawah,
  latarAtas,
  latarBawah,
}: {
  atas: ReactNode;
  bawah: ReactNode;
  latarAtas?: string;
  latarBawah: string;
}) {
  const trackRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  // Berlangsung selama fase awal gulir saat `bawah` meluncur naik menutupi `atas`
  const atasScale = useTransform(scrollYProgress, [0.04, 0.44], [1, 0.94]);
  const atasOpacity = useTransform(scrollYProgress, [0.04, 0.46], [1, 0.72]);
  const atasY = useTransform(scrollYProgress, [0.04, 0.44], [0, -20]);

  return (
    <div
      ref={trackRef}
      className="relative"
      style={latarAtas ? { backgroundColor: latarAtas } : undefined}
    >
      <div className="lg:sticky lg:top-0 lg:z-0">
        <m.div
          style={{ scale: atasScale, opacity: atasOpacity, y: atasY }}
          className="will-change-transform origin-top"
        >
          {atas}
        </m.div>
      </div>
      <div
        className="relative z-10 rounded-t-[2rem] sm:rounded-t-[2.75rem] shadow-[0_-24px_60px_rgba(15,23,42,0.14)] overflow-x-clip"
        style={{ backgroundColor: latarBawah }}
      >
        {bawah}
      </div>
    </div>
  );
}

/**
 * Replika pola `sticky-track is-home-otot` (Over-the-Top Curtain Cover):
 * Konten `atas` (<= 100svh) menempel dengan `position: sticky; top: 0` sambil
 * mengecil lembut (`scale 1 -> 0.94`) & meredup saat konten `bawah` meluncur
 * naik menutupinya seperti membalik halaman layar penuh.
 */
export function StickyCurtainTrack({
  atas,
  bawah,
  latarAtas,
  latarBawah = "#f6f6f2",
}: {
  atas: ReactNode;
  bawah: ReactNode;
  latarAtas?: string;
  latarBawah?: string;
}) {
  const kurangiGerak = useKurangiGerak();
  // Hanya aktifkan Sticky Curtain pada layar desktop yang cukup tinggi (>= 860px)
  // agar bagian bawah Hero & #inklusi tidak pernah tertutup di laptop berskala 125%–150%.
  const layarCukupTinggi = useMediaQueryCocok(
    "(min-width: 1024px) and (min-height: 860px)"
  );

  if (kurangiGerak || !layarCukupTinggi) {
    return (
      <div
        className="relative"
        style={latarAtas ? { backgroundColor: latarAtas } : undefined}
      >
        <div>{atas}</div>
        <div style={{ backgroundColor: latarBawah }}>{bawah}</div>
      </div>
    );
  }

  return (
    <StickyCurtainActive
      atas={atas}
      bawah={bawah}
      latarAtas={latarAtas}
      latarBawah={latarBawah}
    />
  );
}

/**
 * Transisi lembar naik berbasis gulir langsung (scroll-scrubbed GPU sheet rise):
 * Saat seksi memasuki layar, lembar membesar halus dari 0.96 -> 1 dan terangkat
 * 32px -> 0px dengan sudut melengkung yang melurus — terasa nyata saat digulir
 * turun maupun naik tanpa menyembunyikan isi seksi sebelumnya.
 */
export function ScrollSceneTransition({
  children,
  className = "",
  skalaAwal = 0.965,
  geserY = 32,
}: {
  children: ReactNode;
  className?: string;
  skalaAwal?: number;
  geserY?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const kurangiGerak = useKurangiGerak();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 98%", "start 35%"],
  });

  const scale = useTransform(scrollYProgress, [0, 1], [skalaAwal, 1]);
  const y = useTransform(scrollYProgress, [0, 1], [geserY, 0]);
  const opacity = useTransform(scrollYProgress, [0, 0.5, 1], [0.68, 0.96, 1]);

  if (kurangiGerak) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div ref={ref} className="relative w-full">
      <m.div
        style={{ scale, y, opacity }}
        className={`will-change-transform origin-top ${className}`}
      >
        {children}
      </m.div>
    </div>
  );
}

/**
 * Judul dengan animasi topeng geser bersih (Clip-Mask Slide-Up Reveal).
 * `useInView` dipasang pada pembungkus luar (`wrapperRef`) yang diam di layout
 * agar `translateY(100%)` pada elemen dalam tidak pernah menyembunyikan dirinya
 * sendiri dari IntersectionObserver.
 */
export function ClipMaskHeading({
  children,
  className = "",
  delay = 0,
  segera = false,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  segera?: boolean;
}) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const kurangiGerak = useKurangiGerak();
  const terlihat = useInView(wrapperRef, { once: true, amount: "some" });

  if (kurangiGerak) {
    return <div className={className}>{children}</div>;
  }

  const aktif = segera || terlihat;

  return (
    <div ref={wrapperRef} className={`overflow-hidden pb-1 -mb-1 ${className}`}>
      <m.div
        initial={{ y: "100%", opacity: 0 }}
        animate={aktif ? { y: "0%", opacity: 1 } : { y: "100%", opacity: 0 }}
        transition={{ duration: 0.66, delay, ease: [0.22, 1, 0.36, 1] }}
        className="will-change-transform"
      >
        {children}
      </m.div>
    </div>
  );
}

/**
 * Animasi masuk terarah Out-to-In (zoom lembut atau luncur kiri/kanan/bawah)
 * murni GPU transform + opacity untuk membedakan irama tiap blok konten.
 */
export function OutToInMotion({
  children,
  arah = "zoom-in",
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  arah?: "zoom-in" | "kiri" | "kanan" | "bawah";
  delay?: number;
  className?: string;
}) {
  const kurangiGerak = useKurangiGerak();

  if (kurangiGerak) {
    return <div className={className}>{children}</div>;
  }

  const awal =
    arah === "kiri"
      ? { opacity: 0, x: -38, scale: 0.97 }
      : arah === "kanan"
      ? { opacity: 0, x: 38, scale: 0.97 }
      : arah === "bawah"
      ? { opacity: 0, y: 34, scale: 0.97 }
      : { opacity: 0, scale: 0.91, y: 18 };

  return (
    <m.div
      initial={awal}
      whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.64, delay, ease: [0.22, 1, 0.36, 1] }}
      className={`will-change-transform ${className}`}
    >
      {children}
    </m.div>
  );
}

/**
 * Animasi ketik (Typewriter) ringan berbasis `useInView` dengan kursor berkedip.
 * Memakai ruang teks terukur stabil agar tinggi halaman tidak pernah melompat,
 * dan langsung menampilkan teks utuh saat `a11y-diam` / reduced-motion menyala.
 */
export function TypewriterText({
  text,
  kecepatanMs = 22,
  tundaMs = 120,
  kursor = true,
  triggerKey,
  className = "",
}: {
  text: string;
  kecepatanMs?: number;
  tundaMs?: number;
  kursor?: boolean;
  triggerKey?: string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const kurangiGerak = useKurangiGerak();
  const terlihat = useInView(ref, { once: true, amount: 0.35 });
  const [panjang, setPanjang] = useState(0);

  useEffect(() => {
    if (kurangiGerak) return;
    if (!terlihat) return;

    let indeks = 0;
    let intervalId = 0;
    const mulaiTimer = window.setTimeout(() => {
      setPanjang(0);
      intervalId = window.setInterval(() => {
        indeks += 1;
        setPanjang(indeks);
        if (indeks >= text.length) {
          window.clearInterval(intervalId);
        }
      }, kecepatanMs);
    }, tundaMs);

    return () => {
      window.clearTimeout(mulaiTimer);
      if (intervalId) window.clearInterval(intervalId);
    };
  }, [kecepatanMs, kurangiGerak, terlihat, text, triggerKey, tundaMs]);

  const tampil = kurangiGerak ? text : text.slice(0, panjang);
  const selesai = kurangiGerak || panjang >= text.length;

  return (
    <span ref={ref} className={`relative inline-block ${className}`}>
      {/* Teks asli menjaga lebar/tinggi statis sehingga tidak memicu layout shift */}
      <span className="invisible select-none" aria-hidden="true">
        {text}
      </span>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="absolute inset-0">
        {tampil}
        {kursor && !selesai && (
          <span className="inline-block w-[2px] h-[0.95em] ml-0.5 align-middle bg-current animate-pulse" />
        )}
      </span>
    </span>
  );
}

/**
 * Garis kontur topografi organik super ringan di latar belakang.
 */
export function OrganicContourBackdrop({
  tema = "terang",
  className = "",
}: {
  tema?: "terang" | "gelap";
  className?: string;
}) {
  const stroke = tema === "terang" ? "#0054a6" : "#7dd3fc";
  const strokeAlt = tema === "terang" ? "#16794b" : "#6ee7b7";
  const op = tema === "terang" ? 0.1 : 0.11;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none overflow-hidden ${className}`}
    >
      <svg
        viewBox="0 0 1440 600"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full"
      >
        <path
          d="M-120 180 C 160 40, 380 340, 680 190 C 980 40, 1180 280, 1560 120"
          stroke={stroke}
          strokeOpacity={op}
          strokeWidth="1.35"
        />
        <path
          d="M-80 390 C 240 220, 440 520, 780 350 C 1090 190, 1280 460, 1560 300"
          stroke={strokeAlt}
          strokeOpacity={op}
          strokeWidth="1.3"
        />
        <path
          d="M120 -40 C 320 140, 120 380, 390 540 C 620 670, 960 460, 1260 620"
          stroke={stroke}
          strokeOpacity={op * 0.78}
          strokeWidth="1.05"
        />
        <ellipse
          cx="1160"
          cy="190"
          rx="260"
          ry="130"
          transform="rotate(-14 1160 190)"
          stroke={stroke}
          strokeOpacity={op * 0.75}
          strokeWidth="1"
          strokeDasharray="6 8"
        />
        <ellipse
          cx="220"
          cy="450"
          rx="240"
          ry="120"
          transform="rotate(12 220 450)"
          stroke={strokeAlt}
          strokeOpacity={op * 0.7}
          strokeWidth="1"
          strokeDasharray="4 7"
        />
      </svg>
    </div>
  );
}

/**
 * Transisi lengkung organik halus antar-seksi.
 */
export function CurvedDivider({
  atas,
  bawah,
}: {
  atas: string;
  bawah: string;
}) {
  return (
    <div
      aria-hidden="true"
      className="relative w-full overflow-hidden leading-none -mb-px select-none"
      style={{ backgroundColor: atas }}
    >
      <svg
        viewBox="0 0 1440 76"
        preserveAspectRatio="none"
        className="w-full h-10 sm:h-14 lg:h-[74px] block"
      >
        <path
          d="M0 76 L0 32 Q720 -22 1440 32 L1440 76 Z"
          fill={bawah}
        />
      </svg>
    </div>
  );
}

/**
 * Pita dekoratif editorial halus antar-seksi yang mengalir mulus pada GPU CSS.
 */
export function KineticTickerRibbon({
  item,
  tema = "terang",
  terbalik = false,
}: {
  item: readonly string[];
  tema?: "terang" | "gelap";
  terbalik?: boolean;
}) {
  const warnaTeks =
    tema === "gelap"
      ? "text-slate-300/80 border-white/10 bg-[#101925]"
      : "text-slate-600 border-slate-200/90 bg-white/85";

  const segmen = (
    <div className="flex items-center shrink-0 gap-8 pr-8">
      {item.map((teks, idx) => {
        const warnaTitik =
          idx % 3 === 0
            ? "bg-[#0054a6]"
            : idx % 3 === 1
            ? "bg-[#16794b]"
            : "bg-[#e07a16]";
        return (
          <span
            key={`${teks}-${idx}`}
            className="inline-flex items-center gap-3.5 pesta-mono text-[11px] uppercase tracking-[0.22em] font-semibold whitespace-nowrap"
          >
            <span className={`w-2 h-2 rounded-full ${warnaTitik}`} />
            <span>{teks}</span>
          </span>
        );
      })}
    </div>
  );

  return (
    <div
      aria-hidden="true"
      className={`relative w-full overflow-hidden border-y py-3 select-none ${warnaTeks}`}
    >
      <div
        className={
          terbalik ? "pesta-marquee-track-reverse" : "pesta-marquee-track"
        }
      >
        {segmen}
        {segmen}
      </div>
    </div>
  );
}

/**
 * Ornamen blueprint arsitektural ringan (tanpa kata "BAB").
 */
export function AmbientBlueprintDecor({
  tema = "terang",
  labelKiri = "03°13'S · 102°57'E",
  labelKanan = "BPS KAB. MUSI RAWAS · 1605",
  topOffsetClassName = "pt-6",
}: {
  tema?: "terang" | "gelap";
  labelKiri?: string;
  labelKanan?: string;
  topOffsetClassName?: string;
}) {
  const garis = tema === "gelap" ? "border-white/10" : "border-slate-300/70";
  const teks = tema === "gelap" ? "text-slate-500" : "text-slate-400";

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none absolute inset-0 overflow-hidden z-0"
    >
      <div
        className={`hidden lg:flex items-center justify-between px-8 ${topOffsetClassName} pesta-mono text-[10px] tracking-[0.22em] uppercase ${teks}`}
      >
        <span className="inline-flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-[#0054a6]/70" />
          {labelKiri}
        </span>
        <span className="inline-flex items-center gap-2">
          {labelKanan}
          <span className="w-1.5 h-1.5 rounded-full bg-[#16794b]/70" />
        </span>
      </div>

      <div
        className={`hidden md:block absolute -left-16 top-1/4 w-44 h-44 rounded-full border border-dashed ${garis}`}
      />
      <div
        className={`hidden md:flex items-center justify-center absolute -right-12 bottom-1/4 w-36 h-36 rounded-full border ${garis}`}
      >
        <span className="w-2.5 h-2.5 rounded-full bg-[#e07a16]/55" />
      </div>
    </div>
  );
}

/**
 * Rel indikator posisi seksi mengambang di sisi kanan layar desktop lebar.
 */
export function FloatingChapterRail({
  daftarBab,
  babAktif,
  temaAktif,
}: {
  daftarBab: { id: string; label: string }[];
  babAktif: string;
  temaAktif: "terang" | "gelap";
}) {
  const gelap = temaAktif === "gelap";
  const sedangVidcon = babAktif === "vidcon";

  return (
    <aside
      aria-label="Navigasi seksi halaman"
      aria-hidden={sedangVidcon}
      className={`hidden min-[1760px]:flex fixed right-4 top-1/2 -translate-y-1/2 z-40 flex-col gap-1.5 p-2 rounded-2xl border transition-[opacity,background-color,border-color] duration-200 shadow-lg ${
        sedangVidcon ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
      style={{
        backgroundColor: gelap ? "rgba(20, 31, 46, 0.92)" : "rgba(255, 255, 255, 0.94)",
        borderColor: gelap ? "rgba(255, 255, 255, 0.14)" : "rgba(148, 163, 184, 0.35)",
      }}
    >
      {daftarBab.map((seksi, idx) => {
        const aktif = seksi.id === babAktif;
        return (
          <a
            key={seksi.id}
            href={`#${seksi.id}`}
            title={seksi.label}
            aria-current={aktif ? "location" : undefined}
            className={`group flex items-center justify-end gap-2 px-2 py-1 rounded-xl text-[10px] font-semibold transition-colors ${
              aktif
                ? gelap
                  ? "bg-white/14 text-white"
                  : "bg-[#0054a6]/10 text-[#0054a6]"
                : gelap
                ? "text-slate-400 hover:text-white"
                : "text-slate-400 hover:text-[#131c29]"
            }`}
          >
            <span className="pesta-mono tracking-wider">0{idx + 1}</span>
            <span className="max-w-[82px] truncate">{seksi.label}</span>
            <span
              className={`h-2 rounded-full transition-all duration-200 ${
                aktif
                  ? "w-4 bg-[#e07a16]"
                  : gelap
                  ? "w-1.5 bg-slate-500 group-hover:bg-sky-300"
                  : "w-1.5 bg-slate-300 group-hover:bg-[#0054a6]"
              }`}
            />
          </a>
        );
      })}
    </aside>
  );
}

/**
 * Animasi masuk lembut berbasis GPU saat memasuki layar.
 */
export function RevealEditorial({
  children,
  className = "",
  delay = 0,
  yOffset = 24,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  yOffset?: number;
}) {
  const kurangiGerak = useKurangiGerak();

  if (kurangiGerak) {
    return <div className={className}>{children}</div>;
  }

  return (
    <m.div
      initial={{ opacity: 0, y: yOffset }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.62, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </m.div>
  );
}

/**
 * Bingkai visual dengan efek parallax GPU langsung (tanpa useSpring tambahan).
 * Menyertakan `relative` pada pembungkus `<m.div>` internal agar `<Image fill />`
 * selalu mempunyai parent berposisi valid (0 warning Next.js Dev Overlay).
 */
export function ParallaxFrame({
  children,
  className = "",
  rentangY = 18,
}: {
  children: ReactNode;
  className?: string;
  rentangY?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const kurangiGerak = useKurangiGerak();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [rentangY, -rentangY]);

  if (kurangiGerak) {
    return (
      <div ref={ref} className={`relative ${className}`}>
        {children}
      </div>
    );
  }

  return (
    <div ref={ref} className={`relative ${className}`}>
      <m.div style={{ y }} className="relative w-full h-full will-change-transform">
        {children}
      </m.div>
    </div>
  );
}
