"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { UserPlus } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { errMsg } from "@/lib/api";

const field = "input input-bordered w-full rounded-xl bg-white";

export default function RegistrasiPage() {
  const router = useRouter();
  const { register } = useAuth();
  const [f, setF] = useState({ name: "", username: "", email: "", password: "", password_confirmation: "", gender: "L" as "L" | "P", birth_date: "", phone: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (f.password !== f.password_confirmation) return setError("Konfirmasi kata sandi tidak cocok.");
    setBusy(true);
    try {
      await register({ ...f, username: f.username.trim().toLowerCase(), email: f.email.trim().toLowerCase() });
      const nx = new URLSearchParams(window.location.search).get("next");
      router.replace(nx && nx.startsWith("/") && !nx.startsWith("//") ? nx : "/user/dashboard");
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-[85vh] items-center justify-center px-4 py-10">
      <form onSubmit={submit} className="hb-liquid w-full max-w-xl space-y-4 rounded-3xl p-8">
        <div className="mb-2 text-center">
          <h1 className="hb-ink-strong text-2xl font-black">Daftar ke HikerBest</h1>
          <p className="mt-1 text-xs text-slate-500">Mulai petualangan mendakinya bersama kami</p>
        </div>
        <input type="text" placeholder="Nama lengkap" required autoComplete="name" className={field} value={f.name} onChange={set("name")} />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <input type="text" placeholder="Username (huruf/angka, min. 4)" required autoComplete="username" className={field} value={f.username} onChange={set("username")} />
          <input type="email" placeholder="Email" required autoComplete="email" className={field} value={f.email} onChange={set("email")} />
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <input type="password" placeholder="Kata sandi (min. 8 karakter)" required minLength={8} autoComplete="new-password" className={field} value={f.password} onChange={set("password")} />
          <input type="password" placeholder="Ulangi kata sandi" required autoComplete="new-password" className={field} value={f.password_confirmation} onChange={set("password_confirmation")} />
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <select className="select select-bordered w-full rounded-xl bg-white" value={f.gender} onChange={set("gender")}><option value="L">Laki-laki</option><option value="P">Perempuan</option></select>
          <input type="date" required aria-label="Tanggal lahir" className={field} value={f.birth_date} onChange={set("birth_date")} />
        </div>
        <input type="tel" placeholder="Nomor HP / WhatsApp (08xxxxxxxxxx)" required autoComplete="tel" className={field} value={f.phone} onChange={set("phone")} />
        {error && <p role="alert" className="rounded-xl bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-600">{error}</p>}
        <button type="submit" disabled={busy} className="btn w-full rounded-xl border-none bg-gradient-to-r from-emerald-600 to-teal-600 text-white disabled:opacity-60"><UserPlus className="h-4 w-4" /> {busy ? "Membuat akun..." : "Buat Akun Sekarang"}</button>
        <p className="text-center text-sm text-slate-600">Sudah punya akun? <Link href="/login" className="font-bold text-emerald-600 hover:underline">Masuk</Link></p>
      </form>
    </div>
  );
}