/**
 * Pipeline pra-pemrosesan 7 pose Karakter 3D Sinta (BPS Kabupaten Musi Rawas).
 *
 * Fitur:
 * 1. Pemisahan latar putih murni via BFS exterior flood-fill + deteksi celah
 *    antar-lengan (melindungi 100% sclera mata & gigi di zona wajah).
 * 2. Dekontaminasi warna tepi (anti-halo) & penghalusan alpha 1.5px agar siluet
 *    hijab marun & blazer biru menyatu mulus di atas latar Ruang PST Digital.
 * 3. Penyelarasan skala kepala, garis mata, pusat bahu, & garis sabuk emas di
 *    seluruh 7 pose pada kanvas transparan seragam 760x850px agar pergantian
 *    pose terasa seperti animasi karakter 3D yang ajeg tanpa melonjak ukuran.
 * 4. Pembangkitan peta kedalaman 2.5D/3D (distance-transform + lift wajah)
 *    untuk shader depth-parallax Three.js.
 *
 * Jalankan: node skrip/siapkan-sinta-3d.mjs
 */

import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const DIR_SUMBER =
  process.env.SINTA_SRC_DIR ||
  "C:/Users/User/.gemini/antigravity/brain/26ca3b27-9360-4937-813a-c5f60b8e0a35/.user_uploaded";
const DIR_OUT = path.resolve("public/images/sinta-3d");
const DIR_PREVIEW =
  "C:/Users/User/.gemini/antigravity/brain/26ca3b27-9360-4937-813a-c5f60b8e0a35/scratch";

// Kanvas transparan seragam (cukup lebar untuk tangan terentang sambil mengunci
// skala kepala & sabuk emas seluruh 7 pose pada posisi identik)
const OUT_W = 760;
const OUT_H = 850;
const DEPTH_W = 256;
const DEPTH_H = 286;

/**
 * Konfigurasi skala & anchor (xCenter, yTop dalam koordinat gambar sumber setelah
 * diskala) agar seluruh 7 pose memiliki:
 * - Puncak hijab di ~y = 22px
 * - Pusat mata/wajah di ~x = 380px, y = 165px
 * - Sabuk emas pinggang di ~y = 588px
 * - Pemudaran halus menyatu cincin 3D di y = 800..850px
 */
const DAFTAR_POSE = [
  {
    id: "01",
    nama: "sapa",
    file: "media_1795828531797_45f164e0.jpg",
    scale: 0.96,
    dx: 14,
    dy: -8,
    faceBox: { x0: 0.36, x1: 0.64, y0: 0.08, y1: 0.30 },
  },
  {
    id: "02",
    nama: "terbuka",
    file: "media_1795828531843_75e3b9f5.jpg",
    scale: 1.36,
    dx: 8,
    dy: -24,
    faceBox: { x0: 0.37, x1: 0.63, y0: 0.08, y1: 0.30 },
  },
  {
    id: "03",
    nama: "tablet",
    file: "media_1795828531849_d3df1cfd.jpg",
    scale: 1.34,
    dx: 18,
    dy: -14,
    faceBox: { x0: 0.40, x1: 0.68, y0: 0.08, y1: 0.30 },
  },
  {
    id: "04",
    nama: "tunjuk",
    file: "media_1795828531867_b07f4f0d.jpg",
    scale: 0.84,
    dx: -20,
    dy: 0,
    faceBox: { x0: 0.37, x1: 0.65, y0: 0.08, y1: 0.30 },
  },
  {
    id: "05",
    nama: "papar",
    file: "media_1795828531896_5203b15f.jpg",
    scale: 0.99,
    dx: -8,
    dy: -20,
    faceBox: { x0: 0.37, x1: 0.64, y0: 0.08, y1: 0.30 },
  },
  {
    id: "06",
    nama: "tanya",
    file: "media_1795828531899_c2688f57.jpg",
    scale: 0.95,
    dx: 16,
    dy: -24,
    faceBox: { x0: 0.36, x1: 0.64, y0: 0.08, y1: 0.31 },
  },
  {
    id: "07",
    nama: "headset",
    file: "media_1795828531902_6283466b.jpg",
    scale: 0.84,
    dx: 28,
    dy: 2,
    faceBox: { x0: 0.34, x1: 0.63, y0: 0.08, y1: 0.31 },
  },
];

function apakahPutihLatar(r, g, b, ketat = false) {
  const minC = Math.min(r, g, b);
  const maxC = Math.max(r, g, b);
  const chroma = maxC - minC;
  if (ketat) {
    return minC >= 242 && chroma <= 12;
  }
  return minC >= 228 && chroma <= 20;
}

/**
 * Pisahkan latar putih murni dengan BFS dari tepi kanvas + pulau putih tertutup
 * di celah antar-lengan (kecuali zona wajah agar putih mata & gigi utuh 100%).
 */
function potongLatarAntiHalo(rgba, w, h, faceBox) {
  const n = w * h;
  const bg = new Uint8Array(n);
  const queue = new Int32Array(n);
  let head = 0;
  let tail = 0;

  const cobaSeed = (x, y) => {
    const idx = y * w + x;
    if (bg[idx]) return;
    const o = idx * 4;
    if (rgba[o + 3] === 0 || apakahPutihLatar(rgba[o], rgba[o + 1], rgba[o + 2], true)) {
      bg[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < w; x++) {
    cobaSeed(x, 0);
    cobaSeed(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    cobaSeed(0, y);
    cobaSeed(w - 1, y);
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
      if (rgba[o + 3] === 0 || apakahPutihLatar(rgba[o], rgba[o + 1], rgba[o + 2], false)) {
        bg[nIdx] = 1;
        queue[tail++] = nIdx;
      }
    }
  }

  // Deteksi celah latar putih tertutup di antara lengan & pinggang/dada
  const fx0 = Math.floor(faceBox.x0 * w);
  const fx1 = Math.ceil(faceBox.x1 * w);
  const fy0 = Math.floor(faceBox.y0 * h);
  const fy1 = Math.ceil(faceBox.y1 * h);

  const visited = new Uint8Array(n);
  const compQueue = new Int32Array(n);

  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      if (x >= fx0 && x <= fx1 && y >= fy0 && y <= fy1) continue;
      const start = y * w + x;
      if (bg[start] || visited[start]) continue;
      const o0 = start * 4;
      if (!apakahPutihLatar(rgba[o0], rgba[o0 + 1], rgba[o0 + 2], true)) continue;

      let ch = 0;
      let ct = 0;
      let sentuhWajah = false;
      visited[start] = 1;
      compQueue[ct++] = start;

      while (ch < ct) {
        const cur = compQueue[ch++];
        const cx = cur % w;
        const cy = (cur - cx) / w;
        if (cx >= fx0 && cx <= fx1 && cy >= fy0 && cy <= fy1) {
          sentuhWajah = true;
        }
        const tets = [
          cx > 0 ? cur - 1 : -1,
          cx + 1 < w ? cur + 1 : -1,
          cy > 0 ? cur - w : -1,
          cy + 1 < h ? cur + w : -1,
        ];
        for (const nIdx of tets) {
          if (nIdx < 0 || bg[nIdx] || visited[nIdx]) continue;
          const o = nIdx * 4;
          if (apakahPutihLatar(rgba[o], rgba[o + 1], rgba[o + 2], false)) {
            visited[nIdx] = 1;
            compQueue[ct++] = nIdx;
          }
        }
      }

      if (!sentuhWajah && ct >= 28) {
        for (let k = 0; k < ct; k++) {
          bg[compQueue[k]] = 1;
        }
      }
    }
  }

  const alpha = new Float32Array(n);
  const jarakFg = new Uint8Array(n);

  for (let i = 0; i < n; i++) {
    if (bg[i]) {
      alpha[i] = 0;
      jarakFg[i] = 0;
    } else {
      alpha[i] = 1;
      jarakFg[i] = 3;
    }
  }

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
            alpha[idx] = aHalus;
            out[o] = Math.round(fr);
            out[o + 1] = Math.round(fg);
            out[o + 2] = Math.round(fb);
            out[o + 3] = Math.round(aHalus * 255);
          } else {
            const aHalus = estA < 0.85 ? Math.max(0.55, estA) : 1;
            alpha[idx] = aHalus;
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

  // Pemudaran lembut pada 58px terbawah agar menyatu organik ke cincin hologram 3D
  const fadeHeight = 58;
  for (let y = h - fadeHeight; y < h; y++) {
    const t = (h - 1 - y) / fadeHeight;
    const smooth = t * t * (3 - 2 * t);
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      const o = idx * 4;
      out[o + 3] = Math.round(out[o + 3] * smooth);
      alpha[idx] *= smooth;
    }
  }

  return { out, alpha };
}

async function buatPetaKedalaman(alpha, w, h, faceBox) {
  const dist = new Float32Array(w * h);
  const INF = 1e6;
  for (let i = 0; i < w * h; i++) {
    dist[i] = alpha[i] > 0.25 ? INF : 0;
  }

  for (let y = 1; y < h; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (dist[i] === 0) continue;
      let d = dist[i];
      const d1 = dist[i - w] + 1;
      const d2 = dist[i - 1] + 1;
      const d3 = dist[i - w - 1] + 1.414;
      const d4 = dist[i - w + 1] + 1.414;
      if (d1 < d) d = d1;
      if (d2 < d) d = d2;
      if (d3 < d) d = d3;
      if (d4 < d) d = d4;
      dist[i] = d;
    }
  }
  for (let y = h - 2; y >= 0; y--) {
    for (let x = w - 2; x >= 1; x--) {
      const i = y * w + x;
      if (dist[i] === 0) continue;
      let d = dist[i];
      const d1 = dist[i + w] + 1;
      const d2 = dist[i + 1] + 1;
      const d3 = dist[i + w + 1] + 1.414;
      const d4 = dist[i + w - 1] + 1.414;
      if (d1 < d) d = d1;
      if (d2 < d) d = d2;
      if (d3 < d) d = d3;
      if (d4 < d) d = d4;
      dist[i] = d;
    }
  }

  const maxRadius = w * 0.22;
  const fcx = ((faceBox.x0 + faceBox.x1) / 2) * w;
  const fcy = ((faceBox.y0 + faceBox.y1) / 2) * h;
  const gray = Buffer.alloc(w * h);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (alpha[i] <= 0.02) {
        gray[i] = 0;
        continue;
      }
      const normDist = Math.min(1, dist[i] / maxRadius);
      const dome = Math.pow(normDist, 0.58) * 0.72;
      const dx = (x - fcx) / (w * 0.22);
      const dy = (y - fcy) / (h * 0.18);
      const faceLift = Math.exp(-(dx * dx + dy * dy)) * 0.28;
      const val = Math.max(0.08, Math.min(1, dome + faceLift));
      gray[i] = Math.round(val * 255);
    }
  }

  return sharp(gray, { raw: { width: w, height: h, channels: 1 } })
    .blur(8)
    .resize(DEPTH_W, DEPTH_H)
    .webp({ quality: 82 })
    .toBuffer();
}

/**
 * Skala gambar sumber lalu tempatkan pada kanvas putih 760x850 dengan offset (dx, dy),
 * kemudian pisahkan latar putih menjadi transparan.
 */
async function siapkanKanvasPose(srcPath, scale, dx, dy) {
  const meta = await sharp(srcPath).metadata();
  const rw = Math.round(meta.width * scale);
  const rh = Math.round(meta.height * scale);

  const scaled = await sharp(srcPath)
    .resize(rw, rh, { kernel: sharp.kernel.lanczos3 })
    .ensureAlpha()
    .raw()
    .toBuffer();

  // Salin secara manual ke kanvas 760x850 berlatar putih agar offset negatif/positif bebas
  const canvas = Buffer.alloc(OUT_W * OUT_H * 4, 255);
  const offX = Math.round((OUT_W - rw) / 2) + dx;
  const offY = dy;

  for (let y = 0; y < OUT_H; y++) {
    const sy = y - offY;
    if (sy < 0 || sy >= rh) continue;
    for (let x = 0; x < OUT_W; x++) {
      const sx = x - offX;
      if (sx < 0 || sx >= rw) continue;
      const dstO = (y * OUT_W + x) * 4;
      const srcO = (sy * rw + sx) * 4;
      canvas[dstO] = scaled[srcO];
      canvas[dstO + 1] = scaled[srcO + 1];
      canvas[dstO + 2] = scaled[srcO + 2];
      canvas[dstO + 3] = 255;
    }
  }

  return canvas;
}

async function main() {
  fs.mkdirSync(DIR_OUT, { recursive: true });
  fs.mkdirSync(DIR_PREVIEW, { recursive: true });

  const thumbsPreview = [];

  for (const pose of DAFTAR_POSE) {
    const srcPath = path.join(DIR_SUMBER, pose.file);
    if (!fs.existsSync(srcPath)) {
      throw new Error(`Berkas sumber tidak ditemukan: ${srcPath}`);
    }

    const canvasRgba = await siapkanKanvasPose(srcPath, pose.scale, pose.dx, pose.dy);
    const { out, alpha } = potongLatarAntiHalo(canvasRgba, OUT_W, OUT_H, pose.faceBox);

    const outColorPath = path.join(DIR_OUT, `sinta-${pose.id}-${pose.nama}.webp`);
    const outDepthPath = path.join(DIR_OUT, `depth-${pose.id}-${pose.nama}.webp`);

    await sharp(out, { raw: { width: OUT_W, height: OUT_H, channels: 4 } })
      .webp({ quality: 88, alphaQuality: 95, effort: 5 })
      .toFile(outColorPath);

    const depthBuf = await buatPetaKedalaman(alpha, OUT_W, OUT_H, pose.faceBox);
    fs.writeFileSync(outDepthPath, depthBuf);

    let minY = OUT_H;
    let minX = OUT_W;
    let maxX = 0;
    for (let y = 0; y < OUT_H; y++) {
      for (let x = 0; x < OUT_W; x++) {
        if (out[(y * OUT_W + x) * 4 + 3] > 20) {
          if (y < minY) minY = y;
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
        }
      }
    }

    const sizeKB = (fs.statSync(outColorPath).size / 1024).toFixed(1);
    const depthKB = (fs.statSync(outDepthPath).size / 1024).toFixed(1);
    console.log(
      `[OK] sinta-${pose.id}-${pose.nama}.webp (${sizeKB} KB) + depth (${depthKB} KB) | topY=${minY}px x=[${minX}..${maxX}]`
    );

    const thumb = await sharp(out, {
      raw: { width: OUT_W, height: OUT_H, channels: 4 },
    })
      .resize(220, 246)
      .png()
      .toBuffer();
    thumbsPreview.push(thumb);
  }

  // Buat contact sheet 7 pose dengan garis panduan mata & sabuk emas untuk inspeksi presisi
  const sheetW = 220 * thumbsPreview.length;
  const sheetH = 246;
  const guidesSvg = Buffer.from(
    `<svg width="${sheetW}" height="${sheetH}" xmlns="http://www.w3.org/2000/svg">
      <line x1="0" y1="50" x2="${sheetW}" y2="50" stroke="#38bdf8" stroke-width="1" stroke-dasharray="4 4" opacity="0.65" />
      <line x1="0" y1="170" x2="${sheetW}" y2="170" stroke="#f59e0b" stroke-width="1" stroke-dasharray="4 4" opacity="0.65" />
    </svg>`
  );

  await sharp({
    create: {
      width: sheetW,
      height: sheetH,
      channels: 4,
      background: { r: 20, g: 31, b: 46, alpha: 1 },
    },
  })
    .composite([
      ...thumbsPreview.map((input, i) => ({ input, left: i * 220, top: 0 })),
      { input: guidesSvg, left: 0, top: 0 },
    ])
    .png()
    .toFile(path.join(DIR_PREVIEW, "sinta-cutout-contact-sheet.png"));

  console.log("CONTACT_SHEET_ALIGNED_READY");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
