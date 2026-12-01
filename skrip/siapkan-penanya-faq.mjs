/**
 * Pipeline pra-pemrosesan 4 karakter penanya 3D FAQ PeSTa (BPS Kabupaten Musi Rawas).
 *
 * Fitur:
 * 1. Pemisahan latar putih murni via exterior BFS dari tepi atas, kiri, dan kanan
 *    (tidak pernah menyentuh baju putih, mata, gigi, atau hijab krem di dalam siluet).
 * 2. Dekontaminasi warna tepi (anti-halo) agar pinggiran rambut/batik/hijab menyatu
 *    mulus di atas latar studio panggung FAQ.
 * 3. Penyelarasan arah hadap (semua menghadap ke kanan menuju Sinta) & skala kanvas
 *    seragam 560x640px dengan pemudaran halus di tepi bawah.
 *
 * Jalankan: node skrip/siapkan-penanya-faq.mjs
 */

import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const DIR_SUMBER =
  process.env.FAQ_PENANYA_SRC_DIR ||
  "C:/Users/User/.gemini/antigravity/brain/26ca3b27-9360-4937-813a-c5f60b8e0a35";
const DIR_OUT = path.resolve("public/images/faq-penanya");
const DIR_PREVIEW =
  "C:/Users/User/.gemini/antigravity/brain/26ca3b27-9360-4937-813a-c5f60b8e0a35/scratch";

const OUT_W = 560;
const OUT_H = 640;

const DAFTAR_PENANYA = [
  {
    id: "warga",
    file: "mascot_citizen_question_v2_1795878562663.jpg",
    flop: false,
    batasPutihLonggar: 230,
    topPadding: 26,
  },
  {
    id: "mahasiswa",
    file: "indonesian_student_mascot_question_v3_1795878603488.jpg",
    // Balik horizontal agar menghadap ke kanan (ke arah Sinta)
    flop: true,
    batasPutihLonggar: 236,
    topPadding: 24,
  },
  {
    id: "opd",
    file: "indonesian_civil_servant_batik_3d_v3_1795878599921.jpg",
    flop: false,
    batasPutihLonggar: 230,
    topPadding: 22,
  },
  {
    id: "umum",
    file: "indonesian_female_entrepreneur_asking_1795878551814.jpg",
    flop: false,
    batasPutihLonggar: 230,
    topPadding: 26,
  },
];

function apakahPutihLatar(r, g, b, batasMin, ketat = false) {
  const minC = Math.min(r, g, b);
  const maxC = Math.max(r, g, b);
  const chroma = maxC - minC;
  if (ketat) {
    return minC >= 244 && chroma <= 10;
  }
  return minC >= batasMin && chroma <= 18;
}

/**
 * Exterior BFS dari tepi atas, kiri, dan kanan saja (melewati tepi bawah
 * agar kemeja putih yang terpotong di dasar portrait tetap utuh 100%).
 */
function potongLatarBersih(rgba, w, h, batasPutihLonggar) {
  const n = w * h;
  const bg = new Uint8Array(n);
  const queue = new Int32Array(n);
  let head = 0;
  let tail = 0;

  const cobaSeed = (x, y) => {
    const idx = y * w + x;
    if (bg[idx]) return;
    const o = idx * 4;
    if (
      rgba[o + 3] === 0 ||
      apakahPutihLatar(rgba[o], rgba[o + 1], rgba[o + 2], batasPutihLonggar, true)
    ) {
      bg[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < w; x++) {
    cobaSeed(x, 0);
  }
  for (let y = 0; y < h; y++) {
    cobaSeed(0, y);
    cobaSeed(w - 1, y);
  }
  // Hanya sudut kiri & kanan sangat luar di tepi bawah (jauh dari badan)
  for (let x = 0; x < Math.floor(w * 0.14); x++) {
    cobaSeed(x, h - 1);
  }
  for (let x = Math.ceil(w * 0.86); x < w; x++) {
    cobaSeed(x, h - 1);
  }

  while (head < tail) {
    const idx = queue[head++];
    const x = idx % w;
    const y = (idx - x) / w;
    const tetangga = [
      x > 0 ? idx - 1 : -1,
      x + 1 < w ? idx + 1 : -1,
      y > 0 ? idx - w : -1,
      y + 1 < h ? idx + w : -1,
    ];
    for (const nIdx of tetangga) {
      if (nIdx < 0 || bg[nIdx]) continue;
      const o = nIdx * 4;
      if (
        rgba[o + 3] === 0 ||
        apakahPutihLatar(rgba[o], rgba[o + 1], rgba[o + 2], batasPutihLonggar, false)
      ) {
        bg[nIdx] = 1;
        queue[tail++] = nIdx;
      }
    }
  }

  const jarakFg = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    jarakFg[i] = bg[i] ? 0 : 3;
  }

  // Ring-1 (tepi persis bersebelahan latar)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      if (bg[idx]) continue;
      let dekatBg = false;
      for (let dy = -1; dy <= 1 && !dekatBg; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx >= 0 && nx < w && ny >= 0 && ny < h && bg[ny * w + nx]) {
            dekatBg = true;
            break;
          }
        }
      }
      if (dekatBg) jarakFg[idx] = 1;
    }
  }

  // Ring-2 (transisi halus anti-halo)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      if (jarakFg[idx] !== 3) continue;
      let dekatRing1 = false;
      for (let dy = -1; dy <= 1 && !dekatRing1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx >= 0 && nx < w && ny >= 0 && ny < h && jarakFg[ny * w + nx] === 1) {
            dekatRing1 = true;
            break;
          }
        }
      }
      if (dekatRing1) jarakFg[idx] = 2;
    }
  }

  const out = Buffer.from(rgba);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      const o = idx * 4;
      if (jarakFg[idx] === 0) {
        out[o] = 0;
        out[o + 1] = 0;
        out[o + 2] = 0;
        out[o + 3] = 0;
        continue;
      }

      if (jarakFg[idx] === 1 || jarakFg[idx] === 2) {
        let sr = 0;
        let sg = 0;
        let sb = 0;
        let cnt = 0;
        for (let dy = -3; dy <= 3; dy++) {
          for (let dx = -3; dx <= 3; dx++) {
            const nx = x + dx;
            const ny = y + dy;
            if (nx < 0 || nx >= w || ny < 0 || ny >= h) continue;
            const nIdx = ny * w + nx;
            if (jarakFg[nIdx] === 3) {
              const no = nIdx * 4;
              sr += rgba[no];
              sg += rgba[no + 1];
              sb += rgba[no + 2];
              cnt++;
            }
          }
        }

        const r = rgba[o];
        const g = rgba[o + 1];
        const b = rgba[o + 2];

        if (cnt > 0) {
          const fr = sr / cnt;
          const fg = sg / cnt;
          const fb = sb / cnt;

          const dr = 255 - fr;
          const dg = 255 - fg;
          const db = 255 - fb;
          const denom = dr * dr + dg * dg + db * db;
          let estA = 1;
          if (denom > 400) {
            const num = (255 - r) * dr + (255 - g) * dg + (255 - b) * db;
            estA = Math.max(0, Math.min(1, num / denom));
          }

          if (jarakFg[idx] === 1) {
            const aHalus = Math.min(0.88, estA * 0.92);
            out[o] = Math.round(fr);
            out[o + 1] = Math.round(fg);
            out[o + 2] = Math.round(fb);
            out[o + 3] = Math.round(aHalus * 255);
          } else {
            const aHalus = estA < 0.85 ? Math.max(0.58, estA) : 1;
            if (estA < 0.92) {
              const mix = 0.65;
              out[o] = Math.round(r * (1 - mix) + fr * mix);
              out[o + 1] = Math.round(g * (1 - mix) + fg * mix);
              out[o + 2] = Math.round(b * (1 - mix) + fb * mix);
            }
            out[o + 3] = Math.round(aHalus * 255);
          }
        }
      } else {
        out[o + 3] = 255;
      }
    }
  }

  return out;
}

function cariBoundingBox(rgba, w, h) {
  let minX = w;
  let minY = h;
  let maxX = 0;
  let maxY = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const a = rgba[(y * w + x) * 4 + 3];
      if (a > 24) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }
  return { minX, minY, maxX, maxY, bw: maxX - minX + 1, bh: maxY - minY + 1 };
}

function terapkanFadeBawah(rgba, w, h, fadeHeight = 46) {
  for (let y = h - fadeHeight; y < h; y++) {
    const t = (h - 1 - y) / fadeHeight;
    const smooth = t * t * (3 - 2 * t);
    for (let x = 0; x < w; x++) {
      const o = (y * w + x) * 4;
      rgba[o + 3] = Math.round(rgba[o + 3] * smooth);
    }
  }
}

async function prosesSatu(cfg) {
  const srcPath = path.join(DIR_SUMBER, cfg.file);
  if (!fs.existsSync(srcPath)) {
    throw new Error(`File sumber tidak ditemukan: ${srcPath}`);
  }

  let pipe = sharp(srcPath).ensureAlpha();
  if (cfg.flop) {
    pipe = pipe.flop();
  }

  const { data: raw, info } = await pipe.raw().toBuffer({ resolveWithObject: true });
  const bersih = potongLatarBersih(raw, info.width, info.height, cfg.batasPutihLonggar);
  const box = cariBoundingBox(bersih, info.width, info.height);

  // Potong ketat ke siluet karakter lalu tempatkan proporsional di kanvas seragam 560x640
  const croppedPng = await sharp(bersih, {
    raw: { width: info.width, height: info.height, channels: 4 },
  })
    .extract({
      left: box.minX,
      top: box.minY,
      width: box.bw,
      height: box.bh,
    })
    .png()
    .toBuffer();

  const targetH = OUT_H - cfg.topPadding;
  const maxW = OUT_W - 24;
  const scale = Math.min(maxW / box.bw, targetH / box.bh);
  const newW = Math.max(1, Math.round(box.bw * scale));
  const newH = Math.max(1, Math.round(box.bh * scale));

  const resized = await sharp(croppedPng)
    .resize(newW, newH, { kernel: "lanczos3" })
    .png()
    .toBuffer();

  const left = Math.round((OUT_W - newW) / 2);
  const top = OUT_H - newH;

  const { data: composed } = await sharp({
    create: {
      width: OUT_W,
      height: OUT_H,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite([{ input: resized, left, top }])
    .raw()
    .toBuffer({ resolveWithObject: true });

  terapkanFadeBawah(composed, OUT_W, OUT_H, 44);

  const outPath = path.join(DIR_OUT, `penanya-${cfg.id}.webp`);
  await sharp(composed, {
    raw: { width: OUT_W, height: OUT_H, channels: 4 },
  })
    .webp({ quality: 88, alphaQuality: 95, effort: 5 })
    .toFile(outPath);

  const stat = fs.statSync(outPath);
  console.log(
    `[OK] penanya-${cfg.id}.webp (${Math.round(stat.size / 1024)} KB, ${newW}x${newH} @ ${left},${top})`
  );
  return outPath;
}

async function main() {
  fs.mkdirSync(DIR_OUT, { recursive: true });
  fs.mkdirSync(DIR_PREVIEW, { recursive: true });

  const hasil = [];
  for (const cfg of DAFTAR_PENANYA) {
    hasil.push(await prosesSatu(cfg));
  }

  // Buat lembar pratinjau 4 karakter di atas latar biru-abu lembut untuk verifikasi anti-halo
  const tileW = 280;
  const tileH = 320;
  const composites = await Promise.all(
    hasil.map(async (p, idx) => ({
      input: await sharp(p).resize(tileW, tileH).png().toBuffer(),
      left: idx * tileW,
      top: 0,
    }))
  );

  const previewPath = path.join(DIR_PREVIEW, "preview-penanya-faq.png");
  await sharp({
    create: {
      width: tileW * hasil.length,
      height: tileH,
      channels: 4,
      background: { r: 226, g: 236, b: 247, alpha: 1 },
    },
  })
    .composite(composites)
    .png()
    .toFile(previewPath);

  console.log(`[PREVIEW] ${previewPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
