"use client";

import dynamic from "next/dynamic";
import type { Pesta3DCanvasProps } from "@/components/pesta/Pesta3DCanvas";

// Muat Three.js secara lazy khusus di sisi klien /pesta (0 KB di beranda /)
const Pesta3DCanvasLazy = dynamic(
  () => import("@/components/pesta/Pesta3DCanvas"),
  {
    ssr: false,
    loading: () => (
      <div
        aria-hidden="true"
        className="w-full h-full flex items-center justify-center"
      >
        <div className="w-28 h-28 rounded-full border-2 border-dashed border-[#0054a6]/25 animate-spin" />
      </div>
    ),
  }
);

export default function Pesta3DStage(props: Pesta3DCanvasProps) {
  return <Pesta3DCanvasLazy {...props} />;
}
