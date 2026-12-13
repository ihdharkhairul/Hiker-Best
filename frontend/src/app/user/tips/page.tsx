"use client";

import Link from "next/link";
import UnifiedSidebar from "@/components/UnifiedSidebar";
import { MOCK_TIPS } from "@/lib/mockData";

export default function UserTipsPage() {
  return (
    <UnifiedSidebar role="user">
      <div className="space-y-6">
        <div className="liquid-glass rounded-3xl p-6">
          <h1 className="text-2xl font-black text-slate-900">Tips & Panduan Mendaki</h1>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {MOCK_TIPS.map((t) => (
            <Link key={t.id} href={`/tips/${t.slug}`} className="rounded-3xl bg-white border border-slate-200 p-5 hover:shadow-md transition-shadow">
              <span className="badge badge-soft badge-warning text-xs font-bold mb-2">{t.category}</span>
              <h3 className="font-extrabold text-slate-900">{t.title}</h3>
              <p className="text-sm text-slate-600 mt-1">{t.excerpt}</p>
            </Link>
          ))}
        </div>
      </div>
    </UnifiedSidebar>
  );
}