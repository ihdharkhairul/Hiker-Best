import { Check, X } from "lucide-react";

const FLOW = ["Diajukan", "Disetujui", "Bukti diunggah", "Selesai"];
const AT: Record<string, number> = { pending: 1, approved: 2, ongoing: 3, completed: 4 };

/** Alur status booking: diajukan, disetujui, bukti diunggah, selesai (sertifikat). */
export default function StatusFlow({ status }: { status: string }) {
  if (status === "rejected" || status === "cancelled") return <p className="hb-tone-rose hb-chip flex items-center gap-2 rounded-2xl p-3 text-sm font-bold"><X className="h-4 w-4" />{status === "rejected" ? "Booking ditolak admin" : "Booking dibatalkan"}</p>;
  const at = AT[status] ?? 1;
  return (
    <ol className="grid grid-cols-4 gap-2" aria-label="Status booking">
      {FLOW.map((l, i) => { const n = i + 1; return (
        <li key={l} aria-current={n === at ? "step" : undefined} className="hb-tone-emerald flex flex-col items-center gap-1.5 text-center text-[11px] font-bold">
          <span className={`flex h-8 w-8 items-center justify-center rounded-full ${n <= at ? "bg-emerald-600 text-white" : "bg-slate-500/20"}`}>{n < at || status === "completed" ? <Check className="h-4 w-4" /> : n}</span>
          <span className={n <= at ? "" : "hb-mute"}>{l}</span>
        </li>); })}
    </ol>
  );
}