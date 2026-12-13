"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Award, XCircle } from "lucide-react";
import { MOCK_CERTIFICATES } from "@/lib/mockData";

export default function VerifikasiSertifikatPage() {
  const { kode } = useParams<{ kode: string }>();
  const cert = MOCK_CERTIFICATES.find((c) => c.cert_number === kode);

  return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center">
      <div className="liquid-glass rounded-3xl p-8 space-y-5">
        <div className={`mx-auto flex h-16 w-16 items-center justify-center rounded-2xl text-white ${cert ? "bg-emerald-600" : "bg-rose-500"}`}>
          {cert ? <Award className="h-8 w-8" /> : <XCircle className="h-8 w-8" />}
        </div>
        {cert ? (
          <>
            <h1 className="text-2xl font-black text-slate-900">Sertifikat Valid</h1>
            <p className="text-sm text-slate-600">Sertifikat pendakian ini resmi terdaftar di sistem HikerBest.</p>
            <div className="rounded-2xl bg-white border border-slate-200 p-5 text-left text-sm space-y-2.5">
              {[
                ["Nama Pendaki", cert.full_name],
                ["Gunung", cert.mountain_name],
                ["Ketinggian", `${cert.altitude.toLocaleString("id-ID")} mdpl`],
                ["Tanggal Mendaki", cert.hike_date],
                ["No. Sertifikat", cert.cert_number],
                ["Diterbitkan", cert.issued_at],
              ].map(([k, v]) => (
                <div key={String(k)} className="flex justify-between border-b border-slate-100 pb-2 last:border-none last:pb-0">
                  <span className="text-slate-500">{k}</span>
                  <span className="font-bold text-slate-900">{v}</span>
                </div>
              ))}
            </div>
          </>
        ) : (
          <>
            <h1 className="text-2xl font-black text-rose-600">Sertifikat Tidak Valid</h1>
            <p className="text-sm text-slate-600">Kode <code>{kode}</code> tidak ditemukan.</p>
          </>
        )}
        <Link href="/" className="btn rounded-xl bg-slate-900 text-white border-none">Kembali ke Beranda</Link>
      </div>
    </div>
  );
}