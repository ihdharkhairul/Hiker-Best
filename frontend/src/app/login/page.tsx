"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Eye, EyeOff, Mountain, Shield, User } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { errMsg } from "@/lib/api";

function LoginForm() {
  const router = useRouter();
  const next = useSearchParams().get("next");
  const { login } = useAuth();
  const [role, setRole] = useState<"user" | "admin">("user");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const u = await login(email.trim(), password, role);
      const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : null;
      router.replace(safeNext ?? (u.role === "admin" ? "/admin/dashboard" : "/user/dashboard"));
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-[82vh] items-center justify-center px-4 py-10">
      <div className="hb-liquid w-full max-w-md space-y-6 rounded-3xl p-8">
        <div className="text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg"><Mountain className="h-7 w-7" /></div>
          <h1 className="hb-ink-strong text-2xl font-black">Masuk ke HikerBest</h1>
          <p className="mt-1 text-xs text-slate-500">Lanjutkan perjalananmu bersama kami</p>
        </div>
        <div className="grid grid-cols-2 gap-1 rounded-2xl bg-slate-900/5 p-1">
          <button type="button" onClick={() => setRole("user")} className={`btn btn-sm rounded-xl border-none ${role === "user" ? "bg-emerald-600 text-white" : "bg-transparent text-slate-600"}`}><User className="h-3.5 w-3.5" /> Pendaki</button>
          <button type="button" onClick={() => setRole("admin")} className={`btn btn-sm rounded-xl border-none ${role === "admin" ? "bg-slate-900 text-white" : "bg-transparent text-slate-600"}`}><Shield className="h-3.5 w-3.5" /> Admin</button>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <label className="block"><span className="mb-1 block text-sm font-semibold text-slate-700">Email</span>
            <input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input input-bordered w-full rounded-xl bg-white" required /></label>
          <label className="block"><span className="mb-1 block text-sm font-semibold text-slate-700">Password</span>
            <div className="relative">
              <input type={showPass ? "text" : "password"} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className="input input-bordered w-full rounded-xl bg-white pr-11" required />
              <button type="button" onClick={() => setShowPass((v) => !v)} aria-label={showPass ? "Sembunyikan password" : "Tampilkan password"} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">{showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
            </div>
          </label>
          {error && <p role="alert" className="rounded-xl bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-600">{error}</p>}
          <button type="submit" disabled={busy} className="btn w-full rounded-xl border-none bg-gradient-to-r from-emerald-600 to-teal-600 text-white disabled:opacity-60">{busy ? "Memproses..." : "Masuk Sekarang"}</button>
        </form>
        <p className="text-center text-sm text-slate-600">Belum punya akun? <Link href="/registrasi" className="font-bold text-emerald-600 hover:underline">Daftar sekarang</Link></p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return <Suspense fallback={null}><LoginForm /></Suspense>;
}