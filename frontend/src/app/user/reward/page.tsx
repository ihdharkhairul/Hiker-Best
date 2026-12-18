"use client";

import { Check, Lock } from "lucide-react";
import RewardIcon from "@/components/RewardIcon";
import { MOCK_REWARDS } from "@/lib/userMockData";

export default function UserRewardPage() {
  const myCertCount = 1;
  const next = MOCK_REWARDS.find((r) => myCertCount < r.min);
  return (
    <div className="space-y-4">
      <section className="hb-card flex flex-wrap items-center justify-between gap-4 p-5">
        <div>
          <p className="hb-mute text-sm font-semibold">Sertifikat yang kamu punya</p>
          <p className="hb-num text-4xl font-bold">{myCertCount}</p>
        </div>
        {next && <p className="hb-mute max-w-sm text-sm">Butuh <b className="hb-num text-[var(--hb-ink)]">{next.min - myCertCount}</b> sertifikat lagi untuk naik ke <b className="text-[var(--hb-ink)]">{next.label}</b>.</p>}
      </section>
      <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {MOCK_REWARDS.map((r) => {
          const unlocked = myCertCount >= r.min;
          return (
            <li key={r.name} className={`hb-card space-y-2 p-5 ${unlocked ? "border-l-[3px] border-l-[var(--hb-trail)]" : ""}`}>
              <div className="flex items-start justify-between">
                <RewardIcon label={r.label} className="h-10 w-10" />
                <span className={`inline-flex items-center gap-1 rounded-[var(--hb-r-sm)] px-2 py-0.5 text-[11px] font-bold ${unlocked ? "hb-tone-emerald hb-chip" : "bg-[var(--hb-surface-2)] text-[var(--hb-mute)]"}`}>
                  {unlocked ? <><Check className="h-3 w-3" aria-hidden /> Terbuka</> : <><Lock className="h-3 w-3" aria-hidden /> Butuh <span className="hb-num">{r.min}</span> sertifikat</>}
                </span>
              </div>
              <h3 className="text-lg font-extrabold">{r.label}</h3>
              <p className="hb-mute text-sm">{r.desc}</p>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
