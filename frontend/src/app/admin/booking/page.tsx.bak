"use client";

import { useEffect, useMemo, useState } from "react";
import { Plus, Search, Pencil, Trash2, Check, X } from "lucide-react";
import UnifiedSidebar from "@/components/UnifiedSidebar";
import { Field, Modal, inputCls, useStore } from "@/components/admin/Crud";
import { MOCK_MOUNTAINS } from "@/lib/mockData";

type B = { id: number; code: string; user: string; mountain: string; date: string; type: string; people: number; status: string };

const STATUS = ["Pending", "Disetujui", "Ditolak", "Berjalan", "Selesai"];
const TONE: Record<string, string> = {
  Pending: "bg-amber-100 text-amber-700", Disetujui: "bg-emerald-100 text-emerald-700", Ditolak: "bg-rose-100 text-rose-700",
  Berjalan: "bg-sky-100 text-sky-700", Selesai: "bg-lime-100 text-lime-800",
};
const SEED: B[] = [
  { id: 1, code: "HB4E2C9785", user: "Rina Maharani", mountain: "Gunung Salak", date: "2026-12-20", type: "Camp", people: 3, status: "Pending" },
  { id: 2, code: "HB38E6008A", user: "Dimas Pratama", mountain: "Gunung Ciremai", date: "2026-12-18", type: "Camp", people: 2, status: "Disetujui" },
  { id: 3, code: "HB91A7C3D2", user: "Salsa Nur", mountain: "Gunung Papandayan", date: "2026-12-14", type: "Tektok", people: 4, status: "Berjalan" },
  { id: 4, code: "HB22F10B6E", user: "Agus Setiawan", mountain: "Gunung Cikuray", date: "2026-11-30", type: "Tektok", people: 1, status: "Selesai" },
  { id: 5, code: "HB7C5D4E19", user: "Wulan Sari", mountain: "Gunung Salak", date: "2026-12-05", type: "Camp", people: 5, status: "Ditolak" },
];
const code = () => "HB" + Math.random().toString(16).slice(2, 10).toUpperCase();
const EMPTY: B = { id: 0, code: "", user: "", mountain: "", date: "", type: "Tektok", people: 1, status: "Pending" };
const fmt = (d: string) => (d ? new Date(d).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) : "-");

export default function AdminBookingPage() {
  const [items, setItems] = useStore<B>("hb_admin_bookings", SEED);
  const [names, setNames] = useState<string[]>(MOCK_MOUNTAINS.map((m) => m.name));
  const [q, setQ] = useState("");
  const [st, setSt] = useState("Semua");
  const [draft, setDraft] = useState<B | null>(null);

  useEffect(() => {
    try {
      const r = localStorage.getItem("hb_admin_mountains");
      if (r) { const a = (JSON.parse(r) as { name: string }[]).map((x) => x.name); if (a.length) setNames(a); }
    } catch { /* abaikan */ }
  }, []);

  const rows = useMemo(
    () => items.filter((b) => (st === "Semua" || b.status === st) && (b.user + b.code + b.mountain).toLowerCase().includes(q.toLowerCase())),
    [items, q, st],
  );
  const setStatus = (id: number, status: string) => setItems((s) => s.map((x) => (x.id === id ? { ...x, status } : x)));

  function save() {
    if (!draft || !draft.user.trim() || !draft.mountain) return;
    setItems((s) => (draft.id ? s.map((x) => (x.id === draft.id ? draft : x)) : [{ ...draft, id: Date.now(), code: code() }, ...s]));
    setDraft(null);
  }
  function remove(b: B) {
    if (window.confirm(`Hapus booking ${b.code}?`)) setItems((s) => s.filter((x) => x.id !== b.id));
  }
  const set = (k: keyof B, v: string | number) => setDraft((d) => (d ? { ...d, [k]: v } : d));

  return (
    <UnifiedSidebar role="admin">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
          <div>
            <h1 className="text-xl font-black text-slate-900 sm:text-2xl">Kelola Booking</h1>
            <p className="text-xs text-slate-500 sm:text-sm">{items.filter((b) => b.status === "Pending").length} menunggu persetujuan dari {items.length} booking</p>
          </div>
          <button onClick={() => setDraft({ ...EMPTY, mountain: names[0] ?? "" })} className="btn h-11 rounded-xl border-none bg-emerald-600 px-5 text-white hover:bg-emerald-500"><Plus className="h-4 w-4" /> Tambah Booking</button>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari kode, nama, atau gunung..." className={`${inputCls} pl-9`} />
          </div>
          <select value={st} onChange={(e) => setSt(e.target.value)} className={`${inputCls} sm:w-48`}>
            {["Semua", ...STATUS].map((x) => <option key={x}>{x}</option>)}
          </select>
        </div>

        <div className="overflow-x-auto rounded-3xl border border-slate-200 bg-white shadow-xs">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wide text-slate-500">
              <tr><th className="px-4 py-3">Kode</th><th className="px-4 py-3">Pendaki</th><th className="px-4 py-3">Gunung</th><th className="px-4 py-3">Tanggal</th><th className="px-4 py-3">Jenis</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Aksi</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((b) => (
                <tr key={b.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 font-mono text-xs font-bold text-slate-700">{b.code}</td>
                  <td className="px-4 py-3"><div className="font-bold text-slate-900">{b.user}</div><div className="text-[11px] text-slate-400">{b.people} orang</div></td>
                  <td className="px-4 py-3 text-slate-600">{b.mountain}</td>
                  <td className="px-4 py-3 text-slate-600">{fmt(b.date)}</td>
                  <td className="px-4 py-3 text-slate-600">{b.type}</td>
                  <td className="px-4 py-3"><span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${TONE[b.status]}`}>{b.status}</span></td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1.5">
                      {b.status === "Pending" && (
                        <>
                          <button onClick={() => setStatus(b.id, "Disetujui")} aria-label="Setujui" className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 hover:bg-emerald-200"><Check className="h-4 w-4" /></button>
                          <button onClick={() => setStatus(b.id, "Ditolak")} aria-label="Tolak" className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-100 text-rose-600 hover:bg-rose-200"><X className="h-4 w-4" /></button>
                        </>
                      )}
                      <button onClick={() => setDraft(b)} aria-label="Edit" className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200"><Pencil className="h-4 w-4" /></button>
                      <button onClick={() => remove(b)} aria-label="Hapus" className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-700 hover:bg-rose-100 hover:text-rose-600"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && <tr><td colSpan={7} className="px-4 py-10 text-center text-slate-400">Tidak ada data.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {draft && (
        <Modal title={draft.id ? `Edit ${draft.code}` : "Tambah Booking"} onClose={() => setDraft(null)}>
          <div className="space-y-3">
            <Field label="Nama Pendaki"><input className={inputCls} value={draft.user} onChange={(e) => set("user", e.target.value)} /></Field>
            <Field label="Gunung">
              <select className={inputCls} value={draft.mountain} onChange={(e) => set("mountain", e.target.value)}>
                {names.map((n) => <option key={n}>{n}</option>)}
              </select>
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Tanggal Naik"><input type="date" className={inputCls} value={draft.date} onChange={(e) => set("date", e.target.value)} /></Field>
              <Field label="Jumlah Orang"><input type="number" min={1} className={inputCls} value={draft.people} onChange={(e) => set("people", Math.max(1, Number(e.target.value)))} /></Field>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Jenis"><select className={inputCls} value={draft.type} onChange={(e) => set("type", e.target.value)}><option>Tektok</option><option>Camp</option></select></Field>
              <Field label="Status"><select className={inputCls} value={draft.status} onChange={(e) => set("status", e.target.value)}>{STATUS.map((x) => <option key={x}>{x}</option>)}</select></Field>
            </div>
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