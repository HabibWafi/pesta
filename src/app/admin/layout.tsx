import { JetBrains_Mono, Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import AdminShell from "@/components/admin/AdminShell";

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
 * Layout root `/admin` — memuat tipografi editorial resmi PeSTa 2.0
 * (Plus Jakarta Sans, Playfair Display, JetBrains Mono) agar `/admin/login`
 * dan seluruh halaman panel admin tampil serasi, rapi, dan kontras tinggi.
 */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      className={`${jakarta.variable} ${playfair.variable} ${jetbrains.variable} pesta-editorial min-h-screen`}
    >
      <AdminShell>{children}</AdminShell>
    </div>
  );
}
