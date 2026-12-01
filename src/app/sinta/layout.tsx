import { JetBrains_Mono, Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";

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

/**
 * Layout khusus route /sinta — mewarisi tipografi editorial Plus Jakarta Sans,
 * Playfair Display, JetBrains Mono, serta Fluid Viewport Scaling (.pesta-editorial)
 * secara terisolasi tanpa mempengaruhi beranda lama (/) maupun halaman admin.
 */
export default function SintaEditorialLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div
      className={`${jakarta.variable} ${playfair.variable} ${jetbrains.variable} pesta-editorial min-h-[100dvh] flex flex-col selection:bg-[#0054a6] selection:text-white`}
    >
      {children}
    </div>
  );
}
