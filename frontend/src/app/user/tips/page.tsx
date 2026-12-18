"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { MOCK_TIPS } from "@/lib/mockData";

export default function UserTipsPage() {
  return (
    <div data-stagger className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {MOCK_TIPS.map((t) => (
        <Link key={t.id} href={`/tips/${t.slug}`} className="hb-card group flex flex-col p-5 transition-shadow hover:shadow-[var(--hb-shadow-2)]">
          <span className="hb-mute text-xs font-bold">{t.category}</span>
          <h3 className="mt-1 font-extrabold group-hover:text-[var(--hb-forest)]">{t.title}</h3>
          <p className="hb-mute mt-1 flex-1 text-sm">{t.excerpt}</p>
          <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[var(--hb-forest)]">Baca panduan <ArrowRight className="h-3.5 w-3.5" aria-hidden /></span>
        </Link>
      ))}
    </div>
  );
}
