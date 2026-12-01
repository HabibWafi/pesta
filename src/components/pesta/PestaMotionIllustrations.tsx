"use client";

import { m } from "framer-motion";
import { useKurangiGerak } from "@/lib/use-kurangi-gerak";

/**
 * Karakter maskot asisten digital Beregam BPS Musi Rawas (non-kotak, latar transparan).
 * Memadukan palet triwarna resmi BPS dengan gerak melambai, mata berkedip halus,
 * dan gelembung chat melayang — otomatis diam saat a11y-diam aktif.
 */
export function KarakterBeregam({ className = "" }: { className?: string }) {
  const kurangiGerak = useKurangiGerak();

  return (
    <div
      aria-hidden="true"
      className={`relative select-none pointer-events-none ${className}`}
    >
      <svg
        viewBox="0 0 260 250"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full drop-shadow-[0_22px_32px_rgba(0,0,0,0.34)]"
      >
        <defs>
          <linearGradient id="brg-body" x1="60" y1="60" x2="195" y2="215" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1e88e5" />
            <stop offset="55%" stopColor="#0054a6" />
            <stop offset="100%" stopColor="#003670" />
          </linearGradient>
          <linearGradient id="brg-visor" x1="80" y1="78" x2="180" y2="140" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0c1824" />
            <stop offset="100%" stopColor="#182b3e" />
          </linearGradient>
          <linearGradient id="brg-wa" x1="175" y1="22" x2="245" y2="85" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#34d399" />
            <stop offset="100%" stopColor="#16794b" />
          </linearGradient>
          <radialGradient id="brg-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#34d399" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#34d399" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Pendaran atmosferik lembut di belakang karakter (tanpa bingkai kotak) */}
        <circle cx="130" cy="132" r="98" fill="url(#brg-glow)" />

        {/* Bayangan elips mengambang di bawah */}
        <m.ellipse
          cx="126"
          cy="232"
          rx="52"
          ry="9"
          fill="#060c14"
          fillOpacity="0.5"
          style={{ transformOrigin: "126px 232px" }}
          animate={kurangiGerak ? undefined : { scaleX: [1, 0.8, 1], opacity: [0.5, 0.3, 0.5] }}
          transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
        />

        {/* Badan utama melayang halus */}
        <m.g
          animate={kurangiGerak ? undefined : { y: [0, -9, 0] }}
          transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
        >
          {/* Antena sinyal 24/7 */}
          <path d="M126 54 L126 32" stroke="#93c5fd" strokeWidth="4" strokeLinecap="round" />
          <m.circle
            cx="126"
            cy="26"
            r="9"
            fill="#e07a16"
            animate={kurangiGerak ? undefined : { scale: [1, 1.2, 1] }}
            transition={{ duration: 2.2, repeat: Infinity }}
          />
          <circle cx="123" cy="23" r="3" fill="#fde68a" />

          {/* Tangan kiri (istirahat) */}
          <rect x="44" y="138" width="24" height="44" rx="12" fill="#0d4a8a" transform="rotate(14 44 138)" />

          {/* Tangan kanan melambai ramah */}
          <m.g
            style={{ originX: "184px", originY: "152px" }}
            animate={kurangiGerak ? undefined : { rotate: [0, -18, 6, -14, 0] }}
            transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
          >
            <rect x="184" y="114" width="24" height="48" rx="12" fill="#34d399" transform="rotate(-24 184 114)" />
            <circle cx="204" cy="112" r="11" fill="#6ee7b7" />
          </m.g>

          {/* Kepala & tubuh terpadu ergonomis */}
          <rect x="64" y="54" width="124" height="94" rx="42" fill="url(#brg-body)" stroke="#93c5fd" strokeOpacity="0.45" strokeWidth="2.5" />
          <rect x="78" y="142" width="96" height="66" rx="30" fill="#f8fafc" />
          {/* Lanyard & Lencana Triwarna BPS */}
          <path d="M98 144 L126 170 L154 144" stroke="#0054a6" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="108" y="164" width="36" height="24" rx="8" fill="#141f2e" />
          <rect x="115" y="176" width="5" height="7" rx="2" fill="#3b82f6" />
          <rect x="123" y="172" width="5" height="11" rx="2" fill="#34d399" />
          <rect x="131" y="169" width="5" height="14" rx="2" fill="#f59e0b" />

          {/* Visor wajah ekspresif */}
          <rect x="78" y="72" width="96" height="58" rx="26" fill="url(#brg-visor)" />

          {/* Mata berkedip lembut */}
          <m.g
            animate={kurangiGerak ? undefined : { scaleY: [1, 1, 0.12, 1, 1] }}
            transition={{ duration: 4.6, repeat: Infinity, times: [0, 0.46, 0.5, 0.54, 1] }}
            style={{ originY: "96px" }}
          >
            <circle cx="105" cy="96" r="8" fill="#34d399" />
            <circle cx="102" cy="93" r="2.8" fill="#ffffff" />
            <circle cx="147" cy="96" r="8" fill="#34d399" />
            <circle cx="144" cy="93" r="2.8" fill="#ffffff" />
          </m.g>

          {/* Senyum ramah */}
          <path
            d="M114 113 Q126 123 138 113"
            stroke="#6ee7b7"
            strokeWidth="3.5"
            strokeLinecap="round"
          />

          {/* Rona pipi halus */}
          <ellipse cx="92" cy="108" rx="6" ry="3.5" fill="#f59e0b" fillOpacity="0.4" />
          <ellipse cx="160" cy="108" rx="6" ry="3.5" fill="#f59e0b" fillOpacity="0.4" />
        </m.g>

        {/* Gelembung chat WhatsApp mengambang di kanan atas */}
        <m.g
          animate={kurangiGerak ? undefined : { y: [0, -7, 0], x: [0, 3, 0] }}
          transition={{ duration: 2.9, repeat: Infinity, ease: "easeInOut", delay: 0.4 }}
        >
          <path
            d="M180 42 C180 28 192 20 212 20 C232 20 246 28 246 42 C246 56 232 66 212 66 L195 66 L181 76 L185 62 C182 56 180 49 180 42 Z"
            fill="url(#brg-wa)"
          />
          <circle cx="201" cy="43" r="4" fill="#ffffff" />
          <circle cx="213" cy="43" r="4" fill="#ffffff" fillOpacity="0.85" />
          <circle cx="225" cy="43" r="4" fill="#ffffff" fillOpacity="0.7" />
        </m.g>

        {/* Lencana bintang data mengambang di kiri atas */}
        <m.g
          animate={kurangiGerak ? undefined : { y: [0, 6, 0], rotate: [0, 8, 0] }}
          transition={{ duration: 3.8, repeat: Infinity, ease: "easeInOut" }}
          style={{ originX: "42px", originY: "62px" }}
        >
          <circle cx="42" cy="62" r="20" fill="#1e293b" stroke="#38bdf8" strokeOpacity="0.55" strokeWidth="2" />
          <rect x="33" y="62" width="4" height="10" rx="1.5" fill="#38bdf8" />
          <rect x="40" y="56" width="4" height="16" rx="1.5" fill="#34d399" />
          <rect x="47" y="52" width="4" height="20" rx="1.5" fill="#f59e0b" />
        </m.g>
      </svg>
    </div>
  );
}

/**
 * Objek isometrik terapung Program Desa Cantik (tanpa bingkai kotak).
 * Menggambarkan pulau data desa agropolitan dengan aliran sungai & pin statistik berdenyut.
 */
export function ObjekDesaCantik({ className = "" }: { className?: string }) {
  const kurangiGerak = useKurangiGerak();

  return (
    <div
      aria-hidden="true"
      className={`relative select-none pointer-events-none ${className}`}
    >
      <svg
        viewBox="0 0 280 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full drop-shadow-[0_18px_28px_rgba(0,0,0,0.35)]"
      >
        <defs>
          <linearGradient id="dc-top" x1="40" y1="60" x2="235" y2="155" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#34d399" />
            <stop offset="100%" stopColor="#16794b" />
          </linearGradient>
          <linearGradient id="dc-side" x1="40" y1="120" x2="240" y2="180" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0f5132" />
            <stop offset="100%" stopColor="#0a3622" />
          </linearGradient>
        </defs>

        <m.g
          animate={kurangiGerak ? undefined : { y: [0, -6, 0] }}
          transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
        >
          {/* Alas isometrik desa */}
          <path d="M140 176 L32 124 L32 138 L140 190 L248 138 L248 124 Z" fill="url(#dc-side)" />
          <path d="M140 72 L248 124 L140 176 L32 124 Z" fill="url(#dc-top)" stroke="#a7f3d0" strokeOpacity="0.4" strokeWidth="1.5" />

          {/* Aliran Sungai Musi melintasi desa */}
          <path
            d="M84 99 C116 112 136 105 152 122 C166 136 184 142 204 146"
            stroke="#38bdf8"
            strokeWidth="12"
            strokeLinecap="round"
            strokeOpacity="0.88"
          />
          <path
            d="M84 99 C116 112 136 105 152 122 C166 136 184 142 204 146"
            stroke="#bae6fd"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray="6 8"
          />

          {/* Pendopo / Balai Desa Isometrik */}
          <polygon points="104,114 134,99 164,114 134,129" fill="#f59e0b" />
          <polygon points="112,118 134,107 134,132 112,123" fill="#fef3c7" />
          <polygon points="134,107 156,118 156,123 134,132" fill="#e2e8f0" />
          <polygon points="100,111 134,88 168,111 134,124" fill="#e07a16" />

          {/* Garis penghubung data antar-pin */}
          <path d="M78 86 Q136 42 198 84" stroke="#7dd3fc" strokeWidth="1.8" strokeDasharray="4 4" />

          {/* 3 Pin Data Statistik Berdenyut */}
          {[
            { cx: 78, cy: 86, fill: "#38bdf8", delay: 0 },
            { cx: 138, cy: 52, fill: "#f59e0b", delay: 0.5 },
            { cx: 198, cy: 84, fill: "#34d399", delay: 1 },
          ].map((pin, idx) => (
            <m.g
              key={idx}
              animate={kurangiGerak ? undefined : { y: [0, -5, 0] }}
              transition={{ duration: 2.4, repeat: Infinity, delay: pin.delay, ease: "easeInOut" }}
            >
              <circle cx={pin.cx} cy={pin.cy} r="14" fill={pin.fill} fillOpacity="0.22" />
              <circle cx={pin.cx} cy={pin.cy} r="7.5" fill={pin.fill} stroke="#ffffff" strokeWidth="2" />
            </m.g>
          ))}
        </m.g>
      </svg>
    </div>
  );
}

/**
 * Objek terapung non-kotak di sisi kiri Dual-Path Hero ("Jelajahi Data Resmi").
 */
export function ObjekDualPathKiri({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`select-none pointer-events-none ${className}`}>
      <svg viewBox="0 0 220 260" fill="none" className="w-full h-full drop-shadow-[0_24px_34px_rgba(0,84,166,0.16)]">
        <circle cx="105" cy="130" r="82" stroke="#0054a6" strokeOpacity="0.16" strokeWidth="1.5" strokeDasharray="5 7" />
        <circle cx="105" cy="130" r="56" stroke="#16794b" strokeOpacity="0.2" strokeWidth="1.5" />
        {/* Kartu melayang miring tanpa kotak kaku */}
        <g transform="rotate(-8 110 130)">
          <rect x="44" y="64" width="128" height="136" rx="28" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
          <rect x="64" y="88" width="44" height="8" rx="4" fill="#0054a6" fillOpacity="0.22" />
          <rect x="64" y="148" width="18" height="32" rx="6" fill="#0054a6" />
          <rect x="90" y="130" width="18" height="50" rx="6" fill="#16794b" />
          <rect x="116" y="114" width="18" height="66" rx="6" fill="#e07a16" />
          <rect x="142" y="138" width="14" height="42" rx="6" fill="#3b82f6" />
          <path d="M68 134 L98 116 L124 100 L149 120" stroke="#0054a6" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="124" cy="100" r="5" fill="#e07a16" stroke="#ffffff" strokeWidth="2" />
        </g>
        {/* Satelit koin data */}
        <circle cx="176" cy="68" r="18" fill="#0054a6" />
        <path d="M169 68 L174 73 L184 63" stroke="#ffffff" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

/**
 * Objek terapung non-kotak di sisi kanan Dual-Path Hero ("Konsultasi Tatap Muka").
 */
export function ObjekDualPathKanan({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`select-none pointer-events-none ${className}`}>
      <svg viewBox="0 0 220 260" fill="none" className="w-full h-full drop-shadow-[0_24px_34px_rgba(22,121,75,0.16)]">
        <circle cx="115" cy="130" r="82" stroke="#16794b" strokeOpacity="0.18" strokeWidth="1.5" strokeDasharray="5 7" />
        <g transform="rotate(8 110 130)">
          <rect x="48" y="66" width="128" height="132" rx="28" fill="#141f2e" />
          {/* Avatar petugas statistik ramah */}
          <circle cx="112" cy="112" r="24" fill="#16794b" />
          <circle cx="112" cy="104" r="9" fill="#ffffff" />
          <path d="M97 125 C101 116 123 116 127 125" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" />
          {/* Gelombang audio konsultasi */}
          <rect x="74" y="154" width="6" height="14" rx="3" fill="#34d399" />
          <rect x="86" y="148" width="6" height="26" rx="3" fill="#38bdf8" />
          <rect x="98" y="152" width="6" height="18" rx="3" fill="#f59e0b" />
          <rect x="110" y="145" width="6" height="32" rx="3" fill="#34d399" />
          <rect x="122" y="151" width="6" height="20" rx="3" fill="#38bdf8" />
          <rect x="134" y="155" width="6" height="12" rx="3" fill="#34d399" />
          <rect x="146" y="150" width="6" height="22" rx="3" fill="#f59e0b" />
        </g>
        {/* Badge 0 Rp melayang */}
        <rect x="26" y="176" width="66" height="30" rx="15" fill="#16794b" />
        <text x="59" y="195" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="800" fontFamily="monospace">
          0 Rp
        </text>
      </svg>
    </div>
  );
}

/**
 * 4 Visualisasi motion-graphic interaktif untuk Layanan Statistik Nasional BPS RI.
 */
export function IlustrasiLayananNasional({
  jenis,
}: {
  jenis: "perpustakaan" | "statinalab" | "webapi" | "pstpusat";
}) {
  const kurangiGerak = useKurangiGerak();

  if (jenis === "perpustakaan") {
    return (
      <div aria-hidden="true" className="w-full h-44 flex items-center justify-center">
        <svg viewBox="0 0 340 165" fill="none" className="w-full h-full max-w-[330px]">
          {/* Rak & tumpukan publikasi digital terangkat */}
          <rect x="30" y="132" width="280" height="6" rx="3" fill="#334155" />
          {[
            { x: 52, w: 34, h: 86, fill: "#0054a6", delay: 0 },
            { x: 94, w: 28, h: 72, fill: "#16794b", delay: 0.2 },
            { x: 130, w: 38, h: 96, fill: "#38bdf8", delay: 0.35 },
            { x: 176, w: 30, h: 78, fill: "#e07a16", delay: 0.5 },
            { x: 214, w: 34, h: 88, fill: "#1e40af", delay: 0.65 },
            { x: 256, w: 28, h: 68, fill: "#10b981", delay: 0.8 },
          ].map((buku, i) => (
            <m.g
              key={i}
              animate={kurangiGerak ? undefined : { y: [0, -6, 0] }}
              transition={{ duration: 2.8, repeat: Infinity, delay: buku.delay, ease: "easeInOut" }}
            >
              <rect x={buku.x} y={130 - buku.h} width={buku.w} height={buku.h} rx="7" fill={buku.fill} />
              <rect x={buku.x + 7} y={142 - buku.h} width={buku.w - 14} height="5" rx="2.5" fill="#ffffff" fillOpacity="0.6" />
              <rect x={buku.x + 7} y={154 - buku.h} width={buku.w - 18} height="3.5" rx="1.75" fill="#ffffff" fillOpacity="0.35" />
            </m.g>
          ))}
          {/* Sinar pindai katalog OPAC */}
          <m.line
            x1="44"
            y1="26"
            x2="296"
            y2="26"
            stroke="#7dd3fc"
            strokeWidth="2"
            strokeDasharray="6 6"
            animate={kurangiGerak ? undefined : { y: [0, 88, 0] }}
            transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut" }}
          />
        </svg>
      </div>
    );
  }

  if (jenis === "statinalab") {
    return (
      <div aria-hidden="true" className="w-full h-44 flex items-center justify-center">
        <svg viewBox="0 0 340 165" fill="none" className="w-full h-full max-w-[330px]">
          {/* Matriks titik data mikro aman */}
          {Array.from({ length: 5 }).map((_, row) =>
            Array.from({ length: 9 }).map((__, col) => (
              <circle
                key={`${row}-${col}`}
                cx={52 + col * 29}
                cy={34 + row * 24}
                r="3.2"
                fill={(row + col) % 3 === 0 ? "#38bdf8" : "#475569"}
                fillOpacity={(row + col) % 3 === 0 ? 0.9 : 0.45}
              />
            ))
          )}
          {/* Lensa laboratorium data mikro */}
          <m.g
            animate={kurangiGerak ? undefined : { x: [-24, 24, -24] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
          >
            <circle cx="170" cy="82" r="44" fill="#0054a6" fillOpacity="0.22" stroke="#38bdf8" strokeWidth="2.5" />
            <circle cx="170" cy="82" r="28" stroke="#34d399" strokeWidth="1.5" strokeDasharray="4 4" />
            <path d="M156 90 L165 78 L174 84 L185 68" stroke="#f59e0b" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          </m.g>
        </svg>
      </div>
    );
  }

  if (jenis === "webapi") {
    return (
      <div aria-hidden="true" className="w-full h-44 flex items-center justify-center px-2">
        <div className="w-full max-w-[340px] rounded-2xl bg-[#0b131e] border border-sky-400/25 p-4 pesta-mono text-[11px] leading-relaxed text-left shadow-inner">
          <div className="flex items-center justify-between text-[10px] text-slate-400 pb-2 mb-2 border-b border-white/10">
            <span className="text-emerald-400 font-bold">GET /v1/api/list/domain/1605</span>
            <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold">200 OK</span>
          </div>
          <p className="text-slate-300">
            <span className="text-sky-300">&quot;status&quot;</span>: <span className="text-emerald-300">&quot;OK&quot;</span>,
          </p>
          <p className="text-slate-300">
            <span className="text-sky-300">&quot;domain&quot;</span>: <span className="text-amber-300">&quot;1605 · Musi Rawas&quot;</span>,
          </p>
          <p className="text-slate-300">
            <span className="text-sky-300">&quot;format&quot;</span>: <span className="text-emerald-300">&quot;JSON / RESTful&quot;</span>,
          </p>
          <m.div
            animate={kurangiGerak ? undefined : { opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="mt-2 h-1.5 w-2/3 rounded-full bg-gradient-to-r from-[#0054a6] via-[#34d399] to-[#f59e0b]"
          />
        </div>
      </div>
    );
  }

  // pstpusat: Jaringan Nusantara terhubung ke BPS RI
  return (
    <div aria-hidden="true" className="w-full h-44 flex items-center justify-center">
      <svg viewBox="0 0 340 165" fill="none" className="w-full h-full max-w-[330px]">
        {/* Garis busur koneksi antar-node provinsi ke pusat */}
        <path d="M72 96 Q116 42 156 108" stroke="#38bdf8" strokeWidth="2" strokeDasharray="5 5" />
        <path d="M156 108 Q210 48 258 84" stroke="#34d399" strokeWidth="2" strokeDasharray="5 5" />
        <path d="M72 96 Q180 148 286 92" stroke="#f59e0b" strokeWidth="1.5" strokeOpacity="0.65" strokeDasharray="4 6" />

        {/* Node Musi Rawas (1605) */}
        <m.circle
          cx="72"
          cy="96"
          r="18"
          fill="#16794b"
          fillOpacity="0.25"
          animate={kurangiGerak ? undefined : { scale: [1, 1.35, 1], opacity: [0.35, 0.08, 0.35] }}
          transition={{ duration: 2.2, repeat: Infinity }}
          style={{ originX: "72px", originY: "96px" }}
        />
        <circle cx="72" cy="96" r="7" fill="#34d399" stroke="#ffffff" strokeWidth="2" />
        <text x="72" y="126" textAnchor="middle" fill="#cbd5e1" fontSize="10" fontFamily="monospace">
          1605 · MURA
        </text>

        {/* Node PST BPS Pusat */}
        <m.circle
          cx="156"
          cy="108"
          r="24"
          fill="#0054a6"
          fillOpacity="0.3"
          animate={kurangiGerak ? undefined : { scale: [1, 1.3, 1], opacity: [0.45, 0.1, 0.45] }}
          transition={{ duration: 2.5, repeat: Infinity, delay: 0.4 }}
          style={{ originX: "156px", originY: "108px" }}
        />
        <circle cx="156" cy="108" r="10" fill="#38bdf8" stroke="#ffffff" strokeWidth="2.5" />
        <text x="156" y="142" textAnchor="middle" fill="#7dd3fc" fontSize="10" fontWeight="700" fontFamily="monospace">
          PST BPS RI
        </text>

        {/* Node Lintas Provinsi */}
        <circle cx="258" cy="84" r="6.5" fill="#f59e0b" stroke="#ffffff" strokeWidth="2" />
        <circle cx="286" cy="92" r="5" fill="#94a3b8" />
        <text x="266" y="114" textAnchor="middle" fill="#cbd5e1" fontSize="10" fontFamily="monospace">
          38 PROVINSI
        </text>
      </svg>
    </div>
  );
}

/**
 * Objek perisai dinamis non-kotak untuk Pemilih Eskalasi Pengaduan di Bab Kontak.
 */
export function IlustrasiPengaduan({
  tingkat,
}: {
  tingkat: "internal" | "lapor" | "wbs";
}) {
  const kurangiGerak = useKurangiGerak();
  const palet =
    tingkat === "internal"
      ? { utama: "#e07a16", aksen: "#fbbf24", cincin: "#0054a6" }
      : tingkat === "lapor"
      ? { utama: "#e11d48", aksen: "#fda4af", cincin: "#0054a6" }
      : { utama: "#0054a6", aksen: "#38bdf8", cincin: "#16794b" };

  return (
    <div aria-hidden="true" className="w-36 h-36 sm:w-44 sm:h-44 select-none pointer-events-none mx-auto">
      <svg viewBox="0 0 180 180" fill="none" className="w-full h-full drop-shadow-[0_18px_24px_rgba(19,28,41,0.14)]">
        <m.circle
          cx="90"
          cy="90"
          r="72"
          stroke={palet.cincin}
          strokeOpacity="0.25"
          strokeWidth="1.6"
          strokeDasharray="6 6"
          animate={kurangiGerak ? undefined : { rotate: 360 }}
          transition={{ duration: 24, repeat: Infinity, ease: "linear" }}
          style={{ originX: "90px", originY: "90px" }}
        />
        <m.g
          animate={kurangiGerak ? undefined : { y: [0, -6, 0] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        >
          {/* Perisai terpotong organik */}
          <path
            d="M90 26 L142 48 V92 C142 126 119 148 90 158 C61 148 38 126 38 92 V48 L90 26 Z"
            fill={palet.utama}
          />
          <path
            d="M90 36 L132 54 V90 C132 118 113 137 90 146 C67 137 48 118 48 90 V54 L90 36 Z"
            fill="#ffffff"
            fillOpacity="0.16"
          />
          {tingkat === "internal" && (
            <path d="M72 91 L85 104 L111 76" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          )}
          {tingkat === "lapor" && (
            <g stroke="#ffffff" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M68 96 V82 L106 68 V110 L68 96 Z" />
              <path d="M116 80 Q124 89 116 98" />
            </g>
          )}
          {tingkat === "wbs" && (
            <g>
              <rect x="70" y="84" width="40" height="32" rx="8" fill="#ffffff" />
              <path d="M78 84 V74 C78 66 102 66 102 74 V84" stroke="#ffffff" strokeWidth="6" strokeLinecap="round" />
              <circle cx="90" cy="99" r="4.5" fill={palet.utama} />
            </g>
          )}
        </m.g>
        <circle cx="144" cy="40" r="8" fill={palet.aksen} />
        <circle cx="34" cy="134" r="6" fill={palet.cincin} />
      </svg>
    </div>
  );
}
