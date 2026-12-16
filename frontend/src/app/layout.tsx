import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import "./hikerbest-ui.css";
import "./hikerbest-panel.css";
import { AuthProvider } from "@/lib/auth";
import IntroLoader from "@/components/IntroLoader";
import LiquidFilter from "@/components/LiquidFilter";
import PublicChrome from "@/components/PublicChrome";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: { default: "HikerBest | Jelajahi Puncak Jawa Barat", template: "%s | HikerBest" },
  description: "Booking pendakian, cuaca BMKG, peta gunung, ulasan pendaki, dan sertifikat digital untuk gunung-gunung Jawa Barat.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0b3b2e",
};

/** Dijalankan sebelum render: terapkan tema tersimpan dan sembunyikan intro bila sudah pernah tampil (tanpa kedip). */
const BOOT = `try{var t=localStorage.getItem("hb_theme");if(t!=="dark"&&t!=="fullcolor")t="light";var r=document.documentElement;r.setAttribute("data-hb-theme",t);r.setAttribute("data-theme",t==="dark"?"dark":"light");if(sessionStorage.getItem("hb_intro")==="1")r.setAttribute("data-hb-seen","1")}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" data-theme="light" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: BOOT }} /></head>
      <body className={`${jakarta.className} flex min-h-screen flex-col bg-slate-50 text-slate-900`}>
        <LiquidFilter />
        <AuthProvider>
          <IntroLoader />
          <PublicChrome>{children}</PublicChrome>
        </AuthProvider>
      </body>
    </html>
  );
}