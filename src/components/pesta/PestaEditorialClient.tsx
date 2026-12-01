"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { domAnimation, LazyMotion } from "framer-motion";
import type { KontenLanding } from "@/components/HomeClient";
import NavbarEditorial from "@/components/pesta/NavbarEditorial";
import HeroEditorial, {
  type SorotanIndikatorHero,
} from "@/components/pesta/HeroEditorial";
import FooterEditorial from "@/components/pesta/FooterEditorial";
import SmoothScrollProvider from "@/components/pesta/SmoothScrollProvider";
import type { IndikatorSintaRingkas } from "@/lib/sinta-ui/panduan-ruang";
import {
  FloatingChapterRail,
  StickyCurtainTrack,
} from "@/components/pesta/KineticMotionPrimitives";

// Section di bawah layar tetap SSR untuk SEO & pembaca layar, dengan chunk JS terpisah.
const InklusiInteraktifChapter = dynamic(
  () => import("@/components/pesta/InklusiInteraktifChapter")
);
const LayananScrollytelling = dynamic(
  () => import("@/components/pesta/LayananScrollytelling")
);
const IntegrasiNasionalChapter = dynamic(
  () => import("@/components/pesta/IntegrasiNasionalChapter")
);
const VidconKineticChapter = dynamic(
  () => import("@/components/pesta/VidconKineticChapter")
);
const InovasiEkosistemChapter = dynamic(
  () => import("@/components/pesta/InovasiEkosistemChapter")
);
const NolRupiahSuaraChapter = dynamic(
  () => import("@/components/pesta/NolRupiahSuaraChapter")
);
const FaqKontakChapter = dynamic(
  () => import("@/components/pesta/FaqKontakChapter")
);

// Modal & widget aksesibilitas hanya dimuat di sisi klien saat dibutuhkan.
const VidconModal = dynamic(() => import("@/components/modals/VidconModal"), {
  ssr: false,
});
const PengaduanModal = dynamic(
  () => import("@/components/modals/PengaduanModal"),
  { ssr: false }
);
const PermintaanDataModal = dynamic(
  () => import("@/components/modals/PermintaanDataModal"),
  { ssr: false }
);
const AccessibilityWidget = dynamic(
  () => import("@/components/AccessibilityWidget"),
  { ssr: false }
);
const FloatingSintaWidget = dynamic(
  () => import("@/components/sinta/FloatingSintaWidget"),
  { ssr: false }
);

export interface KontenPestaEditorial extends KontenLanding {
  sorotanIndikator: SorotanIndikatorHero[];
  katalogIndikator?: IndikatorSintaRingkas[];
}

export default function PestaEditorialClient({
  konten,
}: {
  konten: KontenPestaEditorial;
}) {
  const [vidconOpen, setVidconOpen] = useState(false);
  const [pengaduanOpen, setPengaduanOpen] = useState(false);
  const [permintaanDataOpen, setPermintaanDataOpen] = useState(false);

  const [babAktif, setBabAktif] = useState("hero");
  const [temaAktif, setTemaAktif] = useState<"terang" | "gelap">("terang");

  // Sinkronkan polaritas Navbar & Rel Seksi dengan seksi yang melintas di bagian atas layar
  useEffect(() => {
    let antri = 0;

    const perbaruiSeksiAktif = () => {
      antri = 0;
      const elemenSeksi = Array.from(
        document.querySelectorAll<HTMLElement>("[data-pesta-chapter]")
      );
      if (elemenSeksi.length === 0) return;

      const titikBaca = 160;
      let terpilih: HTMLElement = elemenSeksi[0];
      for (const el of elemenSeksi) {
        const kotak = el.getBoundingClientRect();
        if (kotak.top <= titikBaca && kotak.bottom > titikBaca) {
          terpilih = el;
          break;
        }
        if (kotak.top <= titikBaca) {
          terpilih = el;
        }
      }

      const id = terpilih.dataset.pestaChapter;
      const tema = terpilih.dataset.pestaTema;
      if (id) setBabAktif(id);
      if (tema === "gelap" || tema === "terang") setTemaAktif(tema);
    };

    const jadwalkan = () => {
      if (!antri) {
        antri = window.requestAnimationFrame(perbaruiSeksiAktif);
      }
    };

    perbaruiSeksiAktif();
    const tunda = window.setTimeout(perbaruiSeksiAktif, 220);
    window.addEventListener("scroll", jadwalkan, { passive: true });
    window.addEventListener("resize", jadwalkan, { passive: true });
    window.addEventListener("hashchange", jadwalkan);

    return () => {
      window.clearTimeout(tunda);
      if (antri) window.cancelAnimationFrame(antri);
      window.removeEventListener("scroll", jadwalkan);
      window.removeEventListener("resize", jadwalkan);
      window.removeEventListener("hashchange", jadwalkan);
    };
  }, []);

  const { pengaturan } = konten;
  const tampilFaqAktif = konten.tampilFaq && konten.faq.length > 0;
  const adaModalTerbuka = vidconOpen || pengaduanOpen || permintaanDataOpen;

  const daftarSeksiRail = [
    { id: "hero", label: "Beranda" },
    ...(konten.tampilInklusi ? [{ id: "inklusi", label: "Inklusif" }] : []),
    { id: "layanan", label: "Layanan" },
    { id: "integrasi", label: "Integrasi" },
    { id: "vidcon", label: "ViDCon" },
    { id: "layanan-khusus", label: "Inovasi" },
    { id: "nol-rupiah", label: "Nol Rupiah" },
    ...(tampilFaqAktif ? [{ id: "faq", label: "FAQ" }] : []),
    { id: "kontak", label: "Kontak" },
  ];

  const layananUtamaNode = (
    <LayananScrollytelling
      onOpenPengaduan={() => setPengaduanOpen(true)}
      onOpenPermintaanData={() => setPermintaanDataOpen(true)}
      tampilSinta={konten.tampilSinta}
      tampilDashboard={konten.tampilDashboard}
      tahunSkd={konten.tahunSkd}
    />
  );

  return (
    <SmoothScrollProvider terkunci={adaModalTerbuka}>
      <LazyMotion features={domAnimation} strict>
        <NavbarEditorial
          tampilFaq={tampilFaqAktif}
          babAktif={babAktif}
          temaAktif={temaAktif}
          onOpenVidcon={() => setVidconOpen(true)}
        />

        <FloatingChapterRail
          daftarBab={daftarSeksiRail}
          babAktif={babAktif}
          temaAktif={temaAktif}
        />

        <main className="flex-grow">
          <HeroEditorial
            onOpenVidcon={() => setVidconOpen(true)}
            onOpenPermintaanData={() => setPermintaanDataOpen(true)}
            onOpenPengaduan={() => setPengaduanOpen(true)}
            tampilSinta={konten.tampilSinta}
            tampilDashboard={konten.tampilDashboard}
            sorotanIndikator={konten.sorotanIndikator}
          />

          {/* Pelayanan Ramah Semua Kalangan tepat di bawah "Pilih Jalur Kebutuhan Anda",
              dengan transisi Sticky Curtain Cover (Over-the-Top) menuju Layanan Utama */}
          {konten.tampilInklusi ? (
            <StickyCurtainTrack
              atas={
                <InklusiInteraktifChapter
                  onOpenVidcon={() => setVidconOpen(true)}
                />
              }
              bawah={layananUtamaNode}
              latarAtas="#eef3ee"
              latarBawah="#f6f6f2"
            />
          ) : (
            layananUtamaNode
          )}

          <IntegrasiNasionalChapter />

          <VidconKineticChapter onOpenVidcon={() => setVidconOpen(true)} />

          <InovasiEkosistemChapter />

          <NolRupiahSuaraChapter
            tampilTestimoni={konten.tampilTestimoni}
            testimoni={konten.testimoni}
            latarSebelumnya="#141f2e"
          />

          <FaqKontakChapter
            tampilFaq={konten.tampilFaq}
            faq={konten.faq}
            onOpenPengaduan={() => setPengaduanOpen(true)}
            onOpenVidcon={() => setVidconOpen(true)}
            onOpenPermintaanData={() => setPermintaanDataOpen(true)}
            tampilSinta={konten.tampilSinta}
            pengaturan={pengaturan}
            tampilPeta={konten.tampilPeta}
            googleMapsKey={konten.googleMapsKey}
          />
        </main>

        <AccessibilityWidget />
        <FloatingSintaWidget
          katalogIndikator={konten.katalogIndikator ?? []}
          tampilDashboard={konten.tampilDashboard}
          tampilSinta={konten.tampilSinta}
          tahunSkd={konten.tahunSkd}
          pengaturan={{
            jamLayanan: pengaturan["kontak.jam_layanan"],
            alamat: pengaturan["kontak.alamat"],
            email: pengaturan["kontak.email"],
            telepon: pengaturan["kontak.telepon"],
          }}
          onOpenVidcon={() => setVidconOpen(true)}
          onOpenPermintaanData={() => setPermintaanDataOpen(true)}
          onOpenPengaduan={() => setPengaduanOpen(true)}
        />
        <FooterEditorial
          tampilDashboard={konten.tampilDashboard}
          tampilFaq={tampilFaqAktif}
          pengaturan={pengaturan}
          onOpenVidcon={() => setVidconOpen(true)}
        />
      </LazyMotion>

      {/* Modal tetap di luar LazyMotion strict karena memakai motion.div */}
      {vidconOpen && (
        <VidconModal isOpen onClose={() => setVidconOpen(false)} />
      )}
      {permintaanDataOpen && (
        <PermintaanDataModal
          isOpen
          onClose={() => setPermintaanDataOpen(false)}
        />
      )}
      {pengaduanOpen && (
        <PengaduanModal
          isOpen
          onClose={() => setPengaduanOpen(false)}
          istilah={{
            tab: pengaturan["istilah.aduan_tab"],
            sukses: pengaturan["istilah.aduan_sukses"],
          }}
        />
      )}
    </SmoothScrollProvider>
  );
}
