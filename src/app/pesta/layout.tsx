import type { Metadata } from "next";
import { JetBrains_Mono, Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import { SITE_DESCRIPTION } from "@/lib/site-identity";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-pesta-sans",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-pesta-serif",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-pesta-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "PeSTa | Pelayanan Statistik Digital BPS Kabupaten Musi Rawas",
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/pesta" },
};

/**
 * Layout khusus route /pesta — tipografi Plus Jakarta Sans + Playfair Display
 * yang proporsional, anggun, dan sepenuhnya terisolasi dari beranda lama (/).
 */
export default function PestaEditorialLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div
      className={`${jakarta.variable} ${playfair.variable} ${jetbrains.variable} pesta-editorial min-h-screen flex flex-col selection:bg-[#0054a6] selection:text-white`}
    >
      {children}
    </div>
  );
}
