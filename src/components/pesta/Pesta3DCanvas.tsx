"use client";

import { useEffect, useRef } from "react";
import type { MotionValue } from "framer-motion";
import * as THREE from "three";
import { useKurangiGerak } from "@/lib/use-kurangi-gerak";

export type ModeObjek3D = "hero-prism" | "service-emblem" | "faq-orb";

export type KunciLayanan3D =
  | "layanan-sinta"
  | "layanan-dashboard"
  | "layanan-data-statistik"
  | "layanan-romantik"
  | "layanan-skd"
  | "layanan-silastik"
  | "layanan-pengaduan";

export interface Pesta3DCanvasProps {
  mode: ModeObjek3D;
  serviceKey?: KunciLayanan3D;
  /** MotionValue gulir dibaca langsung di RAF tanpa memicu React re-render. */
  scrollProgressMotion?: MotionValue<number>;
  interaktif?: boolean;
  denyutTrigger?: number;
  className?: string;
}

const WARNA_COBALT = 0x0054a6;
const WARNA_COBALT_CERAH = 0x3b82f6;
const WARNA_EMERALD = 0x16794b;
const WARNA_EMERALD_CERAH = 0x34d399;
const WARNA_AMBER = 0xe07a16;
const WARNA_AMBER_CERAH = 0xf59e0b;
const WARNA_PERAK = 0xe2e8f0;
const WARNA_SLATE = 0x1e293b;

/**
 * Membangun patung 3D Hero dengan MeshStandardMaterial ringan (tanpa
 * transmission pass ganda) sehingga GPU tetap dingin & mulus 60 FPS saat gulir.
 */
function bangunHeroPrism(group: THREE.Group, disposables: { dispose: () => void }[]) {
  const matCobalt = new THREE.MeshStandardMaterial({
    color: WARNA_COBALT,
    roughness: 0.24,
    metalness: 0.18,
  });
  const matEmerald = new THREE.MeshStandardMaterial({
    color: WARNA_EMERALD,
    roughness: 0.26,
    metalness: 0.16,
  });
  const matAmber = new THREE.MeshStandardMaterial({
    color: WARNA_AMBER,
    roughness: 0.26,
    metalness: 0.22,
  });
  const matKaca = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.12,
    metalness: 0.25,
    transparent: true,
    opacity: 0.86,
  });
  const matCincin = new THREE.MeshStandardMaterial({
    color: WARNA_COBALT_CERAH,
    roughness: 0.3,
    metalness: 0.52,
  });
  const matCincinHijau = new THREE.MeshStandardMaterial({
    color: WARNA_EMERALD_CERAH,
    roughness: 0.34,
    metalness: 0.44,
  });
  const matDasar = new THREE.MeshStandardMaterial({
    color: WARNA_PERAK,
    roughness: 0.45,
    metalness: 0.2,
    transparent: true,
    opacity: 0.72,
  });
  disposables.push(
    matCobalt,
    matEmerald,
    matAmber,
    matKaca,
    matCincin,
    matCincinHijau,
    matDasar
  );

  // Landasan cincin topografi bertingkat
  const alasRing1Geo = new THREE.TorusGeometry(1.72, 0.025, 12, 64);
  const alasRing2Geo = new THREE.TorusGeometry(1.36, 0.018, 12, 56);
  const alasDiscGeo = new THREE.CylinderGeometry(1.12, 1.24, 0.12, 36);
  disposables.push(alasRing1Geo, alasRing2Geo, alasDiscGeo);

  const alasRing1 = new THREE.Mesh(alasRing1Geo, matCincin);
  alasRing1.rotation.x = Math.PI / 2;
  alasRing1.position.y = -0.92;
  group.add(alasRing1);

  const alasRing2 = new THREE.Mesh(alasRing2Geo, matCincinHijau);
  alasRing2.rotation.x = Math.PI / 2;
  alasRing2.position.y = -0.82;
  group.add(alasRing2);

  const alasDisc = new THREE.Mesh(alasDiscGeo, matDasar);
  alasDisc.position.y = -0.96;
  group.add(alasDisc);

  // 5 Batang Statistik 3D Triwarna BPS
  const konfigurasiBatang = [
    { x: -0.92, z: 0.24, h: 0.78, mat: matCobalt },
    { x: -0.46, z: -0.2, h: 1.24, mat: matEmerald },
    { x: 0.0, z: 0.2, h: 1.72, mat: matCobalt },
    { x: 0.46, z: -0.18, h: 1.44, mat: matAmber },
    { x: 0.92, z: 0.22, h: 1.98, mat: matEmerald },
  ];

  const daftarBatang: THREE.Mesh[] = [];
  konfigurasiBatang.forEach((cfg) => {
    const geo = new THREE.BoxGeometry(0.32, cfg.h, 0.32);
    disposables.push(geo);
    const mesh = new THREE.Mesh(geo, cfg.mat);
    mesh.position.set(cfg.x, -0.85 + cfg.h / 2, cfg.z);
    mesh.userData.baseY = mesh.position.y;
    group.add(mesh);
    daftarBatang.push(mesh);
  });

  // Prisma kaca melayang di puncak
  const prismaGeo = new THREE.OctahedronGeometry(0.35, 0);
  disposables.push(prismaGeo);
  const prisma = new THREE.Mesh(prismaGeo, matKaca);
  prisma.position.set(0.02, 1.48, 0.12);
  group.add(prisma);

  // Dua cincin orbit statistik miring
  const orbit1Geo = new THREE.TorusGeometry(1.62, 0.024, 12, 72);
  const orbit2Geo = new THREE.TorusGeometry(1.94, 0.015, 12, 72);
  disposables.push(orbit1Geo, orbit2Geo);

  const orbit1 = new THREE.Mesh(orbit1Geo, matCincin);
  orbit1.rotation.set(Math.PI * 0.34, Math.PI * 0.18, 0);
  group.add(orbit1);

  const orbit2 = new THREE.Mesh(orbit2Geo, matAmber);
  orbit2.rotation.set(-Math.PI * 0.28, Math.PI * 0.42, 0.3);
  group.add(orbit2);

  // Satelit titik data mengambang
  const satelitGrup = new THREE.Group();
  const sphereGeo = new THREE.SphereGeometry(0.085, 14, 14);
  const smallSphereGeo = new THREE.SphereGeometry(0.055, 12, 12);
  disposables.push(sphereGeo, smallSphereGeo);

  const matsSatelit = [matCobalt, matEmerald, matAmber];
  for (let i = 0; i < 8; i++) {
    const sudut = (i / 8) * Math.PI * 2;
    const radius = i % 2 === 0 ? 1.62 : 1.94;
    const mesh = new THREE.Mesh(
      i % 2 === 0 ? sphereGeo : smallSphereGeo,
      matsSatelit[i % 3]
    );
    mesh.position.set(
      Math.cos(sudut) * radius,
      Math.sin(sudut * 2) * 0.52,
      Math.sin(sudut) * radius
    );
    satelitGrup.add(mesh);
  }
  group.add(satelitGrup);

  return (t: number) => {
    orbit1.rotation.z = t * 0.32;
    orbit2.rotation.z = -t * 0.24;
    satelitGrup.rotation.y = t * 0.28;
    prisma.rotation.y = t * 0.85;
    prisma.rotation.x = Math.sin(t * 0.7) * 0.28;
    prisma.position.y = 1.48 + Math.sin(t * 1.4) * 0.1;

    daftarBatang.forEach((b, idx) => {
      const base = b.userData.baseY as number;
      b.position.y = base + Math.sin(t * 1.3 + idx * 0.75) * 0.04;
    });
  };
}

/**
 * Membangun objek 3D ringan khusus sesuai 7 layanan resmi PeSTa BPS Musi Rawas.
 */
function bangunServiceEmblem(
  group: THREE.Group,
  serviceKey: KunciLayanan3D,
  disposables: { dispose: () => void }[]
) {
  const matCobalt = new THREE.MeshStandardMaterial({
    color: WARNA_COBALT,
    roughness: 0.22,
    metalness: 0.2,
  });
  const matEmerald = new THREE.MeshStandardMaterial({
    color: WARNA_EMERALD,
    roughness: 0.24,
    metalness: 0.18,
  });
  const matAmber = new THREE.MeshStandardMaterial({
    color: WARNA_AMBER,
    roughness: 0.24,
    metalness: 0.22,
  });
  const matAksen = new THREE.MeshStandardMaterial({
    color: WARNA_COBALT_CERAH,
    roughness: 0.28,
    metalness: 0.5,
  });
  const matKaca = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.15,
    metalness: 0.25,
    transparent: true,
    opacity: 0.82,
  });
  disposables.push(matCobalt, matEmerald, matAmber, matAksen, matKaca);

  if (serviceKey === "layanan-sinta") {
    const intiGeo = new THREE.IcosahedronGeometry(0.76, 1);
    const ring1Geo = new THREE.TorusGeometry(1.18, 0.045, 12, 48);
    const ring2Geo = new THREE.TorusGeometry(1.36, 0.03, 12, 48);
    disposables.push(intiGeo, ring1Geo, ring2Geo);

    const inti = new THREE.Mesh(intiGeo, matCobalt);
    const r1 = new THREE.Mesh(ring1Geo, matAksen);
    const r2 = new THREE.Mesh(ring2Geo, matAmber);
    r1.rotation.set(1.1, 0.4, 0);
    r2.rotation.set(-0.8, 0.9, 0.5);
    group.add(inti, r1, r2);
    return (t: number) => {
      inti.rotation.y = t * 0.6;
      r1.rotation.z = t * 0.8;
      r2.rotation.z = -t * 0.55;
    };
  }

  if (serviceKey === "layanan-dashboard") {
    const tinggi = [0.65, 1.05, 1.5, 1.95];
    const mats = [matCobalt, matEmerald, matAmber, matCobalt];
    const bars: THREE.Mesh[] = [];
    tinggi.forEach((h, i) => {
      const geo = new THREE.BoxGeometry(0.34, h, 0.34);
      disposables.push(geo);
      const m = new THREE.Mesh(geo, mats[i]);
      m.position.set(-0.66 + i * 0.44, -0.9 + h / 2, 0);
      m.userData.baseY = m.position.y;
      group.add(m);
      bars.push(m);
    });
    const cincinGeo = new THREE.TorusGeometry(1.3, 0.03, 12, 48);
    disposables.push(cincinGeo);
    const cincin = new THREE.Mesh(cincinGeo, matAksen);
    cincin.rotation.x = Math.PI / 2.2;
    cincin.position.y = -0.82;
    group.add(cincin);
    return (t: number) => {
      bars.forEach((b, i) => {
        b.position.y = (b.userData.baseY as number) + Math.sin(t * 1.8 + i * 0.8) * 0.07;
      });
      cincin.rotation.z = t * 0.45;
    };
  }

  if (serviceKey === "layanan-data-statistik") {
    const lempeng: THREE.Mesh[] = [];
    const mats = [matEmerald, matCobalt, matKaca];
    for (let i = 0; i < 3; i++) {
      const geo = new THREE.BoxGeometry(1.35 - i * 0.14, 0.16, 1.05 - i * 0.1);
      disposables.push(geo);
      const m = new THREE.Mesh(geo, mats[i]);
      m.position.y = -0.5 + i * 0.48;
      m.rotation.y = i * 0.24;
      m.userData.baseY = m.position.y;
      group.add(m);
      lempeng.push(m);
    }
    return (t: number) => {
      lempeng.forEach((l, i) => {
        l.position.y = (l.userData.baseY as number) + Math.sin(t * 1.4 + i) * 0.06;
        l.rotation.y = i * 0.24 + Math.sin(t * 0.6 + i) * 0.25;
      });
    };
  }

  if (serviceKey === "layanan-romantik") {
    const octaGeo = new THREE.OctahedronGeometry(0.82, 0);
    const ringGeo = new THREE.TorusGeometry(1.22, 0.055, 12, 48);
    disposables.push(octaGeo, ringGeo);
    const octa = new THREE.Mesh(octaGeo, matCobalt);
    const ring = new THREE.Mesh(ringGeo, matAmber);
    ring.rotation.x = Math.PI * 0.35;
    group.add(octa, ring);
    return (t: number) => {
      octa.rotation.y = t * 0.7;
      ring.rotation.z = -t * 0.5;
    };
  }

  if (serviceKey === "layanan-skd") {
    const dodecaGeo = new THREE.DodecahedronGeometry(0.84, 0);
    const ringGeo = new THREE.TorusGeometry(1.25, 0.04, 12, 48);
    disposables.push(dodecaGeo, ringGeo);
    const dodeca = new THREE.Mesh(dodecaGeo, matEmerald);
    const ring = new THREE.Mesh(ringGeo, matKaca);
    ring.rotation.y = 0.6;
    group.add(dodeca, ring);
    return (t: number) => {
      dodeca.rotation.y = t * 0.55;
      dodeca.rotation.x = Math.sin(t * 0.5) * 0.3;
      ring.rotation.x = t * 0.4;
    };
  }

  if (serviceKey === "layanan-silastik") {
    const globeGeo = new THREE.SphereGeometry(0.76, 18, 18);
    const lat1Geo = new THREE.TorusGeometry(1.06, 0.03, 12, 48);
    const lat2Geo = new THREE.TorusGeometry(1.06, 0.03, 12, 48);
    const pinGeo = new THREE.ConeGeometry(0.14, 0.36, 12);
    disposables.push(globeGeo, lat1Geo, lat2Geo, pinGeo);

    const globe = new THREE.Mesh(globeGeo, matAmber);
    const lat1 = new THREE.Mesh(lat1Geo, matCobalt);
    const lat2 = new THREE.Mesh(lat2Geo, matEmerald);
    lat1.rotation.x = Math.PI / 2;
    lat2.rotation.y = Math.PI / 3;

    const pin = new THREE.Mesh(pinGeo, matCobalt);
    pin.position.set(0, 1.15, 0);
    pin.rotation.x = Math.PI;
    group.add(globe, lat1, lat2, pin);

    return (t: number) => {
      globe.rotation.y = t * 0.5;
      lat1.rotation.z = t * 0.35;
      lat2.rotation.x = t * 0.45;
      pin.position.y = 1.12 + Math.sin(t * 2) * 0.08;
    };
  }

  const knotGeo = new THREE.TorusKnotGeometry(0.62, 0.19, 60, 12, 2, 3);
  disposables.push(knotGeo);
  const knot = new THREE.Mesh(knotGeo, matAmber);
  group.add(knot);
  return (t: number) => {
    knot.rotation.y = t * 0.55;
    knot.rotation.x = t * 0.25;
  };
}

/**
 * Objek 3D untuk bab FAQ: cincin dialog konsentris + inti kristal biru.
 */
function bangunFaqOrb(group: THREE.Group, disposables: { dispose: () => void }[]) {
  const matCobalt = new THREE.MeshStandardMaterial({
    color: WARNA_COBALT,
    roughness: 0.2,
    metalness: 0.22,
  });
  const matEmerald = new THREE.MeshStandardMaterial({
    color: WARNA_EMERALD_CERAH,
    roughness: 0.3,
    metalness: 0.45,
  });
  const matAmber = new THREE.MeshStandardMaterial({
    color: WARNA_AMBER_CERAH,
    roughness: 0.28,
    metalness: 0.4,
  });
  const matSlate = new THREE.MeshStandardMaterial({
    color: WARNA_SLATE,
    roughness: 0.35,
    metalness: 0.5,
  });
  disposables.push(matCobalt, matEmerald, matAmber, matSlate);

  const intiGeo = new THREE.IcosahedronGeometry(0.68, 0);
  const ring1Geo = new THREE.TorusGeometry(1.12, 0.04, 12, 52);
  const ring2Geo = new THREE.TorusGeometry(1.42, 0.025, 12, 52);
  const dotGeo = new THREE.SphereGeometry(0.11, 14, 14);
  disposables.push(intiGeo, ring1Geo, ring2Geo, dotGeo);

  const inti = new THREE.Mesh(intiGeo, matCobalt);
  const ring1 = new THREE.Mesh(ring1Geo, matEmerald);
  const ring2 = new THREE.Mesh(ring2Geo, matAmber);
  const dot = new THREE.Mesh(dotGeo, matAmber);
  dot.position.set(1.12, 0, 0);
  ring1.add(dot);

  ring1.rotation.set(0.6, 0.3, 0);
  ring2.rotation.set(-0.7, 0.5, 0.4);
  group.add(inti, ring1, ring2);

  return (t: number) => {
    inti.rotation.y = t * 0.55;
    inti.rotation.x = Math.sin(t * 0.6) * 0.25;
    ring1.rotation.z = t * 0.65;
    ring2.rotation.z = -t * 0.42;
  };
}

/**
 * Panggung 3D Three.js ringan berlatar 100% transparan (tanpa kotak/bingkai),
 * mendukung drag-to-spin, respon kursor & gulir tanpa React re-render,
 * pembersihan GPU tuntas, serta jeda otomatis saat di luar layar atau a11y-diam.
 */
export default function Pesta3DCanvas({
  mode,
  serviceKey = "layanan-dashboard",
  scrollProgressMotion,
  interaktif = true,
  denyutTrigger = 0,
  className = "",
}: Pesta3DCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const kurangiGerak = useKurangiGerak();
  const scrollMotionRef = useRef<MotionValue<number> | undefined>(scrollProgressMotion);
  const denyutRef = useRef(0);

  useEffect(() => {
    scrollMotionRef.current = scrollProgressMotion;
  }, [scrollProgressMotion]);

  useEffect(() => {
    if (denyutTrigger > 0) {
      denyutRef.current = 1;
    }
  }, [denyutTrigger]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    // Batasi DPR ke 1.5 agar tetap tajam sekaligus hemat beban GPU saat gulir
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    const canvas = renderer.domElement;
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.display = "block";
    container.innerHTML = "";
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
    camera.position.set(0, 0.62, mode === "hero-prism" ? 6.4 : 4.25);

    const ambLight = new THREE.AmbientLight(0xffffff, 1.45);
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(4.5, 6.5, 5.5);
    const rimCobalt = new THREE.DirectionalLight(0x60a5fa, 1.3);
    rimCobalt.position.set(-5, 2, -4);
    const fillAmber = new THREE.PointLight(0xfbbf24, 1.15, 14);
    fillAmber.position.set(3.5, -2.5, 3);
    scene.add(ambLight, keyLight, rimCobalt, fillAmber);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    const disposables: { dispose: () => void }[] = [];
    const updateModel =
      mode === "hero-prism"
        ? bangunHeroPrism(rootGroup, disposables)
        : mode === "service-emblem"
        ? bangunServiceEmblem(rootGroup, serviceKey, disposables)
        : bangunFaqOrb(rootGroup, disposables);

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

    let terlihat = true;
    let rafId = 0;
    let waktuTotal = 0;
    let prevNow = performance.now();

    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let dragRotY = 0;
    let dragRotX = 0;
    let targetPtrX = 0;
    let targetPtrY = 0;
    let ptrX = 0;
    let ptrY = 0;

    const onPointerDown = (e: PointerEvent) => {
      if (!interaktif) return;
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      canvas.setPointerCapture(e.pointerId);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!terlihat) return;
      const rect = container.getBoundingClientRect();
      targetPtrX = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
      targetPtrY = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
      if (dragging) {
        dragRotY += (e.clientX - lastX) * 0.0085;
        dragRotX += (e.clientY - lastY) * 0.0065;
        dragRotX = Math.max(-0.65, Math.min(0.65, dragRotX));
        lastX = e.clientX;
        lastY = e.clientY;
      }
    };
    const onPointerUp = () => {
      dragging = false;
    };

    if (interaktif) {
      canvas.addEventListener("pointerdown", onPointerDown);
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      window.addEventListener("pointerup", onPointerUp);
    }

    const renderFrame = (now: number) => {
      rafId = 0;
      if (!terlihat || document.hidden || !renderer) return;

      // Normalisasi delta-time (clamped) agar kecepatan rotasi 3D identik di 60Hz, 120Hz, & 144Hz+
      const dt = Math.min(Math.max((now - prevNow) / 1000, 0), 0.05);
      prevNow = now;
      if (!kurangiGerak) {
        waktuTotal += dt;
      }

      const t = kurangiGerak ? 0.6 : waktuTotal;
      const damp = 1 - Math.exp(-8 * dt);
      ptrX += (targetPtrX - ptrX) * damp;
      ptrY += (targetPtrY - ptrY) * damp;

      if (denyutRef.current > 0.005) {
        denyutRef.current *= Math.exp(-6 * dt);
      } else {
        denyutRef.current = 0;
      }

      const scr = scrollMotionRef.current ? scrollMotionRef.current.get() : 0;
      const skalaDenyut = 1 + denyutRef.current * 0.14;
      rootGroup.scale.setScalar(skalaDenyut);
      rootGroup.rotation.y =
        0.48 + (kurangiGerak ? 0 : t * 0.22) + dragRotY + ptrX * 0.28 + scr * 0.9;
      rootGroup.rotation.x = 0.2 + dragRotX + ptrY * 0.16 + scr * 0.32;
      rootGroup.position.y = kurangiGerak ? 0 : Math.sin(t * 1.1) * 0.07;

      updateModel(t);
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
      { rootMargin: "100px", threshold: 0.01 }
    );
    io.observe(container);

    const onVisibility = () => {
      if (!document.hidden && terlihat) mulaiLoop();
    };
    document.addEventListener("visibilitychange", onVisibility);

    mulaiLoop();

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      if (interaktif) {
        canvas.removeEventListener("pointerdown", onPointerDown);
        window.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("pointerup", onPointerUp);
      }
      disposables.forEach((d) => d.dispose());
      renderer?.dispose();
      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
    };
  }, [interaktif, kurangiGerak, mode, serviceKey]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`w-full h-full select-none ${
        interaktif ? "cursor-grab active:cursor-grabbing" : "pointer-events-none"
      } ${className}`}
    />
  );
}
