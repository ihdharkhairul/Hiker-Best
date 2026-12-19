"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { CheckCircle2, Eye, EyeOff, KeyRound, TriangleAlert } from "lucide-react";
import { api, errMsg } from "@/lib/api";

/** Langkah 2 lupa kata sandi: atur kata sandi baru dari link email (POST /auth/reset-password). */
function ResetForm() {
  const sp = useSearchParams();
  const token = sp.get("token") ?? "";
  const email = sp.get("email") ?? "";
  const [pass, setPass] = useState("");
  const [conf, setConf] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const mismatch = conf.length > 0 && pass !== conf;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (pass !== conf) return;
    setError(""); setBusy(true);
    try {
      await api("/auth/reset-password", { method: "POST", json: { token, email, password: pass, password_confirmation: conf } });
      setDone(true);
    } catch (err) { setError(errMsg(err)); }
    finally { setBusy(false); }
  }

  const card = (icon: React.ReactNode, title: string, text: string, body: React.ReactNode) => (
    <div className="flex min-h-[82vh] items-center justify-center px-4 py-10">
      <div className="hb-liquid w-full max-w-md space-y-6 rounded-3xl p-8">
        <div className="text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg">{icon}</div>
          <h1 className="hb-ink-strong text-2xl font-black">{title}</h1>
          <p className="mt-1 text-sm text-slate-600">{text}</p>
        </div>
        {body}
      </div>
    </div>
  );

  if (!token || !email) {
    return card(<TriangleAlert className="h-7 w-7" aria-hidden />, "Link tidak lengkap", "Buka link langsung dari email reset kata sandi, atau minta link baru.",
      <Link href="/lupa-sandi" className="btn w-full rounded-xl border-none bg-gradient-to-r from-emerald-600 to-teal-600 text-white">Minta link baru</Link>);
  }
  if (done) {
    return card(<CheckCircle2 className="h-7 w-7" aria-hidden />, "Kata sandi diperbarui", "Silakan masuk dengan kata sandi baru. Sesi login lama di perangkat lain sudah dikeluarkan.",
      <Link href="/login" className="btn w-full rounded-xl border-none bg-gradient-to-r from-emerald-600 to-teal-600 text-white">Masuk sekarang</Link>);
  }

  return card(<KeyRound className="h-7 w-7" aria-hidden />, "Buat kata sandi baru", `Untuk akun ${email}`,
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label htmlFor="rs-pass" className="mb-1 block text-sm font-semibold text-slate-700">Kata sandi baru</label>
        <div className="relative">
          <input id="rs-pass" type={show ? "text" : "password"} autoComplete="new-password" minLength={8} value={pass} onChange={(e) => setPass(e.target.value)} className="input input-bordered w-full rounded-xl bg-white pr-11" required autoFocus aria-describedby="rs-hint" />
          <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"} className="absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center text-slate-500">{show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
        </div>
        <p id="rs-hint" className="mt-1 text-xs text-slate-500">Minimal 8 karakter.</p>
      </div>
      <label className="block"><span className="mb-1 block text-sm font-semibold text-slate-700">Ulangi kata sandi baru</span>
        <input type={show ? "text" : "password"} autoComplete="new-password" value={conf} onChange={(e) => setConf(e.target.value)} className="input input-bordered w-full rounded-xl bg-white" required aria-invalid={mismatch} /></label>
      {mismatch && <p className="text-xs font-semibold text-rose-600">Kata sandi belum sama.</p>}
      {error && (
        <div role="alert" className="space-y-1 rounded-xl bg-rose-500/10 px-3 py-2 text-sm font-semibold text-rose-600">
          <p>{error}</p>
          <Link href={`/lupa-sandi?email=${encodeURIComponent(email)}`} className="inline-flex min-h-11 items-center font-bold underline">Minta link baru</Link>
        </div>
      )}
      <button type="submit" disabled={busy || mismatch} className="btn w-full rounded-xl border-none bg-gradient-to-r from-emerald-600 to-teal-600 text-white disabled:opacity-60">{busy ? "Menyimpan..." : "Simpan kata sandi baru"}</button>
    </form>,
  );
}

export default function ResetSandiPage() {
  return <Suspense fallback={null}><ResetForm /></Suspense>;
}
