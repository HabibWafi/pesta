import Link from "next/link";
import {
  ArrowDown,
  ArrowUpRight,
  Bot,
  ChartNoAxesCombined,
  Download,
  ExternalLink,
  Info,
  Users,
} from "lucide-react";
import type { DatasetDetail } from "@/lib/schemas/dashboard-data";

const formatAngka = (value: string | number) =>
  new Intl.NumberFormat("id-ID", { maximumFractionDigits: 4 }).format(Number(value));

/**
 * Seksi Demografi Kontras Gelap (Midnight Obsidian #141f2e) — Piramida Penduduk
 * dan Komposisi Jenis Kelamin sejajar penuh tanpa duplikasi catatan metodologi.
 * Seluruh nilai berasal langsung dari versi terpublikasi di `beregam_indikator`.
 */
export default function DashboardOverview({
  age,
  sex,
  tampilSinta = false,
}: {
  age: DatasetDetail | null;
  sex: DatasetDetail | null;
  tampilSinta?: boolean;
}) {
  if (!age && !sex) return null;

  const agePeriod = age?.periods.at(-1)?.kode;
  const ageRows = age?.observations.filter((row) => row.periodeKode === agePeriod) ?? [];
  const ages = [
    ...new Set(ageRows.map((row) => row.dimensi["Kelompok umur"]).filter(Boolean)),
  ].sort((a, b) => Number.parseInt(b) - Number.parseInt(a));

  const maxAgeVal = Math.max(
    ...ageRows
      .filter((row) => row.dimensi["Jenis kelamin"] !== "Total")
      .map((row) => Number(row.nilai)),
    1
  );

  // Kelompok umur dengan jumlah penduduk terbesar (dihitung langsung dari baris terverifikasi)
  let kelompokTerbesar: { label: string; total: number } | null = null;
  for (const labelUmur of ages) {
    const barisTotal = ageRows.find(
      (row) =>
        row.dimensi["Kelompok umur"] === labelUmur && row.dimensi["Jenis kelamin"] === "Total"
    );
    const male = ageRows.find(
      (row) =>
        row.dimensi["Kelompok umur"] === labelUmur &&
        row.dimensi["Jenis kelamin"] === "Laki-laki"
    );
    const female = ageRows.find(
      (row) =>
        row.dimensi["Kelompok umur"] === labelUmur &&
        row.dimensi["Jenis kelamin"] === "Perempuan"
    );
    const val = barisTotal
      ? Number(barisTotal.nilai)
      : (male ? Number(male.nilai) : 0) + (female ? Number(female.nilai) : 0);
    if (Number.isFinite(val) && (!kelompokTerbesar || val > kelompokTerbesar.total)) {
      kelompokTerbesar = { label: labelUmur, total: val };
    }
  }

  const sexPeriod = sex?.periods.at(-1)?.kode;
  const sexRows = sex?.observations.filter((row) => row.periodeKode === sexPeriod) ?? [];
  const sexTotal = sexRows.reduce((sum, row) => sum + Number(row.nilai), 0);
  const barisLaki = sexRows.find((r) => r.dimensi["Jenis kelamin"] === "Laki-laki") ?? sexRows[0];
  const barisPerempuan =
    sexRows.find((r) => r.dimensi["Jenis kelamin"] === "Perempuan") ?? sexRows[1];
  const nilaiLaki = barisLaki ? Number(barisLaki.nilai) : 0;
  const nilaiPerempuan = barisPerempuan ? Number(barisPerempuan.nilai) : 0;
  const persenLaki = sexTotal > 0 ? (nilaiLaki / sexTotal) * 100 : 0;
  const persenPerempuan = sexTotal > 0 ? (nilaiPerempuan / sexTotal) * 100 : 0;
  const rasioKelamin = nilaiPerempuan > 0 ? (nilaiLaki / nilaiPerempuan) * 100 : null;

  // Geometri Donut Ring untuk komposisi jenis kelamin
  const keliling = 2 * Math.PI * 52;
  const panjangLaki = (persenLaki / 100) * keliling;
  const panjangPerempuan = Math.max(0, keliling - panjangLaki);

  // Deduplikasi catatan metodologi bersama
  const catatanUtama = age?.observations[0]?.catatan ?? sex?.observations[0]?.catatan ?? null;
  const tautanSumberAge = age?.dataset.sourceUrl;
  const tautanSumberSex = sex?.dataset.sourceUrl;

  return (
    <section
      id="demografi"
      aria-labelledby="population-overview"
      className="relative overflow-hidden bg-[#141f2e] text-white py-16 sm:py-20"
    >
      {/* Kontur topografi halus latar gelap */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 720"
        fill="none"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.07]"
      >
        <path
          d="M-60 120 C 280 20, 560 220, 920 110 C 1180 30, 1340 160, 1500 90"
          stroke="#38bdf8"
          strokeWidth="1.5"
        />
        <path
          d="M-60 360 C 260 260, 620 460, 980 340 C 1220 260, 1380 390, 1500 320"
          stroke="#34d399"
          strokeWidth="1.5"
        />
        <path
          d="M-60 610 C 310 510, 660 680, 1020 580 C 1260 510, 1380 620, 1500 560"
          stroke="#f59e0b"
          strokeWidth="1.2"
        />
      </svg>

      <div className="relative z-10 mx-auto max-w-[85rem] px-5 sm:px-8">
        {/* Tajuk Seksi */}
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="pesta-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-sky-300">
              Kenali Kabupaten Musi Rawas · Demografi
            </p>
            <h2
              id="population-overview"
              className="pesta-display mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-white"
            >
              Penduduk dalam{" "}
              <span className="pesta-serif italic font-medium text-sky-300">
                Satu Pandangan.
              </span>
            </h2>
          </div>
          <a
            href="#jelajah-data"
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/15 bg-white/6 px-5 text-xs font-bold text-white hover:bg-white/12 transition-colors"
          >
            <span>Jelajahi tabel lengkap</span>
            <ArrowDown className="h-3.5 w-3.5 text-sky-300" />
          </a>
        </div>

        {/* Grid 12 Kolom Seimbang Penuh (Kiri = Piramida, Kanan = Donut + Panduan) */}
        <div className="grid gap-6 lg:grid-cols-12 items-stretch">
          {/* KOLOM KIRI: Piramida Penduduk Interaktif */}
          {age && (
            <article className="lg:col-span-7 min-w-0 flex flex-col justify-between rounded-3xl border border-white/12 bg-white/[0.04] p-6 sm:p-7">
              <div>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#0054a6]/30 border border-sky-400/30 text-sky-300">
                        <ChartNoAxesCombined className="h-4.5 w-4.5" />
                      </span>
                      <div>
                        <h3 className="pesta-display text-lg font-extrabold text-white">
                          Piramida Penduduk
                        </h3>
                        <p className="pesta-mono text-[11px] text-slate-400">
                          {agePeriod} · {age.dataset.satuan} · Kabupaten Musi Rawas
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {kelompokTerbesar && (
                      <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-400/12 px-3 py-1.5 text-[11px] font-semibold text-amber-200">
                        <span>Terbesar: Usia {kelompokTerbesar.label}</span>
                      </span>
                    )}
                    <a
                      href={`/api/data/datasets/${age.dataset.slug}/csv?period=${agePeriod}`}
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-white/15 bg-white/8 px-3.5 text-xs font-bold text-white hover:bg-white/15 transition-colors"
                    >
                      <Download className="h-3.5 w-3.5 text-sky-300" />
                      <span>CSV</span>
                    </a>
                  </div>
                </div>

                {/* Legenda Piramida */}
                <div className="mb-4 mt-6 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-300">
                  <span className="inline-flex items-center gap-2 font-medium">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#38bdf8]" />
                    Laki-laki (kiri)
                  </span>
                  <span className="inline-flex items-center gap-2 font-medium">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#fb923c]" />
                    Perempuan (kanan)
                  </span>
                </div>

                {/* Bar Piramida Bercermin */}
                <div
                  role="img"
                  aria-label={`Piramida penduduk Musi Rawas ${agePeriod}. Nilai setiap kelompok tersedia di tabel rincian di bawah.`}
                  className="space-y-1"
                >
                  {ages.map((labelUmur) => {
                    const male = ageRows.find(
                      (row) =>
                        row.dimensi["Kelompok umur"] === labelUmur &&
                        row.dimensi["Jenis kelamin"] === "Laki-laki"
                    );
                    const female = ageRows.find(
                      (row) =>
                        row.dimensi["Kelompok umur"] === labelUmur &&
                        row.dimensi["Jenis kelamin"] === "Perempuan"
                    );
                    const adalahPuncak = kelompokTerbesar?.label === labelUmur;

                    return (
                      <div
                        key={labelUmur}
                        className={`grid grid-cols-[minmax(0,1fr)_52px_minmax(0,1fr)] items-center gap-2 rounded-lg px-2 py-0.5 text-[11px] transition-colors hover:bg-white/[0.06] sm:grid-cols-[minmax(0,1fr)_62px_minmax(0,1fr)] ${
                          adalahPuncak ? "bg-white/[0.05] ring-1 ring-amber-400/25" : ""
                        }`}
                      >
                        <div className="flex h-5 items-center justify-end gap-2">
                          <span className="pesta-mono shrink-0 tabular-nums text-sky-200 font-medium">
                            {male ? formatAngka(male.nilai) : "—"}
                          </span>
                          <div
                            className="h-3.5 rounded-l-full bg-gradient-to-l from-[#0284c7] to-[#38bdf8]"
                            style={{
                              width: `${male ? (Number(male.nilai) / maxAgeVal) * 76 : 0}%`,
                            }}
                          />
                        </div>
                        <span
                          className={`pesta-mono text-center tabular-nums font-semibold ${
                            adalahPuncak ? "text-amber-300" : "text-slate-400"
                          }`}
                        >
                          {labelUmur}
                        </span>
                        <div className="flex h-5 items-center gap-2">
                          <div
                            className="h-3.5 rounded-r-full bg-gradient-to-r from-[#e07a16] to-[#fb923c]"
                            style={{
                              width: `${female ? (Number(female.nilai) / maxAgeVal) * 76 : 0}%`,
                            }}
                          />
                          <span className="pesta-mono shrink-0 tabular-nums text-amber-200 font-medium">
                            {female ? formatAngka(female.nilai) : "—"}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Tabel Lipat Rincian Piramida */}
              <details className="mt-6 rounded-2xl border border-white/12 bg-white/[0.03] text-xs text-slate-300">
                <summary className="min-h-11 cursor-pointer select-none px-4 py-3 font-semibold text-white hover:text-sky-300 transition-colors">
                  Lihat tabel rincian piramida penduduk ({ages.length} kelompok umur)
                </summary>
                <div className="overflow-x-auto border-t border-white/10 px-4 pb-4 pt-2">
                  <table className="w-full text-left">
                    <caption className="sr-only">
                      Penduduk menurut umur dan jenis kelamin, {agePeriod}, {age.dataset.satuan}
                    </caption>
                    <thead className="text-[11px] uppercase tracking-wider text-slate-400">
                      <tr>
                        <th className="py-2">Kelompok Umur</th>
                        <th className="text-right">Laki-laki</th>
                        <th className="text-right">Perempuan</th>
                      </tr>
                    </thead>
                    <tbody>
                      {ages.map((labelUmur) => (
                        <tr key={labelUmur} className="border-t border-white/10">
                          <th className="pesta-mono py-2 font-medium text-slate-200">
                            {labelUmur}
                          </th>
                          {["Laki-laki", "Perempuan"].map((gender) => {
                            const row = ageRows.find(
                              (item) =>
                                item.dimensi["Kelompok umur"] === labelUmur &&
                                item.dimensi["Jenis kelamin"] === gender
                            );
                            return (
                              <td
                                key={gender}
                                className="pesta-mono text-right tabular-nums text-slate-300"
                              >
                                {row ? formatAngka(row.nilai) : "—"}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </details>
            </article>
          )}

          {/* KOLOM KANAN: Donut Jenis Kelamin + Kartu Panduan Membaca (Tinggi Seimbang Penuh) */}
          <div className={`${age ? "lg:col-span-5" : "lg:col-span-12"} flex flex-col gap-6`}>
            {sex && (
              <article className="rounded-3xl border border-white/12 bg-white/[0.04] p-6 sm:p-7">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400/15 border border-amber-400/30 text-amber-300">
                      <Users className="h-4.5 w-4.5" />
                    </span>
                    <div>
                      <h3 className="pesta-display text-lg font-extrabold text-white">
                        Komposisi Jenis Kelamin
                      </h3>
                      <p className="pesta-mono text-[11px] text-slate-400">
                        {sexPeriod} · {sex.dataset.satuan}
                      </p>
                    </div>
                  </div>
                  <a
                    href={`/api/data/datasets/${sex.dataset.slug}/csv?period=${sexPeriod}`}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-white/15 bg-white/8 px-3 text-[11px] font-bold text-white hover:bg-white/15 transition-colors"
                  >
                    <Download className="h-3.5 w-3.5 text-amber-300" />
                    <span>CSV</span>
                  </a>
                </div>

                {/* Donut Ring Proporsional + Rincian Terverifikasi */}
                <div className="mt-6 flex flex-col items-center gap-5 sm:flex-row">
                  <div className="relative shrink-0">
                    <svg
                      viewBox="0 0 140 140"
                      className="h-36 w-36"
                      role="img"
                      aria-label={`Proporsi Laki-laki ${persenLaki.toFixed(1)}% dan Perempuan ${persenPerempuan.toFixed(1)}%`}
                    >
                      <circle
                        cx="70"
                        cy="70"
                        r="52"
                        fill="none"
                        stroke="rgba(255,255,255,0.08)"
                        strokeWidth="16"
                      />
                      <circle
                        cx="70"
                        cy="70"
                        r="52"
                        fill="none"
                        stroke="#38bdf8"
                        strokeWidth="16"
                        strokeDasharray={`${panjangLaki} ${keliling}`}
                        transform="rotate(-90 70 70)"
                      />
                      <circle
                        cx="70"
                        cy="70"
                        r="52"
                        fill="none"
                        stroke="#fb923c"
                        strokeWidth="16"
                        strokeDasharray={`${panjangPerempuan} ${keliling}`}
                        strokeDashoffset={-panjangLaki}
                        transform="rotate(-90 70 70)"
                      />
                      <text
                        x="70"
                        y="64"
                        textAnchor="middle"
                        fill="#94a3b8"
                        fontSize="10"
                        fontWeight="600"
                      >
                        PERIODE
                      </text>
                      <text
                        x="70"
                        y="84"
                        textAnchor="middle"
                        fill="#ffffff"
                        fontSize="18"
                        fontWeight="800"
                      >
                        {sexPeriod}
                      </text>
                    </svg>
                  </div>

                  <dl className="grid w-full grid-cols-2 gap-3 sm:grid-cols-1">
                    {barisLaki && (
                      <div className="rounded-2xl border border-sky-400/20 bg-sky-400/[0.07] p-3.5">
                        <dt className="flex items-center justify-between text-xs text-sky-200">
                          <span>Laki-laki</span>
                          <span className="pesta-mono font-bold">
                            {persenLaki.toFixed(1).replace(".", ",")}%
                          </span>
                        </dt>
                        <dd className="pesta-mono mt-1 text-2xl font-extrabold tabular-nums text-white">
                          {formatAngka(barisLaki.nilai)}
                          <span className="ml-1.5 text-xs font-normal text-slate-400">
                            {sex.dataset.satuan}
                          </span>
                        </dd>
                      </div>
                    )}
                    {barisPerempuan && (
                      <div className="rounded-2xl border border-amber-400/20 bg-amber-400/[0.07] p-3.5">
                        <dt className="flex items-center justify-between text-xs text-amber-200">
                          <span>Perempuan</span>
                          <span className="pesta-mono font-bold">
                            {persenPerempuan.toFixed(1).replace(".", ",")}%
                          </span>
                        </dt>
                        <dd className="pesta-mono mt-1 text-2xl font-extrabold tabular-nums text-white">
                          {formatAngka(barisPerempuan.nilai)}
                          <span className="ml-1.5 text-xs font-normal text-slate-400">
                            {sex.dataset.satuan}
                          </span>
                        </dd>
                      </div>
                    )}
                  </dl>
                </div>

                {rasioKelamin !== null && (
                  <div className="mt-5 flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-xs">
                    <span className="text-slate-300">Rasio Jenis Kelamin (hitung rincian)</span>
                    <span className="pesta-mono font-bold text-emerald-300">
                      {rasioKelamin.toFixed(1).replace(".", ",")} L / 100 P
                    </span>
                  </div>
                )}
              </article>
            )}

            {/* Kartu Panduan Membaca + Pintasan (flex-1 agar bagian bawah sejajar persis dengan Piramida) */}
            <article className="flex flex-1 flex-col justify-between rounded-3xl border border-emerald-400/20 bg-gradient-to-br from-[#16794b]/22 via-white/[0.04] to-transparent p-6 sm:p-7">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/12 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                  <Info className="h-3.5 w-3.5" />
                  <span>Panduan Membaca Data</span>
                </div>
                <h3 className="pesta-display mt-4 text-xl font-extrabold text-white">
                  Perhatikan tahun, definisi, &amp; satuannya.
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">
                  Setiap indikator memiliki periode rilis dan metode penghitungan masing-masing.
                  Gunakan Penjelajah Data di bawah untuk menyaring dimensi, membandingkan grafik,
                  atau mengunduh berkas CSV siap olah beserta catatan sumber resminya.
                </p>
              </div>

              <div className="mt-6 flex flex-wrap gap-2.5">
                <a
                  href="#jelajah-data"
                  className="inline-flex min-h-11 items-center gap-2 rounded-2xl bg-white px-4 text-xs font-bold text-[#141f2e] hover:bg-sky-50 transition-colors"
                >
                  <span>Buka Penjelajah Data</span>
                  <ArrowDown className="h-3.5 w-3.5" />
                </a>
                {tampilSinta && (
                  <Link
                    href="/sinta"
                    className="inline-flex min-h-11 items-center gap-2 rounded-2xl border border-white/20 bg-white/8 px-4 text-xs font-bold text-white hover:bg-white/15 transition-colors"
                  >
                    <Bot className="h-3.5 w-3.5 text-sky-300" />
                    <span>Tanya Sinta AI</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>
            </article>
          </div>
        </div>

        {/* Catatan Metodologi & Sumber Tunggal (tanpa pengulangan antar kartu) */}
        {(catatanUtama || tautanSumberAge || tautanSumberSex) && (
          <div className="mt-7 flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-4 text-xs text-slate-300 sm:flex-row sm:items-center sm:justify-between">
            <p className="leading-relaxed text-slate-300 max-w-4xl">
              <span className="font-bold text-white">Catatan metodologi: </span>
              {catatanUtama ??
                "Seluruh angka berasal dari versi publikasi terverifikasi BPS Kabupaten Musi Rawas."}
            </p>
            <div className="flex shrink-0 flex-wrap gap-3">
              {tautanSumberAge && (
                <a
                  href={tautanSumberAge}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-sky-300 hover:text-white underline underline-offset-4 transition-colors"
                >
                  <span>Sumber Piramida BPS</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
              {tautanSumberSex && tautanSumberSex !== tautanSumberAge && (
                <a
                  href={tautanSumberSex}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-amber-300 hover:text-white underline underline-offset-4 transition-colors"
                >
                  <span>Sumber Gender BPS</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
