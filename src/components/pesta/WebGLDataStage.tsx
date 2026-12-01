"use client";

import { useEffect, useRef } from "react";
import { useKurangiGerak } from "@/lib/use-kurangi-gerak";

interface WebGLDataStageProps {
  /** 'terang' untuk kanvas alabaster Hero, 'gelap' untuk panggung slate-navy. */
  tema?: "terang" | "gelap";
  scrollProgress?: number;
  className?: string;
}

/**
 * Gelombang kontur topografi 3D fluida berbasis WebGL2 (dengan fallback 2D).
 *
 * Dirancang tenang, halus, dan organik — terinspirasi garis kontur elegan
 * landonorris.com namun diterjemahkan menjadi aliran lembah Sungai Musi
 * berpalet resmi BPS (Biru Kobalt, Hijau Agropolitan, dan Amber lembut)
 * yang merespons kursor serta gulir halaman tanpa terkesan ramai.
 */
export default function WebGLDataStage({
  tema = "terang",
  scrollProgress = 0,
  className = "",
}: WebGLDataStageProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const kurangiGerak = useKurangiGerak();
  const scrollRef = useRef(scrollProgress);

  useEffect(() => {
    scrollRef.current = scrollProgress;
  }, [scrollProgress]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl2", {
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });

    let prog: WebGLProgram | null = null;
    let bufPos: WebGLBuffer | null = null;
    let bufCol: WebGLBuffer | null = null;
    let lokPos = -1;
    let lokCol = -1;

    if (gl) {
      const vsSrc = `#version 300 es
        in vec2 a_pos;
        in vec4 a_col;
        out vec4 v_col;
        void main() {
          gl_Position = vec4(a_pos, 0.0, 1.0);
          v_col = a_col;
        }`;
      const fsSrc = `#version 300 es
        precision mediump float;
        in vec4 v_col;
        out vec4 outColor;
        void main() {
          outColor = v_col;
        }`;
      const compile = (type: number, src: string) => {
        const s = gl.createShader(type);
        if (!s) return null;
        gl.shaderSource(s, src);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
          gl.deleteShader(s);
          return null;
        }
        return s;
      };
      const vs = compile(gl.VERTEX_SHADER, vsSrc);
      const fs = compile(gl.FRAGMENT_SHADER, fsSrc);
      if (vs && fs) {
        prog = gl.createProgram();
        if (prog) {
          gl.attachShader(prog, vs);
          gl.attachShader(prog, fs);
          gl.linkProgram(prog);
          if (gl.getProgramParameter(prog, gl.LINK_STATUS)) {
            lokPos = gl.getAttribLocation(prog, "a_pos");
            lokCol = gl.getAttribLocation(prog, "a_col");
            bufPos = gl.createBuffer();
            bufCol = gl.createBuffer();
          } else {
            prog = null;
          }
        }
      }
    }

    const ctx2d = !prog ? canvas.getContext("2d") : null;

    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;

    const onMove = (e: PointerEvent) => {
      targetX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      targetY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(1, Math.floor(rect.width * dpr));
      const h = Math.max(1, Math.floor(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let terlihat = true;
    const io = new IntersectionObserver(
      (entries) => {
        terlihat = Boolean(entries[0]?.isIntersecting);
      },
      { threshold: 0.01 }
    );
    io.observe(canvas);

    const paletTerang: [number, number, number][] = [
      [0.0, 0.33, 0.65], // BPS Cobalt
      [0.09, 0.47, 0.29], // BPS Emerald
      [0.88, 0.48, 0.09], // BPS Amber
      [0.24, 0.32, 0.44], // Soft Slate
    ];
    const paletGelap: [number, number, number][] = [
      [0.35, 0.68, 0.96],
      [0.29, 0.78, 0.56],
      [0.95, 0.65, 0.3],
      [0.58, 0.68, 0.78],
    ];
    const palet = tema === "terang" ? paletTerang : paletGelap;

    const jumlahPita = 11;
    const segmen = 72;
    let rafId = 0;
    const mulai = performance.now();

    const render = (now: number) => {
      if (terlihat) {
        const t = kurangiGerak ? 1.2 : (now - mulai) * 0.00045;
        mouseX += (targetX - mouseX) * 0.04;
        mouseY += (targetY - mouseY) * 0.04;
        const scr = scrollRef.current;

        const w = canvas.width;
        const h = canvas.height;

        // Hitung titik 3D gelombang kontur mengalir perlahan
        const totalSegmenGaris = jumlahPita * (segmen - 1);
        const pos = new Float32Array(totalSegmenGaris * 4);
        const col = new Float32Array(totalSegmenGaris * 8);
        let idxPos = 0;
        let idxCol = 0;

        const rotX = 0.52 + mouseY * 0.12 + scr * 0.28;
        const rotY = mouseX * 0.16;
        const cosX = Math.cos(rotX);
        const sinX = Math.sin(rotX);
        const cosY = Math.cos(rotY);
        const sinY = Math.sin(rotY);

        for (let r = 0; r < jumlahPita; r++) {
          const zDasar = (r / (jumlahPita - 1) - 0.5) * 2.8;
          const warna = palet[r % palet.length];
          const alphaDasar = tema === "terang" ? 0.24 : 0.26;

          let prevNx = 0;
          let prevNy = 0;
          let prevAlpha = 0;

          for (let s = 0; s < segmen; s++) {
            const u = s / (segmen - 1);
            const x = (u - 0.5) * 4.8;
            const y =
              Math.sin(x * 1.15 + t * 2.1 + r * 0.55) * 0.22 +
              Math.cos(x * 0.65 - t * 1.4 + zDasar * 1.3) * 0.18 -
              0.12;

            // Proyeksi 3D perspektif lembut
            const x1 = x * cosY - zDasar * sinY;
            const z1 = x * sinY + zDasar * cosY;
            const y2 = y * cosX - z1 * sinX;
            const z2 = y * sinX + z1 * cosX;

            const zCam = z2 + 3.6;
            const skala = 1.65 / Math.max(0.8, zCam);
            const nx = x1 * skala;
            const ny = y2 * skala * (w / Math.max(1, h)) * 0.72;

            // Memudar lembut di tepi kiri-kanan
            const tepi = Math.sin(u * Math.PI);
            const alpha = alphaDasar * tepi;

            if (s > 0) {
              pos[idxPos++] = prevNx;
              pos[idxPos++] = prevNy;
              pos[idxPos++] = nx;
              pos[idxPos++] = ny;

              col[idxCol++] = warna[0];
              col[idxCol++] = warna[1];
              col[idxCol++] = warna[2];
              col[idxCol++] = prevAlpha;

              col[idxCol++] = warna[0];
              col[idxCol++] = warna[1];
              col[idxCol++] = warna[2];
              col[idxCol++] = alpha;
            }
            prevNx = nx;
            prevNy = ny;
            prevAlpha = alpha;
          }
        }

        if (gl && prog && bufPos && bufCol) {
          gl.viewport(0, 0, w, h);
          gl.clearColor(0, 0, 0, 0);
          gl.clear(gl.COLOR_BUFFER_BIT);
          gl.enable(gl.BLEND);
          gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
          gl.useProgram(prog);

          gl.bindBuffer(gl.ARRAY_BUFFER, bufPos);
          gl.bufferData(gl.ARRAY_BUFFER, pos, gl.DYNAMIC_DRAW);
          gl.enableVertexAttribArray(lokPos);
          gl.vertexAttribPointer(lokPos, 2, gl.FLOAT, false, 0, 0);

          gl.bindBuffer(gl.ARRAY_BUFFER, bufCol);
          gl.bufferData(gl.ARRAY_BUFFER, col, gl.DYNAMIC_DRAW);
          gl.enableVertexAttribArray(lokCol);
          gl.vertexAttribPointer(lokCol, 4, gl.FLOAT, false, 0, 0);

          gl.drawArrays(gl.LINES, 0, totalSegmenGaris * 2);
        } else if (ctx2d) {
          ctx2d.clearRect(0, 0, w, h);
          ctx2d.lineWidth = 1.25;
          for (let i = 0; i < totalSegmenGaris; i++) {
            const p0 = i * 4;
            const c0 = i * 8;
            ctx2d.strokeStyle = `rgba(${Math.round(col[c0] * 255)}, ${Math.round(
              col[c0 + 1] * 255
            )}, ${Math.round(col[c0 + 2] * 255)}, ${col[c0 + 3]})`;
            ctx2d.beginPath();
            ctx2d.moveTo((pos[p0] * 0.5 + 0.5) * w, (0.5 - pos[p0 + 1] * 0.5) * h);
            ctx2d.lineTo(
              (pos[p0 + 2] * 0.5 + 0.5) * w,
              (0.5 - pos[p0 + 3] * 0.5) * h
            );
            ctx2d.stroke();
          }
        }
      }

      if (!kurangiGerak) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
    };
  }, [kurangiGerak, tema]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`w-full h-full block pointer-events-none ${className}`}
    />
  );
}
