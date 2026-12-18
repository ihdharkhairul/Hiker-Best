"use client";

import { useSyncExternalStore } from "react";
import { Clock } from "lucide-react";

const subscribe = (cb: () => void) => {
  const id = window.setInterval(cb, 1000);
  return () => window.clearInterval(id);
};
const snapshot = () => Math.floor(Date.now() / 1000);

const TZ = "Asia/Jakarta";
const TIME = new Intl.DateTimeFormat("id-ID", { timeZone: TZ, hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
const DATE = new Intl.DateTimeFormat("id-ID", { timeZone: TZ, weekday: "short", day: "numeric", month: "short" });

/** Jam digital zona Asia/Jakarta (WIB), diperbarui tiap detik. Server merender placeholder agar tidak mismatch. */
export default function LiveClock({ className = "" }: { className?: string }) {
  const sec = useSyncExternalStore(subscribe, snapshot, () => 0);
  const d = sec ? new Date(sec * 1000) : null;

  return (
    <div className={`hb-bar-chip h-10 shrink-0 gap-2 px-2.5 sm:gap-2.5 sm:px-3.5 ${className}`} role="timer" aria-label={d ? `${TIME.format(d)} WIB` : "Jam"} suppressHydrationWarning>
      <Clock className="hb-mute h-[18px] w-[18px] shrink-0" aria-hidden />
      <span className="hb-clock-time text-[13px] font-extrabold leading-none sm:text-[15px]" suppressHydrationWarning>{d ? TIME.format(d) : "--.--.--"}</span>
      <span className="rounded-[var(--hb-r-sm)] bg-[var(--hb-forest)] px-1.5 py-0.5 text-[10px] font-extrabold leading-none text-[var(--hb-surface)]">WIB</span>
      <span className="hb-mute hidden border-l border-[var(--hb-line)] pl-2.5 text-xs font-bold leading-none xl:inline" suppressHydrationWarning>{d ? DATE.format(d) : ""}</span>
    </div>
  );
}