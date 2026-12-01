import type { ObservasiDashboard } from "@/lib/schemas/dashboard-data";

type View = "number" | "line" | "bar" | "stacked" | "composition" | "map";
const format = (value: string | number) =>
  new Intl.NumberFormat("id-ID", { maximumFractionDigits: 4 }).format(Number(value));

// Palet kategorikal resmi BPS (Cobalt, Amber, Emerald, Sky, Indigo, Teal)
const colors = ["#0054a6", "#e07a16", "#16794b", "#0284c7", "#7c3aed", "#0f766e"];
const label = (row: ObservasiDashboard) =>
  [row.periode, row.wilayahNama, ...Object.values(row.dimensi)].join(" · ");

export default function DataChart({ rows, type }: { rows: ObservasiDashboard[]; type: View }) {
  const numeric = rows.filter(
    (row) => row.nilai.trim() !== "" && Number.isFinite(Number(row.nilai))
  );
  if (!numeric.length) {
    return (
      <p className="py-20 text-center text-sm text-[#526073]">
        Tidak ada nilai numerik untuk divisualisasikan.
      </p>
    );
  }

  const periods = new Set(numeric.map((row) => row.periodeKode));
  const areas = new Set(numeric.map((row) => row.wilayahKode));
  const dimensions = [...new Set(numeric.flatMap((row) => Object.keys(row.dimensi)))];
  const varying = dimensions.filter(
    (key) => new Set(numeric.map((row) => row.dimensi[key])).size > 1
  );
  const totalMixed = varying.some((key) =>
    numeric.some((row) =>
      /^(total|jumlah|jumlah\/total|laki-laki \+ perempuan)$/i.test(row.dimensi[key] ?? "")
    )
  );
  const categoricalLabel = (row: ObservasiDashboard) =>
    [
      ...(periods.size > 1 ? [row.periode] : []),
      ...(areas.size > 1 ? [row.wilayahNama] : []),
      ...varying.map((key) => row.dimensi[key]),
    ].join(" · ") || row.periode;

  const explanation = (text: string) => (
    <div className="mx-auto max-w-xl px-4 py-16 text-center">
      <p className="text-sm leading-6 text-[#526073]">{text}</p>
    </div>
  );

  // 1. TAMPILAN ANGKA (mempertahankan tepat satu `text-4xl` per observasi sesuai uji grafik)
  if (type === "number") {
    return (
      <div className="grid gap-4 py-4 sm:grid-cols-2">
        {numeric.map((row, idx) => {
          const aksen = colors[idx % 3];
          return (
            <div
              key={row.id}
              className={`relative overflow-hidden rounded-2xl border border-slate-200/90 bg-[#f8fafc] p-6 text-center ${
                numeric.length === 1 ? "sm:col-span-2 py-9" : ""
              }`}
            >
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-1"
                style={{ backgroundColor: aksen }}
              />
              <p className="pesta-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#526073]">
                {categoricalLabel(row)}
              </p>
              <p className="pesta-mono mt-3 break-words text-4xl font-extrabold tabular-nums text-[#131c29] sm:text-5xl">
                {format(row.nilai)}
              </p>
              <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-white border border-slate-200 px-3 py-1 text-xs font-semibold text-[#0054a6]">
                <span>{row.satuan ?? "Satuan resmi"}</span>
                <span className="text-slate-300">·</span>
                <span className="text-[#526073]">{row.wilayahNama}</span>
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  // 2. TAMPILAN KOMPOSISI & BERTUMPUK (mempertahankan `<circle` & pagar Total)
  if (type === "composition" || type === "stacked") {
    if (
      periods.size !== 1 ||
      areas.size !== 1 ||
      varying.length !== 1 ||
      totalMixed ||
      numeric.some((row) => Number(row.nilai) < 0)
    ) {
      return explanation(
        "Komposisi memerlukan satu periode, satu wilayah, dan satu kategori pembeda. Pilih rinciannya tanpa mencampurkan baris Total, atau gunakan grafik batang untuk membandingkan nilai."
      );
    }
    const total = numeric.reduce((sum, row) => sum + Number(row.nilai), 0);
    if (total <= 0) {
      return explanation("Jumlah nilai harus lebih besar dari nol untuk menampilkan komposisi.");
    }

    let offset = 0;
    const keliling = 565.49;

    return (
      <div className="flex flex-col items-center gap-6 py-6">
        {type === "composition" ? (
          <div className="relative flex items-center justify-center">
            <svg
              viewBox="0 0 240 240"
              className="h-60 w-60"
              role="img"
              aria-label="Komposisi kategori pada periode dan wilayah terpilih"
            >
              <title>{`Komposisi ${numeric[0].periode} · ${numeric[0].wilayahNama}`}</title>
              <circle
                cx="120"
                cy="120"
                r="90"
                fill="none"
                stroke="#eef2f6"
                strokeWidth="30"
              />
              {numeric.map((row, index) => {
                const length = (Number(row.nilai) / total) * keliling;
                const start = offset;
                offset += length;
                return (
                  <circle
                    key={row.id}
                    cx="120"
                    cy="120"
                    r="90"
                    fill="none"
                    stroke={colors[index % colors.length]}
                    strokeWidth="30"
                    strokeDasharray={`${length} ${keliling - length}`}
                    strokeDashoffset={-start}
                    transform="rotate(-90 120 120)"
                  >
                    <title>{`${categoricalLabel(row)}: ${format(row.nilai)} ${row.satuan}`}</title>
                  </circle>
                );
              })}
              <text
                x="120"
                y="112"
                textAnchor="middle"
                fill="#526073"
                fontSize="11"
                fontWeight="600"
              >
                {numeric[0].periode}
              </text>
              <text
                x="120"
                y="134"
                textAnchor="middle"
                fill="#131c29"
                fontSize="18"
                fontWeight="800"
              >
                {numeric.length} kategori
              </text>
            </svg>
          </div>
        ) : (
          <div
            className="flex h-12 w-full overflow-hidden rounded-2xl border border-slate-200/80 shadow-inner"
            role="img"
            aria-label="Komposisi kategori dalam batang bertumpuk"
          >
            {numeric.map((row, index) => (
              <div
                key={row.id}
                title={`${categoricalLabel(row)}: ${format(row.nilai)} ${row.satuan}`}
                className="border-r border-white/40 last:border-r-0"
                style={{
                  width: `${(Number(row.nilai) / total) * 100}%`,
                  backgroundColor: colors[index % colors.length],
                }}
              />
            ))}
          </div>
        )}

        <ul className="grid w-full max-w-2xl gap-2.5 text-xs text-[#334155] sm:grid-cols-2">
          {numeric.map((row, index) => {
            const porsi = ((Number(row.nilai) / total) * 100).toFixed(1).replace(".", ",");
            return (
              <li
                key={row.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-[#f8fafc] px-3.5 py-2.5"
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="h-3 w-3 shrink-0 rounded-full"
                    style={{ backgroundColor: colors[index % colors.length] }}
                  />
                  <span className="truncate font-semibold text-[#131c29]">
                    {categoricalLabel(row)}
                  </span>
                </span>
                <span className="shrink-0 pesta-mono text-right">
                  <strong className="tabular-nums text-[#131c29]">
                    {format(row.nilai)} {row.satuan}
                  </strong>
                  <span className="ml-1.5 text-[11px] text-[#526073]">({porsi}%)</span>
                </span>
              </li>
            );
          })}
        </ul>
        <p className="max-w-lg text-center text-xs leading-5 text-[#64748b]">
          Ukuran bagian dihitung dari jumlah rincian terpilih. Pembulatan pada sumber dapat
          menyebabkan perbedaan terhadap total resmi.
        </p>
      </div>
    );
  }

  // 3. TAMPILAN GARIS TREN (area gradient lembut + simpul tegas)
  if (type === "line") {
    if (periods.size < 2) {
      return explanation(
        "Grafik tren memerlukan lebih dari satu periode. Data ini dapat dilihat sebagai angka atau grafik batang."
      );
    }
    if (periods.size !== numeric.length) {
      return explanation(
        "Pilih satu wilayah dan satu kategori untuk membaca tren antarperiode, atau gunakan grafik batang untuk membandingkan rincian."
      );
    }
    const sorted = [...numeric].sort(
      (a, b) => a.tahun - b.tahun || a.periodeKode.localeCompare(b.periodeKode)
    );
    const min = Math.min(0, ...sorted.map((row) => Number(row.nilai)));
    const max = Math.max(0, ...sorted.map((row) => Number(row.nilai)));
    const span = max - min || 1;
    const baseY = 262;
    const topY = 48;
    const chartH = baseY - topY;
    const point = (row: ObservasiDashboard, index: number) => ({
      x: 102 + (index / (sorted.length - 1)) * 644,
      y: baseY - ((Number(row.nilai) - min) / span) * chartH,
    });
    const pts = sorted.map((row, index) => point(row, index));
    const linePoints = pts.map((p) => `${p.x},${p.y}`).join(" ");
    const areaPath = `M ${pts[0].x},${baseY} ${pts
      .map((p) => `L ${p.x},${p.y}`)
      .join(" ")} L ${pts[pts.length - 1].x},${baseY} Z`;

    return (
      <svg
        viewBox="0 0 800 326"
        className="min-h-64 w-full"
        role="img"
        aria-label="Tren nilai antarperiode; rincian tersedia dalam tabel"
      >
        <title>{`Tren ${sorted[0].wilayahNama}, ${sorted[0].satuan}`}</title>
        <defs>
          <linearGradient id="pesta-line-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0054a6" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#0054a6" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {[0, 1, 2, 3, 4].map((tick) => {
          const y = topY + (tick * chartH) / 4;
          return (
            <g key={tick}>
              <line
                x1="96"
                y1={y}
                x2="754"
                y2={y}
                stroke={tick === 4 ? "#cbd5e1" : "#e2e8f0"}
                strokeDasharray={tick === 4 ? undefined : "4 5"}
              />
              <text x="84" y={y + 4} fill="#64748b" fontSize="11.5" textAnchor="end">
                {format(max - (tick * span) / 4)}
              </text>
            </g>
          );
        })}

        <path d={areaPath} fill="url(#pesta-line-area)" />
        <polyline
          fill="none"
          stroke="#0054a6"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={linePoints}
        />

        {sorted.map((row, index) => {
          const p = pts[index];
          return (
            <g key={row.id}>
              <circle
                cx={p.x}
                cy={p.y}
                r="6"
                fill="#0054a6"
                stroke="#ffffff"
                strokeWidth="2.5"
              >
                <title>{`${label(row)}: ${format(row.nilai)} ${row.satuan}`}</title>
              </circle>
              <text
                x={p.x}
                y={p.y - 14}
                fill="#131c29"
                fontSize="12"
                fontWeight="700"
                textAnchor="middle"
              >
                {format(row.nilai)}
              </text>
              <text x={p.x} y="294" fill="#526073" fontSize="12" fontWeight="600" textAnchor="middle">
                {row.periode}
              </text>
            </g>
          );
        })}
      </svg>
    );
  }

  // 4. TAMPILAN BATANG (harmonis skala Cobalt BPS + sorotan puncak Emerald; tepat 1 <strong> per baris)
  const nilaiAngka = numeric.map((row) => Number(row.nilai));
  const min = Math.min(0, ...nilaiAngka);
  const max = Math.max(0, ...nilaiAngka);
  const maxAbs = Math.max(...nilaiAngka.map((v) => Math.abs(v)), 0);
  const span = max - min || 1;
  const zero = (-min / span) * 100;
  // Pakai palet kategorikal hanya jika baris <= 4 (mis. Laki-laki vs Perempuan);
  // untuk daftar panjang (seperti 16 kelompok umur), pakai skala tunggal Cobalt BPS yang elegan.
  const pakaiPaletKategorikal = numeric.length <= 4;

  return (
    <div
      className="space-y-3 px-1 py-3 sm:px-2"
      role="img"
      aria-label="Perbandingan nilai dalam grafik batang; seluruh rincian tersedia dalam tabel"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 text-xs text-[#526073]">
        <span className="pesta-mono font-semibold uppercase tracking-wider text-[#0054a6]">
          {periods.size === 1 ? `${numeric[0].periode} · ` : ""}
          {numeric[0].satuan ?? "Satuan resmi"}
        </span>
        {!pakaiPaletKategorikal && (
          <span className="inline-flex items-center gap-3 text-[11px]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#0054a6]" /> Nilai kategori
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#16794b]" /> Tertinggi
            </span>
          </span>
        )}
      </div>

      {numeric.map((row, index) => {
        const value = Number(row.nilai);
        const start = Math.min(zero, ((value - min) / span) * 100);
        const widthPct = (Math.abs(value) / span) * 100;
        const puncak = !pakaiPaletKategorikal && Math.abs(value) === maxAbs && maxAbs > 0;
        const fill = pakaiPaletKategorikal
          ? colors[index % colors.length]
          : puncak
          ? "#16794b"
          : "#0054a6";

        return (
          <div
            key={row.id}
            title={`${label(row)}: ${format(row.nilai)} ${row.satuan}`}
            className="group rounded-xl px-2 py-1 transition-colors hover:bg-[#f6f6f2]"
          >
            <div className="mb-1.5 flex items-baseline justify-between gap-3 text-xs">
              <span className="font-medium text-[#334155] group-hover:text-[#131c29]">
                {categoricalLabel(row)}
              </span>
              <strong
                className={`shrink-0 pesta-mono tabular-nums font-bold ${
                  puncak ? "text-[#16794b]" : "text-[#0054a6]"
                }`}
              >
                {format(row.nilai)}
              </strong>
            </div>
            <div className="relative h-3 w-full overflow-hidden rounded-full bg-[#edf1f5]">
              {/* Garis bantu skala halus 25%, 50%, 75% */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-1/4 w-px bg-white/70"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-1/2 w-px bg-white/70"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-3/4 w-px bg-white/70"
              />
              <div
                className="absolute h-full rounded-full transition-opacity group-hover:opacity-90"
                style={{
                  left: `${start}%`,
                  width: `${Math.max(widthPct, 0.8)}%`,
                  backgroundColor: fill,
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export { DataChart };
