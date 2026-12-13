"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Plus, Search, Pencil, Trash2, Eye } from "lucide-react";
import UnifiedSidebar from "@/components/UnifiedSidebar";
import { Field, Modal, inputCls, pick, useStore } from "@/components/admin/Crud";
import { MOCK_MOUNTAINS } from "@/lib/mockData";

type M = { id: number; name: string; slug: string; city: string; altitude: number; difficulty: string; ticket_price: number; thumbnail_url: string };

const LEVELS = ["Mudah", "Sedang", "Sulit", "Sangat Sulit"];
const TONE: Record<string, string> = {
  Mudah: "bg-emerald-100 text-emerald-700", Sedang: "bg-amber-100 text-amber-700",
  Sulit: "bg-rose-100 text-rose-700", "Sangat Sulit": "bg-purple-100 text-purple-700",
};
const slugify = (s: string) => s.toLowerCase().replace(/^gunung\s+/, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const rupiah = (n: number) => "Rp " + n.toLocaleString("id-ID");

const SEED: M[] = MOCK_MOUNTAINS.map((m) => ({
  id: m.id, name: m.name, slug: m.slug, altitude: m.altitude, difficulty: m.difficulty, thumbnail_url: m.thumbnail_url,
  city: String(pick(m, "city", "location", "regency") ?? ""),
  ticket_price: Number(pick(m, "ticket_price", "price") ?? 0),
}));
const EMPTY: M = { id: 0, name: "", slug: "", city: "", altitude: 0, difficulty: "Sedang", ticket_price: 0, thumbnail_url: "" };

export default function AdminGunungPage() {
  const [items, setItems] = useStore<M>("hb_admin_mountains", SEED);
  const [q, setQ] = useState("");
  const [lv, setLv] = useState("Semua");
  const [draft, setDraft] = useState<M | null>(null);

  const rows = useMemo(
    () => items.filter((m) => (lv === "Semua" || m.difficulty === lv) && m.name.toLowerCase().includes(q.toLowerCase())),
    [items, q, lv],
  );

  function save() {
    if (!draft || !draft.name.trim()) return;
    const d = { ...draft, slug: draft.slug || slugify(draft.name) };
    setItems((s) => (d.id ? s.map((x) => (x.id === d.id ? d : x)) : [{ ...d, id: Date.now() }, ...s]));
    setDraft(null);
  }
  function remove(m: M) {
    if (window.confirm(`Hapus ${m.name}?`)) setItems((s) => s.filter((x) => x.id !== m.id));
  }
  const set = (k: keyof M, v: string | number) => setDraft((d) => (d ? { ...d, [k]: v } : d));

  return (
    <UnifiedSidebar role="admin">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
          <div>
            <h1 className="text-xl font-black text-slate-900 sm:text-2xl">Kelola Gunung</h1>
            <p className="text-xs text-slate-500 sm:text-sm">{items.length} gunung terdaftar</p>
          </div>
          <button onClick={() => setDraft({ ...EMPTY })} className="btn h-11 rounded-xl border-none bg-emerald-600 px-5 text-white hover:bg-emerald-500"><Plus className="h-4 w-4" /> Tambah Gunung</button>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari nama gunung..." className={`${inputCls} pl-9`} />
          </div>
          <select value={lv} onChange={(e) => setLv(e.target.value)} className={`${inputCls} sm:w-48`}>
            {["Semua", ...LEVELS].map((x) => <option key={x}>{x}</option>)}
          </select>
        </div>

        <div className="overflow-x-auto rounded-3xl border border-slate-200 bg-white shadow-xs">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wide text-slate-500">
              <tr><th className="px-4 py-3">Gunung</th><th className="px-4 py-3">Lokasi</th><th className="px-4 py-3">Ketinggian</th><th className="px-4 py-3">Kesulitan</th><th className="px-4 py-3">Tiket</th><th className="px-4 py-3 text-right">Aksi</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((m) => (
                <tr key={m.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {m.thumbnail_url ? <img src={m.thumbnail_url} alt="" className="h-11 w-11 rounded-xl object-cover" /> : <div className="h-11 w-11 rounded-xl bg-slate-200" />}
                      <div><div className="font-bold text-slate-900">{m.name}</div><div className="text-[11px] text-slate-400">/{m.slug}</div></div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{m.city || "-"}</td>
                  <td className="px-4 py-3 text-slate-600">{m.altitude.toLocaleString("id-ID")} mdpl</td>
                  <td className="px-4 py-3"><span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${TONE[m.difficulty] ?? "bg-slate-100 text-slate-600"}`}>{m.difficulty}</span></td>
                  <td className="px-4 py-3 text-slate-600">{m.ticket_price ? rupiah(m.ticket_price) : "-"}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1.5">
                      <Link href={`/admin/gunung/${m.slug}`} aria-label="Detail" className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-700 hover:bg-sky-100 hover:text-sky-700"><Eye className="h-4 w-4" /></Link>
<button onClick={() => setDraft(m)} aria-label="Edit" className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-700 hover:bg-emerald-100 hover:text-emerald-700"><Pencil className="h-4 w-4" /></button>
                      <button onClick={() => remove(m)} aria-label="Hapus" className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-700 hover:bg-rose-100 hover:text-rose-600"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && <tr><td colSpan={6} className="px-4 py-10 text-center text-slate-400">Tidak ada data.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {draft && (
        <Modal title={draft.id ? "Edit Gunung" : "Tambah Gunung"} onClose={() => setDraft(null)}>
          <div className="space-y-3">
            <Field label="Nama Gunung"><input className={inputCls} value={draft.name} onChange={(e) => set("name", e.target.value)} placeholder="Gunung Ciremai" /></Field>
            <Field label="Lokasi"><input className={inputCls} value={draft.city} onChange={(e) => set("city", e.target.value)} placeholder="Kuningan / Majalengka" /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Ketinggian (mdpl)"><input type="number" className={inputCls} value={draft.altitude} onChange={(e) => set("altitude", Number(e.target.value))} /></Field>
              <Field label="Harga Tiket (Rp)"><input type="number" className={inputCls} value={draft.ticket_price} onChange={(e) => set("ticket_price", Number(e.target.value))} /></Field>
            </div>
            <Field label="Tingkat Kesulitan">
              <select className={inputCls} value={draft.difficulty} onChange={(e) => set("difficulty", e.target.value)}>{LEVELS.map((x) => <option key={x}>{x}</option>)}</select>
            </Field>
            <Field label="URL Foto"><input className={inputCls} value={draft.thumbnail_url} onChange={(e) => set("thumbnail_url", e.target.value)} placeholder="/assets/uploads/mountains/..." /></Field>
          </div>
          <div className="mt-5 flex gap-2">
            <button onClick={() => setDraft(null)} className="btn h-11 flex-1 rounded-xl border border-slate-300 bg-white text-slate-700">Batal</button>
            <button onClick={save} className="btn h-11 flex-1 rounded-xl border-none bg-emerald-600 text-white hover:bg-emerald-500">Simpan</button>
          </div>
        </Modal>
      )}
    </UnifiedSidebar>
  );
}