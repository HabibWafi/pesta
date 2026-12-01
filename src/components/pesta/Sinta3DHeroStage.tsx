"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, m } from "framer-motion";
import * as THREE from "three";
import {
  ArrowRight,
  ChevronRight,
  Pause,
  Play,
  Sparkles,
} from "lucide-react";
import { useKurangiGerak } from "@/lib/use-kurangi-gerak";

export interface SintaPoseDialog {
  id: string;
  label: string;
  src: string;
  depthSrc: string;
  pesan: string;
  aksenHex: string;
  aksenRgb: [number, number, number];
  aksi?:
    | { jenis: "sinta"; teks: string }
    | { jenis: "vidcon"; teks: string }
    | { jenis: "data"; teks: string };
}

/**
 * 7 pose terkurasi dari render 3D resmi Karakter Sinta BPS Kabupaten Musi Rawas
 * yang dipasangkan dengan percakapan sambutan PST Digital.
 */
const DAFTAR_POSE_SINTA: readonly SintaPoseDialog[] = [
  {
    id: "sapa",
    label: "Menyapa",
    src: "/images/sinta-3d/sinta-01-sapa.webp",
    depthSrc: "/images/sinta-3d/depth-01-sapa.webp",
    pesan:
      "Halo! Selamat datang di PST Digital BPS Kabupaten Musi Rawas. Saya Sinta, siap memandu kebutuhan data Anda.",
    aksenHex: "#0054a6",
    aksenRgb: [0.22, 0.74, 0.97],
  },
  {
    id: "terbuka",
    label: "Nol Rupiah",
    src: "/images/sinta-3d/sinta-02-terbuka.webp",
    depthSrc: "/images/sinta-3d/depth-02-terbuka.webp",
    pesan:
      "Seluruh layanan konsultasi dan permintaan data resmi di sini 100% Nol Rupiah serta terbuka untuk semua kalangan.",
    aksenHex: "#16794b",
    aksenRgb: [0.2, 0.83, 0.6],
  },
  {
    id: "tablet",
    label: "Data & AI",
    src: "/images/sinta-3d/sinta-03-tablet.webp",
    depthSrc: "/images/sinta-3d/depth-03-tablet.webp",
    pesan:
      "Ingin melihat indikator resmi Musi Rawas? Cek Dashboard Data atau langsung tanya saya lewat Sinta AI ya!",
    aksenHex: "#0054a6",
    aksenRgb: [0.22, 0.74, 0.97],
    aksi: { jenis: "sinta", teks: "Tanya Sinta AI" },
  },
  {
    id: "tunjuk",
    label: "ViDCon",
    src: "/images/sinta-3d/sinta-04-tunjuk.webp",
    depthSrc: "/images/sinta-3d/depth-04-tunjuk.webp",
    pesan:
      "Butuh diskusi metodologi atau bimbingan data riset? Jadwalkan sesi ViDCon gratis dengan konfirmasi maks. 1×24 jam!",
    aksenHex: "#e07a16",
    aksenRgb: [0.98, 0.75, 0.14],
    aksi: { jenis: "vidcon", teks: "Jadwalkan ViDCon" },
  },
  {
    id: "papar",
    label: "Inklusif & WA",
    src: "/images/sinta-3d/sinta-05-papar.webp",
    depthSrc: "/images/sinta-3d/depth-05-papar.webp",
    pesan:
      "Tersedia pula Layanan Ramah Inklusif dengan Juru Bahasa Isyarat serta asisten WhatsApp Beregam aktif 24/7.",
    aksenHex: "#16794b",
    aksenRgb: [0.2, 0.83, 0.6],
  },
  {
    id: "tanya",
    label: "Data Khusus",
    src: "/images/sinta-3d/sinta-06-tanya.webp",
    depthSrc: "/images/sinta-3d/depth-06-tanya.webp",
    pesan:
      "Tabel statistik khusus yang Anda cari belum ada di publikasi? Ajukan langsung lewat Permintaan Data Resmi.",
    aksenHex: "#e07a16",
    aksenRgb: [0.98, 0.75, 0.14],
    aksi: { jenis: "data", teks: "Ajukan Permintaan Data" },
  },
  {
    id: "headset",
    label: "Siap Dengar",
    src: "/images/sinta-3d/sinta-07-headset.webp",
    depthSrc: "/images/sinta-3d/depth-07-headset.webp",
    pesan:
      "Ada pertanyaan atau masukan layanan? Tim PST BPS Kabupaten Musi Rawas selalu siap mendengarkan dan membantu Anda.",
    aksenHex: "#0054a6",
    aksenRgb: [0.22, 0.74, 0.97],
  },
];

const DURASI_POSE_MS = 5400;

const VERTEX_SHADER = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const FRAGMENT_SHADER = `
uniform sampler2D uTexA;
uniform sampler2D uDepthA;
uniform sampler2D uTexB;
uniform sampler2D uDepthB;
uniform float uMix;
uniform vec2 uParallax;
uniform float uTime;
uniform vec3 uAccent;

varying vec2 vUv;

void main() {
  // Ambil kedalaman 2.5D/3D tercampur antara pose aktif & pose berikutnya
  float dA = texture2D(uDepthA, vUv).r;
  float dB = texture2D(uDepthB, vUv).r;
  float depth = mix(dA, dB, uMix);

  // Pergeseran UV berbasis depth map menciptakan efek paralaks 3D nyata pada wajah & tangan
  vec2 offset = uParallax * (depth - 0.34) * 0.026;
  vec2 uvSample = clamp(vUv - offset, vec2(0.002), vec2(0.998));

  vec4 colA = texture2D(uTexA, uvSample);
  vec4 colB = texture2D(uTexB, uvSample);

  // Pencampuran premultiplied-alpha agar transisi lengan/tablet jernih tanpa bayangan gelap
  float outAlpha = mix(colA.a, colB.a, uMix);
  if (outAlpha < 0.015) discard;

  vec3 premul = mix(colA.rgb * colA.a, colB.rgb * colB.a, uMix);
  vec3 rgb = premul / max(outAlpha, 0.001);

  // Kilau rim-light studio halus pada tepi siluet mengikuti arah kursor
  float rimMask = smoothstep(0.52, 0.12, depth) * smoothstep(0.18, 0.78, outAlpha);
  float directional = clamp(0.45 + (vUv.x - 0.5) * uParallax.x * 1.4 + sin(uTime * 1.1) * 0.15, 0.0, 1.0);
  rgb += uAccent * rimMask * directional * 0.14;

  gl_FragColor = vec4(rgb, outAlpha);
  #include <colorspace_fragment>
}
`;

/**
 * Efek pengetikan kalimat hidup di dalam Cloud Speech Bubble Sinta.
 * Selalu di-mount ulang per pose (lewat key) sehingga tidak memanggil setState
 * sinkron di dalam useEffect (patuh react-hooks/set-state-in-effect).
 */
function TeksPercakapanKetik({
  teks,
  instan,
}: {
  teks: string;
  instan: boolean;
}) {
  const [panjang, setPanjang] = useState(0);

  useEffect(() => {
    if (instan) return;
    let i = 0;
    const id = window.setInterval(() => {
      i += 2;
      if (i >= teks.length) {
        setPanjang(teks.length);
        window.clearInterval(id);
      } else {
        setPanjang(i);
      }
    }, 24);
    return () => window.clearInterval(id);
  }, [teks, instan]);

  const tampil = instan ? teks : teks.slice(0, panjang);
  const sedangMengetik = !instan && panjang < teks.length;

  return (
    <span>
      {tampil}
      {sedangMengetik && (
        <span
          aria-hidden="true"
          className="inline-block w-[2px] h-[0.95em] ml-0.5 align-middle bg-[#0054a6] animate-pulse"
        />
      )}
    </span>
  );
}

export interface Sinta3DHeroStageProps {
  onOpenVidcon: () => void;
  onOpenPermintaanData: () => void;
  tampilSinta: boolean;
  /** Menentukan apakah awan percakapan dirender terintegrasi atau hanya panggung 3D. */
  posisiCloud?: "overlay" | "atas";
}

/**
 * Panggung Karakter 3D Sinta (Three.js WebGL + Depth-Parallax Shader + Cincin
 * & Prisma Orbit 3D Triwarna BPS) terhubung dengan Cloud Speech Bubble
 * penyambutan pengunjung PST Digital BPS Kabupaten Musi Rawas.
 */
export default function Sinta3DHeroStage({
  onOpenVidcon,
  onOpenPermintaanData,
  tampilSinta,
}: Sinta3DHeroStageProps) {
  const kurangiGerak = useKurangiGerak();
  const canvasHostRef = useRef<HTMLDivElement>(null);

  const [indeksPose, setIndeksPose] = useState(0);
  const [jedaHover, setJedaHover] = useState(false);
  const [jedaManual, setJedaManual] = useState(false);
  const [webglSiap, setWebglSiap] = useState(false);

  // Referensi agar loop Three.js dapat membaca target pose tanpa me-reinit renderer
  const targetPoseRef = useRef(0);
  const webglGagalRef = useRef(false);
  const loadedFlagsRef = useRef<boolean[]>(
    Array.from({ length: DAFTAR_POSE_SINTA.length }, () => false)
  );
  const arahPutarRef = useRef(1);

  const poseAktif = DAFTAR_POSE_SINTA[indeksPose];
  const sedangDijeda = kurangiGerak || jedaHover || jedaManual;

  const pindahKePose = useCallback((berikutnya: number) => {
    const total = DAFTAR_POSE_SINTA.length;
    const idx = ((berikutnya % total) + total) % total;
    arahPutarRef.current = idx >= targetPoseRef.current ? 1 : -1;
    targetPoseRef.current = idx;
    setIndeksPose(idx);
  }, []);

  const poseBerikutnya = useCallback(() => {
    pindahKePose(targetPoseRef.current + 1);
  }, [pindahKePose]);

  // Siklus otomatis ganti pose + percakapan tiap 5.4 detik (berhenti saat hover / a11y-diam)
  useEffect(() => {
    if (sedangDijeda) return;
    const id = window.setInterval(() => {
      const next = (targetPoseRef.current + 1) % DAFTAR_POSE_SINTA.length;
      if (!webglGagalRef.current && !loadedFlagsRef.current[next]) return;
      arahPutarRef.current = 1;
      targetPoseRef.current = next;
      setIndeksPose(next);
    }, DURASI_POSE_MS);
    return () => window.clearInterval(id);
  }, [sedangDijeda]);

  // Inisialisasi scene Three.js WebGL (sekali saja saat mount / perubahan kurangiGerak)
  useEffect(() => {
    const container = canvasHostRef.current;
    if (!container || kurangiGerak) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      webglGagalRef.current = true;
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const canvas = renderer.domElement;
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.display = "block";
    container.innerHTML = "";
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 760 / 850, 0.1, 40);
    camera.position.set(0, 0.04, 5.25);

    // Pencahayaan 3D untuk cincin hologram & prisma data di sekitar Sinta
    const ambLight = new THREE.AmbientLight(0xffffff, 1.4);
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.0);
    keyLight.position.set(3.5, 5.0, 5.0);
    const rimBlue = new THREE.DirectionalLight(0x38bdf8, 1.3);
    rimBlue.position.set(-4.0, 2.0, -3.5);
    scene.add(ambLight, keyLight, rimBlue);

    const disposables: { dispose: () => void }[] = [];

    // Grup utama 3D
    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // 1. Cincin Pedestal Hologram 3D Triwarna BPS di sekitar bagian bawah Sinta
    // Bagian belakang melingkar di z < 0 (belakang Sinta), bagian depan di z > 0 (depan Sinta)
    const ringOuterGeo = new THREE.TorusGeometry(1.16, 0.018, 12, 72);
    const ringInnerGeo = new THREE.TorusGeometry(0.92, 0.015, 12, 64);
    const ringAmberGeo = new THREE.TorusGeometry(1.32, 0.011, 10, 68);
    const matCobalt = new THREE.MeshStandardMaterial({
      color: 0x0054a6,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.45,
      roughness: 0.28,
      metalness: 0.45,
      transparent: true,
      opacity: 0.85,
    });
    const matEmerald = new THREE.MeshStandardMaterial({
      color: 0x16794b,
      emissive: 0x10b981,
      emissiveIntensity: 0.42,
      roughness: 0.3,
      metalness: 0.42,
      transparent: true,
      opacity: 0.78,
    });
    const matAmber = new THREE.MeshStandardMaterial({
      color: 0xe07a16,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.4,
      roughness: 0.25,
      metalness: 0.5,
      transparent: true,
      opacity: 0.65,
    });
    disposables.push(
      ringOuterGeo,
      ringInnerGeo,
      ringAmberGeo,
      matCobalt,
      matEmerald,
      matAmber
    );

    const pedestalGroup = new THREE.Group();
    pedestalGroup.position.set(0, -1.26, 0);

    const ringOuter = new THREE.Mesh(ringOuterGeo, matCobalt);
    ringOuter.rotation.set(Math.PI * 0.46, 0.08, 0);
    const ringInner = new THREE.Mesh(ringInnerGeo, matEmerald);
    ringInner.rotation.set(Math.PI * 0.48, -0.1, 0.4);
    ringInner.position.y = 0.06;
    const ringAmber = new THREE.Mesh(ringAmberGeo, matAmber);
    ringAmber.rotation.set(Math.PI * 0.44, 0.14, 1.1);
    ringAmber.position.y = -0.05;

    pedestalGroup.add(ringOuter, ringInner, ringAmber);
    rootGroup.add(pedestalGroup);

    // 2. Partikel & Prisma Data 3D Nyata Mengorbit di Depan & Belakang Sinta
    const orbitGroup = new THREE.Group();
    const octaGeo = new THREE.OctahedronGeometry(0.085, 0);
    const dotGeo = new THREE.SphereGeometry(0.048, 12, 12);
    disposables.push(octaGeo, dotGeo);

    const orbitNodes: {
      mesh: THREE.Mesh;
      radiusX: number;
      radiusZ: number;
      baseY: number;
      speed: number;
      phase: number;
    }[] = [
      { mesh: new THREE.Mesh(octaGeo, matCobalt), radiusX: 1.32, radiusZ: 0.72, baseY: 0.62, speed: 0.42, phase: 0.4 },
      { mesh: new THREE.Mesh(octaGeo, matAmber), radiusX: 1.24, radiusZ: 0.68, baseY: -0.25, speed: -0.36, phase: 2.3 },
      { mesh: new THREE.Mesh(dotGeo, matEmerald), radiusX: 1.38, radiusZ: 0.76, baseY: 0.2, speed: 0.34, phase: 4.1 },
      { mesh: new THREE.Mesh(dotGeo, matCobalt), radiusX: 1.16, radiusZ: 0.62, baseY: 0.96, speed: -0.45, phase: 5.2 },
      { mesh: new THREE.Mesh(dotGeo, matAmber), radiusX: 1.28, radiusZ: 0.65, baseY: -0.78, speed: 0.38, phase: 1.3 },
    ];
    orbitNodes.forEach((n) => orbitGroup.add(n.mesh));
    rootGroup.add(orbitGroup);

    // 3. Bidang Karakter 3D Sinta dengan Shader Depth-Parallax & Cross-Pose Morph
    const placeholderData = new Uint8Array([0, 0, 0, 0]);
    const placeholderTex = new THREE.DataTexture(placeholderData, 1, 1);
    placeholderTex.needsUpdate = true;
    const placeholderDepth = new THREE.DataTexture(
      new Uint8Array([128, 128, 128, 255]),
      1,
      1
    );
    placeholderDepth.needsUpdate = true;
    disposables.push(placeholderTex, placeholderDepth);

    const uniforms = {
      uTexA: { value: placeholderTex as THREE.Texture },
      uDepthA: { value: placeholderDepth as THREE.Texture },
      uTexB: { value: placeholderTex as THREE.Texture },
      uDepthB: { value: placeholderDepth as THREE.Texture },
      uMix: { value: 0 },
      uParallax: { value: new THREE.Vector2(0, 0) },
      uTime: { value: 0 },
      uAccent: { value: new THREE.Vector3(...DAFTAR_POSE_SINTA[0].aksenRgb) },
    };

    const sintaMat = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      transparent: true,
      depthWrite: true,
      side: THREE.FrontSide,
    });
    const sintaGeo = new THREE.PlaneGeometry(2.58, 2.885);
    disposables.push(sintaMat, sintaGeo);

    const sintaMesh = new THREE.Mesh(sintaGeo, sintaMat);
    sintaMesh.position.set(0, 0.08, 0);
    const sintaGroup = new THREE.Group();
    sintaGroup.add(sintaMesh);
    rootGroup.add(sintaGroup);

    // Muat Pose 01 segera, lalu preload Pose 02–07 secara paralel di latar belakang
    const loader = new THREE.TextureLoader();
    const colorTextures: (THREE.Texture | null)[] = Array(DAFTAR_POSE_SINTA.length).fill(null);
    const depthTextures: (THREE.Texture | null)[] = Array(DAFTAR_POSE_SINTA.length).fill(null);
    let dibatalkan = false;

    const muatPose = (idx: number, segera = false) => {
      const cfg = DAFTAR_POSE_SINTA[idx];
      let siapWarna = false;
      let siapDepth = false;

      const tandaiSiap = () => {
        if (dibatalkan || !siapWarna || !siapDepth) return;
        loadedFlagsRef.current[idx] = true;
        if (idx === 0) {
          uniforms.uTexA.value = colorTextures[0]!;
          uniforms.uDepthA.value = depthTextures[0]!;
          uniforms.uTexB.value = colorTextures[0]!;
          uniforms.uDepthB.value = depthTextures[0]!;
          setWebglSiap(true);
        }
      };

      loader.load(cfg.src, (tex) => {
        if (dibatalkan) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.generateMipmaps = true;
        colorTextures[idx] = tex;
        disposables.push(tex);
        siapWarna = true;
        tandaiSiap();
      });

      loader.load(cfg.depthSrc, (tex) => {
        if (dibatalkan) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.NoColorSpace;
        tex.minFilter = THREE.LinearFilter;
        tex.magFilter = THREE.LinearFilter;
        depthTextures[idx] = tex;
        disposables.push(tex);
        siapDepth = true;
        tandaiSiap();
      });

      if (segera) {
        // Setelah Pose 01 mulai dimuat, lanjut preload 6 pose lainnya bertahap
        window.setTimeout(() => {
          if (dibatalkan) return;
          for (let i = 1; i < DAFTAR_POSE_SINTA.length; i++) {
            muatPose(i, false);
          }
        }, 120);
      }
    };

    muatPose(0, true);

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const w = Math.max(1, Math.floor(rect.width));
      const h = Math.max(1, Math.floor(rect.height));
      renderer?.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    // Pelacakan kursor ringan di jendela untuk paralaks 3D yang alami
    let targetPtrX = 0;
    let targetPtrY = 0;
    let ptrX = 0;
    let ptrY = 0;

    const onPointerMove = (e: PointerEvent) => {
      if (kurangiGerak) return;
      const rect = container.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const nx = Math.max(-1, Math.min(1, (e.clientX - cx) / Math.max(260, rect.width * 1.4)));
      const ny = Math.max(-1, Math.min(1, (e.clientY - cy) / Math.max(260, rect.height * 1.4)));
      targetPtrX = nx;
      targetPtrY = -ny;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    // State morph antar-pose di dalam loop RAF (0 React re-render per frame!)
    let currentPose = 0;
    let nextPose = 0;
    let morphing = false;
    let morphProgress = 0;
    const MORPH_DURATION = 0.56;

    const accentCurrent = new THREE.Vector3(...DAFTAR_POSE_SINTA[0].aksenRgb);
    const accentTarget = new THREE.Vector3(...DAFTAR_POSE_SINTA[0].aksenRgb);

    let terlihat = true;
    let rafId = 0;
    let waktuTotal = 0;
    let prevNow = performance.now();

    const renderFrame = (now: number) => {
      rafId = 0;
      if (!terlihat || document.hidden || !renderer) return;

      const dt = Math.min(Math.max((now - prevNow) / 1000, 0), 0.05);
      prevNow = now;
      if (!kurangiGerak) {
        waktuTotal += dt;
      }

      const damp = 1 - Math.exp(-7.5 * dt);
      ptrX += (targetPtrX - ptrX) * damp;
      ptrY += (targetPtrY - ptrY) * damp;

      // Mulai morph bila targetPoseRef berubah dan tekstur tujuan sudah siap
      const desired = targetPoseRef.current;
      if (!morphing && desired !== currentPose && loadedFlagsRef.current[desired]) {
        nextPose = desired;
        uniforms.uTexA.value = colorTextures[currentPose]!;
        uniforms.uDepthA.value = depthTextures[currentPose]!;
        uniforms.uTexB.value = colorTextures[nextPose]!;
        uniforms.uDepthB.value = depthTextures[nextPose]!;
        uniforms.uMix.value = 0;
        morphing = true;
        morphProgress = 0;
        accentTarget.set(...DAFTAR_POSE_SINTA[nextPose].aksenRgb);
      }

      let gestureArc = 0;
      if (morphing) {
        morphProgress = kurangiGerak
          ? 1
          : Math.min(1, morphProgress + dt / MORPH_DURATION);
        // Kurva cubic ease-in-out mulus
        const eased =
          morphProgress < 0.5
            ? 4 * morphProgress * morphProgress * morphProgress
            : 1 - Math.pow(-2 * morphProgress + 2, 3) / 2;
        uniforms.uMix.value = eased;
        gestureArc = Math.sin(eased * Math.PI);

        if (morphProgress >= 1) {
          currentPose = nextPose;
          uniforms.uTexA.value = colorTextures[currentPose]!;
          uniforms.uDepthA.value = depthTextures[currentPose]!;
          uniforms.uMix.value = 0;
          morphing = false;
        }
      }

      accentCurrent.lerp(accentTarget, 1 - Math.exp(-5 * dt));
      uniforms.uAccent.value.copy(accentCurrent);
      uniforms.uTime.value = waktuTotal;

      // Gerak hidup alami: bernapas + ayunan tubuh 3D + putaran transisi pose
      const swayX = kurangiGerak ? 0 : Math.sin(waktuTotal * 0.9) * 0.24;
      const swayY = kurangiGerak ? 0 : Math.cos(waktuTotal * 0.72) * 0.14;
      uniforms.uParallax.value.set(ptrX * 0.85 + swayX, ptrY * 0.75 + swayY);

      const nafasY = kurangiGerak ? 0 : Math.sin(waktuTotal * 1.85) * 0.032;
      sintaGroup.position.y = nafasY + gestureArc * 0.06;
      sintaGroup.rotation.y =
        (kurangiGerak ? 0 : Math.sin(waktuTotal * 0.82) * 0.075) +
        ptrX * 0.2 +
        gestureArc * 0.24 * arahPutarRef.current;
      sintaGroup.rotation.x =
        (kurangiGerak ? 0 : Math.cos(waktuTotal * 0.65) * 0.025) - ptrY * 0.12;
      const skalaPose = 1 + gestureArc * 0.035;
      sintaGroup.scale.setScalar(skalaPose);

      // Rotasi cincin hologram pedestal & orbit partikel 3D nyata
      ringOuter.rotation.z = waktuTotal * 0.42;
      ringInner.rotation.z = -waktuTotal * 0.58;
      ringAmber.rotation.z = waktuTotal * 0.26;
      pedestalGroup.rotation.y = ptrX * 0.12;

      orbitNodes.forEach((node) => {
        const theta = node.phase + waktuTotal * node.speed;
        node.mesh.position.set(
          Math.cos(theta) * node.radiusX,
          node.baseY + Math.sin(waktuTotal * 1.4 + node.phase) * 0.08,
          Math.sin(theta) * node.radiusZ
        );
        node.mesh.rotation.y = waktuTotal * 1.1;
        node.mesh.rotation.x = waktuTotal * 0.7;
      });

      renderer.render(scene, camera);

      if (!kurangiGerak && terlihat && !document.hidden) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    const mulaiLoop = () => {
      if (!rafId && terlihat && !document.hidden) {
        prevNow = performance.now();
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        terlihat = Boolean(entries[0]?.isIntersecting);
        if (terlihat) {
          mulaiLoop();
        } else if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { rootMargin: "120px", threshold: 0.01 }
    );
    io.observe(container);

    const onVisibility = () => {
      if (!document.hidden && terlihat) mulaiLoop();
    };
    document.addEventListener("visibilitychange", onVisibility);

    mulaiLoop();

    return () => {
      dibatalkan = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pointermove", onPointerMove);
      disposables.forEach((d) => d.dispose());
      renderer?.dispose();
      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
    };
  }, [kurangiGerak]);

  // Saat mode kurangiGerak aktif, paksa render ulang satu frame saat pose diganti manual
  useEffect(() => {
    targetPoseRef.current = indeksPose;
  }, [indeksPose]);

  const tombolAksiCloud = useMemo(() => {
    const aksi = poseAktif.aksi;
    if (!aksi) return null;
    if (aksi.jenis === "sinta") {
      if (!tampilSinta) return null;
      return (
        <Link
          href="/sinta"
          className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0054a6] hover:text-[#003b75] transition-colors"
        >
          <span>{aksi.teks}</span>
          <ArrowRight className="w-3 h-3" />
        </Link>
      );
    }
    if (aksi.jenis === "vidcon") {
      return (
        <button
          type="button"
          onClick={onOpenVidcon}
          className="inline-flex items-center gap-1 text-[11px] font-bold text-[#e07a16] hover:text-[#b85d08] transition-colors"
        >
          <span>{aksi.teks}</span>
          <ArrowRight className="w-3 h-3" />
        </button>
      );
    }
    return (
      <button
        type="button"
        onClick={onOpenPermintaanData}
        className="inline-flex items-center gap-1 text-[11px] font-bold text-[#16794b] hover:text-[#0f5a37] transition-colors"
      >
        <span>{aksi.teks}</span>
        <ArrowRight className="w-3 h-3" />
      </button>
    );
  }, [poseAktif.aksi, tampilSinta, onOpenVidcon, onOpenPermintaanData]);

  return (
    <div
      onMouseEnter={() => setJedaHover(true)}
      onMouseLeave={() => setJedaHover(false)}
      className="relative"
    >
      {/* CLOUD SPEECH BUBBLE — AWAN PERCAKAPAN MENYAMBUT PENGUNJUNG PST DIGITAL */}
      <div
        aria-live="polite"
        className="relative sm:absolute sm:bottom-[calc(100%-2.375rem)] sm:left-2 lg:left-3 xl:left-5 z-30 w-full max-w-[20.625rem] sm:w-[18.5rem] lg:w-[18.25rem] xl:w-[20rem] mx-auto sm:mx-0 mb-2 sm:mb-0"
      >
        <m.div
          animate={kurangiGerak ? undefined : { y: [0, -3, 0] }}
          transition={{ duration: 4.4, repeat: Infinity, ease: "easeInOut" }}
          className="relative"
        >
          {/* Lengkung puncak awan menyatu mulus (tanpa garis sambungan) */}
          <svg
            aria-hidden="true"
            viewBox="0 0 120 18"
            fill="none"
            className="pointer-events-none absolute -top-[14px] left-7 w-[112px] h-[17px] z-10"
          >
            <path
              d="M4 17 C6 8 18 5 28 9 C35 1 56 0 66 8 C75 3 92 4 98 11 C106 9 114 12 116 17 Z"
              fill="#ffffff"
            />
            <path
              d="M4 16 C6 8 18 5 28 9 C35 1 56 0 66 8 C75 3 92 4 98 11 C106 9 114 12 116 16"
              stroke="rgba(0,84,166,0.2)"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
          </svg>

          {/* Badan Awan Percakapan */}
          <div className="relative rounded-[24px] bg-white border border-[#0054a6]/20 shadow-[0_18px_40px_-14px_rgba(19,28,41,0.2)] px-4 pt-3 pb-3">
            {/* Baris atas: Identitas Sinta + Equalizer Bicara + Kontrol Pose */}
            <div className="flex items-center justify-between gap-2 pb-1.5 mb-1.5 border-b border-slate-100">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="w-2 h-2 rounded-full shrink-0 transition-colors duration-300"
                  style={{ backgroundColor: poseAktif.aksenHex }}
                />
                <Sparkles className="w-3.5 h-3.5 text-[#0054a6] shrink-0" />
                <span className="text-[11px] font-extrabold text-[#131c29] truncate">
                  Sinta · PST Digital
                </span>
                {/* Equalizer suara hidup saat Sinta berbicara */}
                {!sedangDijeda && (
                  <span aria-hidden="true" className="inline-flex items-end gap-[2px] h-3 shrink-0">
                    <span className="pesta-eq-bar w-[2px] h-2 rounded-full bg-[#0054a6]" />
                    <span className="pesta-eq-bar w-[2px] h-3 rounded-full bg-[#16794b] [animation-delay:140ms]" />
                    <span className="pesta-eq-bar w-[2px] h-2 rounded-full bg-[#e07a16] [animation-delay:280ms]" />
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => setJedaManual((v) => !v)}
                  aria-label={jedaManual ? "Lanjutkan percakapan Sinta" : "Jeda percakapan Sinta"}
                  title={jedaManual ? "Lanjutkan" : "Jeda"}
                  className="min-h-10 min-w-10 sm:min-h-7 sm:min-w-7 rounded-full inline-flex items-center justify-center text-slate-500 hover:text-[#0054a6] hover:bg-slate-100 transition-colors"
                >
                  {jedaManual ? <Play className="w-3.5 h-3.5 sm:w-3 sm:h-3" /> : <Pause className="w-3.5 h-3.5 sm:w-3 sm:h-3" />}
                </button>
                <button
                  type="button"
                  onClick={poseBerikutnya}
                  aria-label="Ganti pose dan sapaan Sinta berikutnya"
                  title="Sapaan berikutnya"
                  className="min-h-10 sm:min-h-7 px-3 sm:px-2 rounded-full inline-flex items-center gap-0.5 text-[11px] sm:text-[10px] font-bold text-[#0054a6] bg-[#0054a6]/8 hover:bg-[#0054a6]/16 transition-colors"
                >
                  <span>
                    {indeksPose + 1}/{DAFTAR_POSE_SINTA.length}
                  </span>
                  <ChevronRight className="w-3.5 h-3.5 sm:w-3 sm:h-3" />
                </button>
              </div>
            </div>

            {/* Isi Teks Percakapan Sinta */}
            <div className="min-h-[54px] text-left">
              <AnimatePresence mode="wait">
                <m.p
                  key={poseAktif.id}
                  initial={kurangiGerak ? false : { opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={kurangiGerak ? undefined : { opacity: 0, y: -4 }}
                  transition={{ duration: 0.2 }}
                  className="text-[12px] sm:text-[12.5px] leading-[1.48] text-[#283548] font-medium"
                >
                  &ldquo;
                  <TeksPercakapanKetik
                    teks={poseAktif.pesan}
                    instan={kurangiGerak}
                  />
                  &rdquo;
                </m.p>
              </AnimatePresence>
            </div>

            {/* Baris bawah: Titik Pose Interaktif + Tautan Aksi Mini Opsional */}
            <div className="mt-1.5 pt-1 border-t border-slate-100 flex items-center justify-between gap-2">
              <div className="flex items-center" role="tablist" aria-label="Pilih pose Sinta">
                {DAFTAR_POSE_SINTA.map((pose, idx) => {
                  const aktif = idx === indeksPose;
                  return (
                    <button
                      key={pose.id}
                      type="button"
                      role="tab"
                      aria-selected={aktif}
                      aria-label={`Pose ${idx + 1}: ${pose.label}`}
                      onClick={() => pindahKePose(idx)}
                      className="inline-flex min-h-10 sm:min-h-7 items-center justify-center px-1.5 sm:px-1 rounded-full focus-visible:outline-2 focus-visible:outline-[#0054a6]"
                    >
                      <span
                        className={`block h-1.5 rounded-full transition-all duration-300 ${
                          aktif
                            ? "w-5 bg-[#0054a6]"
                            : "w-1.5 bg-slate-300 hover:bg-slate-400"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              {tombolAksiCloud ? (
                <div className="shrink-0">{tombolAksiCloud}</div>
              ) : (
                <span className="pesta-mono text-[9.5px] uppercase tracking-wider text-slate-400">
                  Klik Sinta
                </span>
              )}
            </div>
          </div>

          {/* Ekor gelembung awan (3 lingkaran bertingkat mengarah ke kepala Sinta) */}
          <div
            aria-hidden="true"
            className="flex flex-col items-center sm:items-start sm:ml-24 mt-1 gap-1 pointer-events-none"
          >
            <span className="w-3 h-3 rounded-full bg-white border border-[#0054a6]/22 shadow-xs" />
            <span className="w-2 h-2 sm:ml-2.5 rounded-full bg-white border border-[#0054a6]/20 shadow-xs" />
            <span className="w-1.5 h-1.5 sm:ml-4 rounded-full bg-white border border-[#0054a6]/18" />
          </div>
        </m.div>
      </div>

      {/* PANGGUNG KARAKTER 3D SINTA (WEBGL THREE.JS + FALLBACK GAMBAR TRANSPARAN) */}
      <button
        type="button"
        onClick={poseBerikutnya}
        aria-label={`Karakter 3D Sinta (${poseAktif.label}). Klik untuk mengganti pose dan sapaan berikutnya.`}
        className="group relative block mx-auto sm:mx-0 w-[14.7rem] h-[16.45rem] sm:w-[16.5rem] sm:h-[18.45rem] lg:w-[15.75rem] lg:h-[17.625rem] xl:w-[18rem] xl:h-[20.125rem] cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0054a6] rounded-3xl"
      >
        {/* Pendaran lembut di belakang Sinta agar menyatu harmonis dengan Ruang PST */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-4 bottom-3 h-28 rounded-full opacity-75 transition-opacity group-hover:opacity-100"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(0,84,166,0.22) 0%, rgba(22,121,75,0.12) 48%, transparent 74%)",
          }}
        />

        {/* Lapisan SSR/LCP instan + fallback otomatis bila WebGL tidak aktif / a11y-diam */}
        <div
          className={`absolute inset-0 transition-opacity duration-300 pointer-events-none ${
            webglSiap && !kurangiGerak ? "opacity-0" : "opacity-100"
          }`}
        >
          <Image
            src={poseAktif.src}
            alt={`Karakter 3D Sinta BPS Kabupaten Musi Rawas, ${poseAktif.label}`}
            fill
            priority
            sizes="(max-width: 640px) 235px, 292px"
            className="object-contain drop-shadow-[0_20px_28px_rgba(15,23,42,0.28)]"
          />
        </div>

        {/* Kanvas WebGL Three.js 3D Transparan */}
        {!kurangiGerak && (
          <div
            ref={canvasHostRef}
            aria-hidden="true"
            className="relative z-10 w-full h-full drop-shadow-[0_20px_28px_rgba(15,23,42,0.28)]"
          />
        )}
      </button>
    </div>
  );
}
