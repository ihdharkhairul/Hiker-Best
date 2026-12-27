import type { Metadata, Viewport } from "next";
import { Montserrat, Outfit } from "next/font/google";
import "./globals.css";
import "./hikerbest-tokens.css";
import "./hikerbest-ui.css";
import "./hikerbest-panel.css";
import { AuthProvider } from "@/lib/auth";
import { AuthPanelProvider } from "@/components/auth/AuthPanel";
import IntroLoader from "@/components/IntroLoader";
import MotionController from "@/components/motion/MotionController";
import { FeedbackProvider } from "@/components/ui/Feedback";
import NetworkStatus from "@/components/ui/NetworkStatus";
import LiquidFilter from "@/components/LiquidFilter";
import PublicChrome from "@/components/PublicChrome";

/**
 * Huruf (Google Fonts, variable):
 * - Outfit: font utama seluruh UI (teks, tombol, form, angka) agar modern dan konsisten.
 * - Montserrat: khusus judul display (h1-h3, .hb-display) untuk kesan megah, kokoh, dan eksploratif.
 */
const outfit = Outfit({ subsets: ["latin", "latin-ext"], display: "swap", variable: "--font-hb-sans" });
const montserrat = Montserrat({ subsets: ["latin", "latin-ext"], display: "swap", variable: "--font-hb-display" });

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
      <body className={`${outfit.className} ${outfit.variable} ${montserrat.variable} flex min-h-screen flex-col`}>
        <LiquidFilter />
        <AuthProvider>
          <FeedbackProvider>
            <IntroLoader />
            <NetworkStatus />
            <MotionController />
            <AuthPanelProvider>
              <PublicChrome>{children}</PublicChrome>
            </AuthPanelProvider>
          </FeedbackProvider>
        </AuthProvider>
      </body>
    </html>
  );
}