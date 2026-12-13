"use client";

import { useState } from "react";
import UnifiedSidebar from "@/components/UnifiedSidebar";

export default function UserProfilPage() {
  const [name, setName] = useState("Muhammad Khairul Ihdhar");
  const [phone, setPhone] = useState("085246360541");
  const [saved, setSaved] = useState(false);

  return (
    <UnifiedSidebar role="user">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 rounded-3xl bg-white border border-slate-200 p-6 text-center space-y-3">
          <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 text-3xl font-black text-white">M</div>
          <h2 className="font-black text-lg text-slate-900">{name}</h2>
          <p className="text-xs text-slate-500">@pendaki · pendaki@hikerbest.id</p>
          <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3 text-xs font-bold text-amber-800">🥉 Bronze Hiker</div>
        </div>
        <div className="lg:col-span-8 space-y-6">
          <form onSubmit={(e) => { e.preventDefault(); setSaved(true); }} className="rounded-3xl bg-white border border-slate-200 p-6 space-y-4">
            <h3 className="font-extrabold text-slate-900">Edit Informasi Profil</h3>
            {saved && <div className="alert alert-success text-sm">Profil berhasil diperbarui (Preview FE).</div>}
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="input input-bordered rounded-xl bg-white w-full" />
            <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="input input-bordered rounded-xl bg-white w-full" />
            <button type="submit" className="btn rounded-xl bg-emerald-600 text-white border-none">Simpan Perubahan</button>
          </form>
          <div className="rounded-3xl bg-white border border-slate-200 p-6 space-y-3">
            <h3 className="font-extrabold text-slate-900">Ganti Password</h3>
            <input type="password" placeholder="Password Lama" className="input input-bordered rounded-xl bg-white w-full" />
            <input type="password" placeholder="Password Baru" className="input input-bordered rounded-xl bg-white w-full" />
            <button type="button" className="btn rounded-xl bg-slate-900 text-white border-none">Update Password</button>
          </div>
        </div>
      </div>
    </UnifiedSidebar>
  );
}