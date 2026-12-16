"use client";

import { useSyncExternalStore } from "react";
import { Clock } from "lucide-react";

const subscribe = (cb: () => void) => {
  const id = window.setInterval(cb, 1000);
  return () => window.clearInterval(id);
};
const snapshot = () => Math.floor(Date.now() / 1000);

const TIME = new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit", hour12: false });
const DATE = new Intl.DateTimeFormat("id-ID", { weekday: "short", day: "numeric", month: "short" });

/** Nama zona dari jam perangkat: WIB, WITA, WIT, selain itu GMT+x. */
function zoneLabel(d: Date): string {
  const off = -d.getTimezoneOffset();
  if (off === 420) return "WIB";
  if (off === 480) return "WITA";
  if (off === 540) return "WIT";
  const h = off / 60;
  return `GMT${h >= 0 ? "+" : ""}${Number.isInteger(h) ? h : h.toFixed(1)}`;
}

/** Jam realtime mengikuti waktu setempat perangkat. Server merender placeholder agar tidak mismatch. */
export default function LiveClock({ compact = false, className = "" }: { compact?: boolean; className?: string }) {
  const sec = useSyncExternalStore(subscribe, snapshot, () => 0);
  const d = sec ? new Date(sec * 1000) : null;
  const ss = d ? String(d.getSeconds()).padStart(2, "0") : "--";

  return (
    <div className={`hb-glass-chip inline-flex items-center gap-2 px-3 py-2 text-sm font-bold ${className}`} aria-live="off" suppressHydrationWarning>
      <Clock className="h-4 w-4 shrink-0 opacity-90" />
      <span className="tabular-nums" suppressHydrationWarning>
        {d ? TIME.format(d) : "--.--"}
        <span className="ml-0.5 text-[11px] font-semibold opacity-70">:{ss}</span>
      </span>
      {!compact && <span className="hidden opacity-60 sm:inline">|</span>}
      {!compact && <span className="hidden whitespace-nowrap sm:inline" suppressHydrationWarning>{d ? `${DATE.format(d)} ${zoneLabel(d)}` : "memuat"}</span>}
      {compact && d && <span className="text-[10px] font-bold opacity-70">{zoneLabel(d)}</span>}
    </div>
  );
}