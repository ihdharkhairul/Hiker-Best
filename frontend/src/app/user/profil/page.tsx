"use client";

import { useState } from "react";
import { Info } from "lucide-react";
import RewardIcon from "@/components/RewardIcon";
import { useAuth } from "@/lib/auth";
import { Field, btnGhost, btnPrimary, inputCls } from "@/components/panel/form";

/**
 * Data diambil dari akun yang sedang masuk (useAuth), tidak lagi tertulis di kode.
 * Catatan: penyimpanan belum disambungkan ke API profil (perilaku lama dipertahankan sampai diputuskan).
 */
export default function UserProfilPage() {
  const { user } = useAuth();
  const [name, setName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [saved, setSaved] = useState(false);
  const initial = (name || user?.name || "?").trim().charAt(0).toUpperCase();

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      <aside className="hb-card hb-contour flex flex-col items-center gap-2 p-6 text-center lg:col-span-4">
        {user?.photo_url
          // eslint-disable-next-line @next/next/no-img-element
          ? <img src={user.photo_url} alt="" className="h-24 w-24 rounded-full object-cover" />
          : <span className="flex h-24 w-24 items-center justify-center rounded-full bg-[var(--hb-forest)] text-3xl font-black text-[var(--hb-surface)]">{initial}</span>}
        <h2 className="text-lg font-extrabold">{user?.name}</h2>
        <p className="hb-mute text-xs">{user?.username ? `@${user.username} · ` : ""}{user?.email}</p>
        <p className="mt-2 inline-flex items-center gap-1.5 rounded-[var(--hb-r-md)] bg-[var(--hb-surface-2)] px-3 py-2 text-xs font-bold"><RewardIcon label="Bronze Hiker" className="h-4 w-4" />Bronze Hiker</p>
      </aside>

      <section className="hb-card divide-y divide-[var(--hb-line)] lg:col-span-8">
        <form onSubmit={(e) => { e.preventDefault(); setSaved(true); }} className="space-y-3 p-5 sm:p-6">
          <h3 className="font-extrabold">Informasi profil</h3>
          {saved && <p role="status" className="hb-tone-amber hb-chip flex items-start gap-2 rounded-[var(--hb-r-md)] p-3 text-sm font-semibold"><Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />Perubahan hanya tampil di halaman ini. Penyimpanan ke server belum disambungkan.</p>}
          <Field label="Nama lengkap"><input type="text" value={name} onChange={(e) => { setName(e.target.value); setSaved(false); }} autoComplete="name" className={inputCls} /></Field>
          <Field label="Nomor telepon"><input type="tel" value={phone} onChange={(e) => { setPhone(e.target.value); setSaved(false); }} autoComplete="tel" className={inputCls} /></Field>
          <Field label="Email" hint="Email dipakai untuk masuk dan tidak bisa diubah di sini."><input type="email" value={user?.email ?? ""} readOnly className={`${inputCls} opacity-70`} /></Field>
          <button type="submit" className={btnPrimary}>Simpan perubahan</button>
        </form>

        <div className="space-y-3 p-5 sm:p-6">
          <h3 className="font-extrabold">Ganti kata sandi</h3>
          <Field label="Kata sandi lama"><input type="password" autoComplete="current-password" className={inputCls} /></Field>
          <Field label="Kata sandi baru"><input type="password" autoComplete="new-password" className={inputCls} /></Field>
          <button type="button" className={btnGhost}>Perbarui kata sandi</button>
        </div>
      </section>
    </div>
  );
}
