"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Award, CloudOff, ShieldOff, XCircle } from "lucide-react";
import { Skeleton } from "@/components/panel/ui";
import { useApi } from "@/lib/useApi";
import type { Certificate } from "@/lib/types";

const date = (d?: string | null) => (d ? new Date(d).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }) : "-");

/**
 * Verifikasi publik sertifikat summit dari API (/certificates/verify/{nomor}).
 * Tiga keadaan dibedakan: valid, ditemukan tapi dicabut, dan tidak ditemukan. Gagal terhubung tidak dianggap "tidak valid".
 */
export default function VerifikasiSertifikatPage() {
  const { kode } = useParams<{ kode: string }>();
  const { data, error, reload } = useApi<{ valid: boolean; certificate: Certificate | null }>(`/certificates/verify/${encodeURIComponent(kode)}`);
  const cert = data?.certificate ?? null;
  const state = error && !data ? "error" : !data ? "loading" : !cert ? "missing" : cert.is_valid ? "valid" : "revoked";

  const look = {
    valid: { icon: Award, tone: "bg-emerald-600", title: "Sertifikat valid", text: "Sertifikat pendakian ini resmi terdaftar di sistem HikerBest." },
    revoked: { icon: ShieldOff, tone: "bg-amber-500", title: "Sertifikat sudah dicabut", text: "Nomor ini pernah diterbitkan, tetapi sertifikatnya sudah tidak berlaku." },
    missing: { icon: XCircle, tone: "bg-rose-600", title: "Sertifikat tidak ditemukan", text: "Nomor sertifikat ini tidak terdaftar di HikerBest. Periksa kembali nomornya." },
    error: { icon: CloudOff, tone: "bg-slate-600", title: "Belum bisa memeriksa", text: error ?? "" },
  } as const;

  return (
    <div className="mx-auto max-w-xl px-4 py-16">
      {state === "loading" ? <Skeleton className="h-96 rounded-3xl" /> : (() => {
        const l = look[state];
        const I = l.icon;
        return (
          <div className="hb-card space-y-5 p-6 text-center sm:p-8" role={state === "error" ? "alert" : undefined}>
            <span className={`mx-auto flex h-16 w-16 items-center justify-center rounded-2xl text-white ${l.tone}`}><I className="h-8 w-8" aria-hidden /></span>
            <div>
              <h1 className="text-2xl font-black">{l.title}</h1>
              <p className="hb-mute mt-1.5 text-sm">{l.text}</p>
            </div>
            {cert && (
              <dl className="rounded-2xl border border-[var(--hb-line)] p-5 text-left text-sm">
                {[
                  ["Nama pendaki", cert.user?.name ?? "-"],
                  ["Gunung", cert.mountain?.name ?? "-"],
                  ["Ketinggian", cert.mountain ? `${cert.mountain.altitude.toLocaleString("id-ID")} mdpl` : "-"],
                  ["Tanggal mendaki", date(cert.hike_date)],
                  ["Nomor sertifikat", cert.cert_number],
                  ["Diterbitkan", date(cert.issued_at)],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 border-b border-[var(--hb-line)] py-2.5 first:pt-0 last:border-none last:pb-0">
                    <dt className="hb-mute">{k}</dt><dd className="text-right font-bold">{v}</dd>
                  </div>
                ))}
              </dl>
            )}
            {state === "missing" && <p className="hb-mute text-xs">Nomor yang diperiksa: <code className="font-bold">{kode}</code></p>}
            <div className="flex flex-wrap justify-center gap-2">
              {state === "error" && <button type="button" onClick={reload} className="hb-btn hb-btn-primary">Coba lagi</button>}
              <Link href="/" className="hb-btn hb-btn-ghost">Kembali ke beranda</Link>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
