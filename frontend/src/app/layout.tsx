import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import "./globals.css";
import "./hikerbest-tokens.css";
import "./hikerbest-ui.css";
import "./hikerbest-panel.css";
import { AuthProvider } from "@/lib/auth";
import IntroLoader from "@/components/IntroLoader";
import MotionController from "@/components/motion/MotionController";
import { FeedbackProvider } from "@/components/ui/Feedback";
import LiquidFilter from "@/components/LiquidFilter";
import PublicChrome from "@/components/PublicChrome";

/**
 * Satu keluarga huruf untuk seluruh web: Archivo (Google Fonts, variable).
 * Sumbu lebar (wdth 62-125) dipakai agar judul terasa kokoh seperti papan penunjuk jalur,
 * sedangkan teks isi tetap lebar normal agar mudah dibaca. Angka memakai tabular-nums.
 */
const archivo = Archivo({ subsets: ["latin", "latin-ext"], axes: ["wdth"], display: "swap", variable: "--font-hb-sans" });

export const metadata: Metadata = {
  title: { default: "HikerBest | Jelajahi Puncak Jawa Barat", template: "%s | HikerBest" },
  description: "Booking pendakian, cuaca BMKG, peta gunung, ulasan pendaki, dan sertifikat digital untuk gunung-gunung Jawa Barat.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#1F4D3A",
};

/** Dijalankan sebelum render: terapkan tema tersimpan dan sembunyikan intro bila sudah pernah tampil (tanpa kedip). */
const BOOT = `try{var t=localStorage.getItem("hb_theme");if(t!=="dark"&&t!=="fullcolor")t="light";var r=document.documentElement;r.setAttribute("data-hb-theme",t);r.setAttribute("data-theme",t==="dark"?"dark":"light");var ss="";try{ss=sessionStorage.getItem("hb_intro")||""}catch(e){}if(ss==="1"||/^[/](user|admin)([/]|$)/.test(location.pathname))r.setAttribute("data-hb-seen","1");if(!window.matchMedia("(prefers-reduced-motion: reduce)").matches)r.setAttribute("data-hb-motion","1")}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" data-theme="light" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: BOOT }} /></head>
      <body className={`${archivo.className} ${archivo.variable} flex min-h-screen flex-col`}>
        <LiquidFilter />
        <AuthProvider>
          <FeedbackProvider>
            <IntroLoader />
            <MotionController />
            <PublicChrome>{children}</PublicChrome>
          </FeedbackProvider>
        </AuthProvider>
      </body>
    </html>
  );
}