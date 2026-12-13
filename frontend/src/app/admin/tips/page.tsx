"use client";

import { useState } from "react";
import UnifiedSidebar from "@/components/UnifiedSidebar";
import { MOCK_TIPS } from "@/lib/mockData";
import { Plus, Trash2 } from "lucide-react";

export default function AdminTipsPage() {
  const [tips, setTips] = useState(MOCK_TIPS);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<"Persiapan" | "Peralatan" | "Survival" | "Kesehatan" | "Darurat">("Persiapan");

  function addTip(e: React.FormEvent) {
    e.preventDefault();
    if (!title) return;
    setTips([{ ...MOCK_TIPS[0], id: Date.now(), title, slug: title.toLowerCase().replace(/\s+/g, "-"), category, views: 0 }, ...tips]);
    setTitle("");
  }

  return (
    <UnifiedSidebar role="admin">
      <div className="space-y-6">
        <div className="liquid-glass rounded-3xl p-6"><h1 className="text-2xl font-black text-slate-900">Kelola Artikel Tips Mendaki</h1></div>
        <form onSubmit={addTip} className="rounded-3xl bg-white border border-slate-200 p-5 flex flex-wrap gap-3">
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Judul Artikel Baru" className="input input-bordered input-sm rounded-xl bg-white flex-1" required />
          <select value={category} onChange={(e) => setCategory(e.target.value as any)} className="select select-bordered select-sm rounded-xl bg-white">
            <option>Persiapan</option><option>Peralatan</option><option>Survival</option><option>Kesehatan</option><option>Darurat</option>
          </select>
          <button className="btn btn-sm rounded-xl bg-emerald-600 text-white border-none"><Plus className="h-4 w-4" /> Tambah</button>
        </form>
        <div className="rounded-3xl bg-white border border-slate-200 p-5 overflow-x-auto">
          <table className="table">
            <thead><tr><th>Judul</th><th>Kategori</th><th>Views</th><th>Aksi</th></tr></thead>
            <tbody>
              {tips.map((t) => (
                <tr key={t.id}>
                  <td className="font-bold">{t.title}</td>
                  <td><span className="badge badge-warning badge-soft">{t.category}</span></td>
                  <td>{t.views}</td>
                  <td><button onClick={() => setTips(tips.filter((x) => x.id !== t.id))} className="btn btn-xs btn-ghost text-rose-600"><Trash2 className="h-3.5 w-3.5" /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </UnifiedSidebar>
  );
}