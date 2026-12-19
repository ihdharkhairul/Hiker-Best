"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { ArrowLeft, KeyRound, MailCheck } from "lucide-react";
import { api, errMsg } from "@/lib/api";

/** Langkah 1 lupa kata sandi: minta link reset ke email (POST /auth/forgot-password). */
function ForgotForm() {
  const [email, setEmail] = useState(useSearchParams().get("email") ?? "");
  const [sent, setSent] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setBusy(true);
    try {
      const r = await api<{ message: string }>("/auth/forgot-password", { method: "POST", json: { email: email.trim() } });
      setSent(r.message);
    } catch (err) { setError(errMsg(err)); }
    finally { setBusy(false); }
  }

  return (
    <div className="flex min-h-[82vh] items-center justify-center px-4 py-10">
      <div className="hb-liquid w-full max-w-md space-y-6 rounded-3xl p-8">
        <div className="text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg">{sent ? <MailCheck className="h-7 w-7" aria-hidden /> : <KeyRound className="h-7 w-7" aria-hidden />}</div>
          <h1 className="hb-ink-strong text-2xl font-black">{sent ? "Periksa email Anda" : "Lupa kata sandi"}</h1>
          <p className="mt-1 text-sm text-slate-600">{sent ?? "Masukkan email akun HikerBest Anda. Kami kirim link untuk membuat kata sandi baru."}</p>
        </div>

        {sent ? (
          <div className="space-y-3">
            <p className="rounded-xl bg-emerald-500/10 px-3 py-2 text-sm text-emerald-800">Link berlaku 60 menit. Tidak menerima email? Tunggu 1 menit lalu kirim ulang.</p>
            <button type="button" onClick={() => setSent(null)} className="btn w-full rounded-xl border border-slate-300 bg-white text-slate-800">Kirim ulang</button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <label className="block"><span className="mb-1 block text-sm font-semibold text-slate-700">Email</span>
              <input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input input-bordered w-full rounded-xl bg-white" required autoFocus /></label>
            {error && <p role="alert" className="rounded-xl bg-rose-500/10 px-3 py-2 text-sm font-semibold text-rose-600">{error}</p>}
            <button type="submit" disabled={busy} className="btn w-full rounded-xl border-none bg-gradient-to-r from-emerald-600 to-teal-600 text-white disabled:opacity-60">{busy ? "Mengirim..." : "Kirim link reset"}</button>
          </form>
        )}

        <Link href="/login" className="flex min-h-11 items-center justify-center gap-1.5 text-sm font-bold text-emerald-700 hover:underline"><ArrowLeft className="h-4 w-4" aria-hidden /> Kembali ke halaman masuk</Link>
      </div>
    </div>
  );
}

export default function LupaSandiPage() {
  return <Suspense fallback={null}><ForgotForm /></Suspense>;
}
