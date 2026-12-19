"use client";

import { Check, Lock } from "lucide-react";
import RewardIcon from "@/components/RewardIcon";
import { Card, LoadError, Skeleton } from "@/components/panel/ui";
import { useApi } from "@/lib/useApi";

type Reward = { id: number; name: string; label: string; min_cert: number; max_cert: number | null; description: string | null };

/** Level reward dari API (/rewards): jumlah sertifikat milik pendaki dan semua level yang tersedia. */
export default function UserRewardPage() {
  const { data, error, loading, reload } = useApi<{ reward: Reward | null; cert_count: number; all_rewards: Reward[] }>("/rewards");

  if (error && !data) return <Card><LoadError what="Reward" error={error} onRetry={reload} /></Card>;
  if (loading || !data) return <div className="space-y-4"><Skeleton className="h-24" /><div className="grid grid-cols-1 gap-3 sm:grid-cols-2"><Skeleton className="h-36" /><Skeleton className="h-36" /></div></div>;

  const n = data.cert_count;
  const next = data.all_rewards.find((r) => n < r.min_cert);
  return (
    <div className="space-y-4">
      <section className="hb-card flex flex-wrap items-center justify-between gap-4 p-5">
        <div>
          <p className="hb-mute text-sm font-semibold">Sertifikat yang kamu punya</p>
          <p className="hb-num text-4xl font-bold">{n}</p>
          <p className="hb-mute text-sm">Level sekarang: <b className="text-[var(--hb-ink)]">{data.reward?.label ?? "Belum ada"}</b></p>
        </div>
        {next ? <p className="hb-mute max-w-sm text-sm">Butuh <b className="hb-num text-[var(--hb-ink)]">{next.min_cert - n}</b> sertifikat lagi untuk naik ke <b className="text-[var(--hb-ink)]">{next.label}</b>.</p>
          : data.all_rewards.length > 0 && <p className="hb-mute max-w-sm text-sm">Kamu sudah mencapai level tertinggi.</p>}
      </section>
      <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {data.all_rewards.map((r) => {
          const unlocked = n >= r.min_cert;
          return (
            <li key={r.id} className={`hb-card space-y-2 p-5 ${unlocked ? "border-l-[3px] border-l-[var(--hb-trail)]" : ""}`}>
              <div className="flex items-start justify-between">
                <RewardIcon label={r.label} className="h-10 w-10" />
                <span className={`inline-flex items-center gap-1 rounded-[var(--hb-r-sm)] px-2 py-0.5 text-[11px] font-bold ${unlocked ? "hb-tone-emerald hb-chip" : "bg-[var(--hb-surface-2)] text-[var(--hb-mute)]"}`}>
                  {unlocked ? <><Check className="h-3 w-3" aria-hidden /> Terbuka</> : <><Lock className="h-3 w-3" aria-hidden /> Butuh <span className="hb-num">{r.min_cert}</span> sertifikat</>}
                </span>
              </div>
              <h3 className="text-lg font-extrabold">{r.label}</h3>
              <p className="hb-mute text-sm">{r.description ?? `${r.min_cert}${r.max_cert ? `-${r.max_cert}` : "+"} sertifikat`}</p>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
