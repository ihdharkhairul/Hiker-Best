"use client";

import LogoMark from "@/components/brand/LogoMark";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { motion } from "framer-motion";
import { Eye, EyeOff, Shield, User } from "lucide-react";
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
          <LogoMark className="mx-auto mb-3 h-16 w-16 drop-shadow-lg" />
          <h1 className="hb-ink-strong text-2xl font-black">Masuk ke HikerBest</h1>
          <p className="mt-1 text-xs text-slate-500">Lanjutkan perjalananmu bersama kami</p>
        </div>
        <div role="group" aria-label="Masuk sebagai" className="hb-glass-track grid grid-cols-2 gap-1 rounded-2xl p-1">
          <button type="button" aria-pressed={role === "user"} onClick={() => setRole("user")} className={`relative isolate flex min-h-11 items-center justify-center gap-1.5 rounded-xl text-sm font-bold transition-colors duration-300 ${role === "user" ? "text-emerald-800" : "text-slate-600 hover:text-emerald-800"}`}>{role === "user" && <motion.span layoutId="hb-login-role" aria-hidden className="hb-glass-pill absolute inset-0 -z-10 rounded-xl" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}<User className="h-4 w-4" aria-hidden /> Pendaki</button>
          <button type="button" aria-pressed={role === "admin"} onClick={() => setRole("admin")} className={`relative isolate flex min-h-11 items-center justify-center gap-1.5 rounded-xl text-sm font-bold transition-colors duration-300 ${role === "admin" ? "text-emerald-800" : "text-slate-600 hover:text-emerald-800"}`}>{role === "admin" && <motion.span layoutId="hb-login-role" aria-hidden className="hb-glass-pill absolute inset-0 -z-10 rounded-xl" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}<Shield className="h-4 w-4" aria-hidden /> Admin</button>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <label className="block"><span className="mb-1 block text-sm font-semibold text-slate-700">Email</span>
            <input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input input-bordered w-full rounded-xl bg-white" required /></label>
          <div>
            <div className="mb-1 flex items-center justify-between gap-2"><label htmlFor="login-pass" className="text-sm font-semibold text-slate-700">Kata sandi</label><Link href={email ? `/lupa-sandi?email=${encodeURIComponent(email.trim())}` : "/lupa-sandi"} className="inline-flex min-h-11 items-center text-sm font-bold text-emerald-700 hover:underline">Lupa kata sandi?</Link></div>
            <div className="relative">
              <input id="login-pass" type={showPass ? "text" : "password"} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className="input input-bordered w-full rounded-xl bg-white pr-11" required />
              <button type="button" onClick={() => setShowPass((v) => !v)} aria-label={showPass ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"} className="absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center text-slate-500">{showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
            </div>
          </div>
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