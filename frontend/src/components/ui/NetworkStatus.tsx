"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CheckCircle2, RefreshCw, ServerCrash, WifiOff, X } from "lucide-react";
import type { NetSignal } from "@/lib/api";

type Alert = "offline" | "server" | "back" | null;

/**
 * Indikator jaringan global, dipasang sekali di layout:
 * - garis loading di atas layar + kapsul "Memuat..." saat permintaan API berjalan lama (jaringan lambat);
 * - alert saat perangkat offline atau server tidak bisa dihubungi, dan "Koneksi pulih" saat kembali.
 * Hanya mendengarkan sinyal dari api() dan event online/offline browser; tidak mengubah alur data.
 */
export default function NetworkStatus() {
  const reduce = useReducedMotion();
  const [pending, setPending] = useState(0);
  const [slow, setSlow] = useState(false);
  const [alert, setAlert] = useState<Alert>(null);
  const [dismissed, setDismissed] = useState(false);
  const alertRef = useRef<Alert>(null);
  const backTimer = useRef<number | undefined>(undefined);

  const show = (a: Alert) => {
    window.clearTimeout(backTimer.current);
    alertRef.current = a;
    setAlert(a);
    setDismissed(false);
    if (a === "back") backTimer.current = window.setTimeout(() => { alertRef.current = null; setAlert(null); }, 3200);
  };

  useEffect(() => {
    const onNet = (e: Event) => {
      const t = (e as CustomEvent<NetSignal>).detail;
      if (t === "start") setPending((n) => n + 1);
      else if (t === "end") setPending((n) => Math.max(0, n - 1));
      else if (t === "unreachable") { if (alertRef.current !== "offline") show(navigator.onLine ? "server" : "offline"); }
      else if (t === "reachable" && (alertRef.current === "server" || alertRef.current === "offline")) show("back");
    };
    const onOffline = () => show("offline");
    const onOnline = () => show("back");
    window.addEventListener("hb-net", onNet);
    window.addEventListener("offline", onOffline);
    window.addEventListener("online", onOnline);
    const first = window.setTimeout(() => { if (!navigator.onLine) show("offline"); }, 0);
    return () => {
      window.removeEventListener("hb-net", onNet);
      window.removeEventListener("offline", onOffline);
      window.removeEventListener("online", onOnline);
      window.clearTimeout(backTimer.current);
      window.clearTimeout(first);
    };
  }, []);

  // Kapsul "Memuat..." baru muncul bila permintaan lebih dari 0,7 detik, supaya tidak berkedip di jaringan cepat.
  useEffect(() => {
    const id = window.setTimeout(() => setSlow(pending > 0), pending > 0 ? 700 : 0);
    return () => window.clearTimeout(id);
  }, [pending]);

  const busy = pending > 0;
  const info = alert === "offline"
    ? { Icon: WifiOff, cls: "is-offline", title: "Kamu sedang offline", text: "Periksa Wi-Fi atau data seluler. Setelah tersambung, tekan Muat ulang." }
    : alert === "server"
      ? { Icon: ServerCrash, cls: "is-server", title: "Server tidak bisa dihubungi", text: "Jaringan lambat atau server sedang gangguan. Coba lagi sebentar lagi." }
      : alert === "back"
        ? { Icon: CheckCircle2, cls: "is-back", title: "Koneksi pulih", text: "Kamu kembali online." }
        : null;

  return (
    <>
      {/* Garis loading di atas layar */}
      <div aria-hidden className={`hb-net-bar ${busy ? "is-busy" : ""} ${reduce ? "is-static" : ""}`}><span /></div>

      {/* Kapsul memuat untuk jaringan lambat */}
      <AnimatePresence>
        {slow && (
          <motion.div
            role="status" aria-live="polite"
            initial={{ opacity: 0, y: -10, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: reduce ? 0 : 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="hb-net-pill"
          >
            <span className="hb-net-spinner" aria-hidden />
            <span>Memuat data...</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Alert koneksi */}
      <AnimatePresence>
        {info && !dismissed && (
          <motion.div
            key={alert}
            role={alert === "back" ? "status" : "alert"}
            initial={{ opacity: 0, y: 24, filter: "blur(6px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0, y: 16, filter: "blur(4px)" }}
            transition={{ duration: reduce ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] }}
            className={`hb-net-alert ${info.cls}`}
          >
            <span className="hb-net-alert-icon"><info.Icon className="h-5 w-5" aria-hidden /></span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-extrabold">{info.title}</p>
              <p className="mt-0.5 text-xs leading-relaxed opacity-90">{info.text}</p>
            </div>
            {alert !== "back" && (
              <button type="button" onClick={() => window.location.reload()} className="hb-net-alert-btn" aria-label="Muat ulang halaman">
                <RefreshCw className="h-4 w-4" aria-hidden /><span className="hidden sm:inline">Muat ulang</span>
              </button>
            )}
            <button type="button" onClick={() => setDismissed(true)} className="hb-net-alert-x" aria-label="Tutup pemberitahuan koneksi">
              <X className="h-4 w-4" aria-hidden />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
