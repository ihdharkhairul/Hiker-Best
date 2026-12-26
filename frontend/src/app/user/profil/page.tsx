"use client";

import { useRef, useState } from "react";
import { Camera } from "lucide-react";
import RewardIcon from "@/components/RewardIcon";
import { useAuth, type AuthUser } from "@/lib/auth";
import { api, toForm } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { useToast } from "@/components/ui/Feedback";
import { Field, allErrors, btnGhost, btnPrimary, inputCls } from "@/components/panel/form";

const MAX_PHOTO = 2 * 1024 * 1024;

/** Profil pendaki: data dan foto disimpan lewat API (/profile), kata sandi lewat /profile/password. Sama dengan layar Profil di aplikasi mobile. */
export default function UserProfilPage() {
  const { user, updateUser } = useAuth();
  const toast = useToast();
  const reward = useApi<{ reward: { label: string } | null; cert_count: number }>("/rewards");
  const [name, setName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [gender, setGender] = useState<string>(user?.gender ?? "");
  const [birth, setBirth] = useState(user?.birth_date ?? "");
  const [photo, setPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const [pw, setPw] = useState({ old_password: "", new_password: "", confirm_password: "" });
  const [pwBusy, setPwBusy] = useState(false);
  const [pwErr, setPwErr] = useState<string | null>(null);

  const initial = (name || user?.name || "?").trim().charAt(0).toUpperCase();
  const level = reward.data?.reward?.label ?? "Belum ada level";

  function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0] ?? null;
    if (!f) return;
    if (!/^image\/(jpeg|png|webp)$/.test(f.type)) { setErr("Foto harus berformat JPG, PNG, atau WebP."); e.target.value = ""; return; }
    if (f.size > MAX_PHOTO) { setErr("Ukuran foto maksimal 2 MB."); e.target.value = ""; return; }
    setErr(null); setPhoto(f);
    setPreview((old) => { if (old) URL.revokeObjectURL(old); return URL.createObjectURL(f); });
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) { setErr("Nama lengkap wajib diisi."); return; }
    setBusy(true); setErr(null);
    try {
      const body: Record<string, unknown> = { name: name.trim(), phone: phone.trim(), gender: gender || undefined, birth_date: birth || undefined };
      if (photo) body.photo = photo;
      const u = await api<AuthUser>("/profile", { method: "POST", form: toForm(body) });
      updateUser(u);
      setPhoto(null);
      if (fileRef.current) fileRef.current.value = "";
      toast.success("Profil berhasil disimpan.");
    } catch (x) { setErr(allErrors(x)); } finally { setBusy(false); }
  }

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    if (pw.new_password.length < 8) { setPwErr("Kata sandi baru minimal 8 karakter."); return; }
    if (pw.new_password !== pw.confirm_password) { setPwErr("Konfirmasi kata sandi tidak cocok."); return; }
    setPwBusy(true); setPwErr(null);
    try {
      await api("/profile/password", { method: "POST", json: pw });
      setPw({ old_password: "", new_password: "", confirm_password: "" });
      toast.success("Kata sandi berhasil diubah.");
    } catch (x) { setPwErr(allErrors(x)); } finally { setPwBusy(false); }
  }

  const shown = preview ?? user?.photo_url ?? null;
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      <aside className="hb-card hb-contour flex flex-col items-center gap-2 p-6 text-center lg:col-span-4">
        <div className="relative">
          {shown
            // eslint-disable-next-line @next/next/no-img-element
            ? <img src={shown} alt="Foto profil" className="h-24 w-24 rounded-full object-cover" />
            : <span className="flex h-24 w-24 items-center justify-center rounded-full bg-[var(--hb-forest)] text-3xl font-black text-[var(--hb-surface)]">{initial}</span>}
          <button type="button" onClick={() => fileRef.current?.click()} aria-label="Pilih foto profil" className="absolute -bottom-1 -right-1 flex h-11 w-11 items-center justify-center rounded-full border border-[var(--hb-line)] bg-[var(--hb-surface)] shadow"><Camera className="h-4 w-4" aria-hidden /></button>
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" tabIndex={-1} onChange={pick} />
        </div>
        <h2 className="text-lg font-extrabold">{user?.name}</h2>
        <p className="hb-mute text-xs">{user?.username ? `@${user.username} · ` : ""}{user?.email}</p>
        <p className="mt-2 inline-flex items-center gap-1.5 rounded-[var(--hb-r-md)] bg-[var(--hb-surface-2)] px-3 py-2 text-xs font-bold">{reward.data?.reward && <RewardIcon label={level} className="h-4 w-4" />}{level}</p>
        <p className="hb-mute text-[11px]">JPG, PNG, atau WebP, maksimal 2 MB.</p>
      </aside>

      <section className="hb-card divide-y divide-[var(--hb-line)] lg:col-span-8">
        <form onSubmit={save} className="space-y-3 p-5 sm:p-6">
          <h3 className="font-extrabold">Informasi profil</h3>
          {err && <p role="alert" className="hb-tone-rose hb-chip rounded-[var(--hb-r-md)] p-3 text-sm font-semibold">{err}</p>}
          <Field label="Nama lengkap"><input type="text" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required maxLength={100} className={inputCls} /></Field>
          <Field label="Nomor telepon"><input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" maxLength={20} className={inputCls} /></Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Jenis kelamin"><select value={gender} onChange={(e) => setGender(e.target.value)} className={inputCls}><option value="">Belum diisi</option><option value="L">Laki-laki</option><option value="P">Perempuan</option></select></Field>
            <Field label="Tanggal lahir"><input type="date" value={birth} max={new Date().toISOString().slice(0, 10)} onChange={(e) => setBirth(e.target.value)} className={inputCls} /></Field>
          </div>
          <Field label="Email" hint="Email dipakai untuk masuk dan tidak bisa diubah di sini."><input type="email" value={user?.email ?? ""} readOnly className={`${inputCls} opacity-70`} /></Field>
          <button type="submit" disabled={busy} className={btnPrimary}>{busy ? "Menyimpan" : "Simpan perubahan"}</button>
        </form>

        <form onSubmit={changePassword} className="space-y-3 p-5 sm:p-6">
          <h3 className="font-extrabold">Ganti kata sandi</h3>
          {pwErr && <p role="alert" className="hb-tone-rose hb-chip rounded-[var(--hb-r-md)] p-3 text-sm font-semibold">{pwErr}</p>}
          <Field label="Kata sandi lama"><input type="password" autoComplete="current-password" required value={pw.old_password} onChange={(e) => setPw({ ...pw, old_password: e.target.value })} className={inputCls} /></Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Kata sandi baru" hint="Minimal 8 karakter."><input type="password" autoComplete="new-password" required minLength={8} value={pw.new_password} onChange={(e) => setPw({ ...pw, new_password: e.target.value })} className={inputCls} /></Field>
            <Field label="Ulangi kata sandi baru"><input type="password" autoComplete="new-password" required value={pw.confirm_password} onChange={(e) => setPw({ ...pw, confirm_password: e.target.value })} className={inputCls} /></Field>
          </div>
          <button type="submit" disabled={pwBusy} className={btnGhost}>{pwBusy ? "Memperbarui" : "Perbarui kata sandi"}</button>
        </form>
      </section>
    </div>
  );
}
