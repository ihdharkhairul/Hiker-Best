"use client";

import { useState } from "react";
import UnifiedSidebar from "@/components/UnifiedSidebar";
import { MOCK_EQUIPMENT } from "@/lib/userMockData";
import { Plus, Trash2 } from "lucide-react";

export default function AdminPeralatanPage() {
  const [items, setItems] = useState(MOCK_EQUIPMENT);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Wajib");

  function addItem(e: React.FormEvent) {
    e.preventDefault();
    if (!name) return;
    setItems([{ id: Date.now(), name, category, desc: "Peralatan standar pendakian", essential: true }, ...items]);
    setName("");
  }

  return (
    <UnifiedSidebar role="admin">
      <div className="space-y-6">
        <div className="liquid-glass rounded-3xl p-6"><h1 className="text-2xl font-black text-slate-900">Kelola Referensi Peralatan</h1></div>
        <form onSubmit={addItem} className="rounded-3xl bg-white border border-slate-200 p-5 flex flex-wrap gap-3">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nama Peralatan" className="input input-bordered input-sm rounded-xl bg-white flex-1" required />
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="select select-bordered select-sm rounded-xl bg-white">
            <option>Wajib</option><option>Pakaian</option><option>Logistik</option><option>Obat-obatan</option><option>Darurat</option>
          </select>
          <button className="btn btn-sm rounded-xl bg-emerald-600 text-white border-none"><Plus className="h-4 w-4" /> Tambah</button>
        </form>
        <div className="rounded-3xl bg-white border border-slate-200 p-5 overflow-x-auto">
          <table className="table">
            <thead><tr><th>Peralatan</th><th>Kategori</th><th>Deskripsi</th><th>Aksi</th></tr></thead>
            <tbody>
              {items.map((i) => (
                <tr key={i.id}>
                  <td className="font-bold">{i.name}</td>
                  <td><span className="badge badge-success badge-soft">{i.category}</span></td>
                  <td className="text-xs text-slate-500">{i.desc}</td>
                  <td><button onClick={() => setItems(items.filter((x) => x.id !== i.id))} className="btn btn-xs btn-ghost text-rose-600"><Trash2 className="h-3.5 w-3.5" /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </UnifiedSidebar>
  );
}