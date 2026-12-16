"use client";

import { useState } from "react";
import { Check, X } from "lucide-react";
import { Card, Empty, Skeleton, StatusBadge } from "@/components/panel/ui";
import { Modal, Pager, allErrors, areaCls, btnGhost, inputCls } from "@/components/panel/form";
import { api, formatDate } from "@/lib/api";
import { pageInfo, type Paged } from "@/lib/types";
import { useApi } from "@/lib/useApi";

interface Proof { id: number; status: string; description: string | null; photo_peak_url: string | null; photo_act_url: string | null; reject_note: string | null; created_at: string; user?: { name: string }; booking?: { booking_code: string; hike_date: string; mountain_name: string | null } }

export default function AdminProofsPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("pending");
  const { data, error, loading, reload } = useApi<Paged<Proof>>(`/admin/proofs?page=${page}&per_page=12${status ? `&status=${status}` : ""}`);
  const [rej, setRej] = useState<Proof | null>(null);
  const [note, setNote] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const info = pageInfo(data);

  async function approve(p: Proof) {
    if (!window.confirm("Setujui bukti ini? Booking ditandai selesai dan sertifikat terbit.")) return;
    try { await api(`/admin/proofs/${p.id}/approve`, { method: "PATCH" }); setMsg(null); reload(); } catch (e) { setMsg(allErrors(e)); }
  }
  async function reject() {
    if (!rej) return;
    try { await api(`/admin/proofs/${rej.id}/reject`, { method: "PATCH", json: { reject_note: note || undefined } }); setRej(null); setNote(""); reload(); } catch (e) { setMsg(allErrors(e)); }
  }

  return (
    <div className="space-y-4">
      <Card title="Verifikasi Bukti Pendakian" sub="Periksa foto puncak dan foto aktivitas. Bukti yang disetujui menerbitkan sertifikat otomatis.">
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} aria-label="Filter status" className={`${inputCls} sm:w-56`}><option value="pending">Menunggu</option><option value="approved">Disetujui</option><option value="rejected">Ditolak</option><option value="">Semua</option></select>
        {msg && <p role="alert" className="mt-3 rounded-xl bg-rose-500/10 p-3 text-sm font-semibold text-rose-600">{msg}</p>}
      </Card>
      {loading ? <Skeleton className="h-64" /> : error ? <Empty text={error} /> : !data?.data.length ? <Card><Empty text="Tidak ada bukti pada filter ini." /></Card> : (
        <div className="grid gap-4 lg:grid-cols-2">{data.data.map((p) => (
          <Card key={p.id} className="space-y-3">
            <div className="flex items-center justify-between gap-2"><div><p className="font-black">{p.user?.name}</p><p className="hb-mute text-xs">{p.booking?.mountain_name} &middot; {p.booking?.booking_code} &middot; {formatDate(p.created_at)}</p></div><StatusBadge status={p.status === "pending" ? "pending" : p.status} /></div>
            <div className="grid grid-cols-2 gap-2">{[["Puncak", p.photo_peak_url], ["Aktivitas", p.photo_act_url]].map(([l, u]) => u && <a key={l} href={u} target="_blank" rel="noopener noreferrer" className="relative block overflow-hidden rounded-xl">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={u} alt={`Foto ${l}`} className="h-40 w-full object-cover" /><span className="absolute left-2 top-2 rounded-md bg-black/60 px-2 py-0.5 text-[10px] font-bold text-white">{l}</span></a>)}</div>
            {p.description && <p className="hb-mute text-sm">{p.description}</p>}
            {p.reject_note && <p className="hb-tone-rose hb-chip rounded-xl p-2 text-xs font-semibold">Ditolak: {p.reject_note}</p>}
            {p.status === "pending" && <div className="flex gap-2"><button type="button" onClick={() => { setRej(p); setNote(""); }} className="btn btn-sm flex-1 rounded-xl border-none bg-rose-600 text-white"><X className="h-4 w-4" /> Tolak</button><button type="button" onClick={() => approve(p)} className="btn btn-sm flex-1 rounded-xl border-none bg-emerald-700 text-white"><Check className="h-4 w-4" /> Setujui</button></div>}
          </Card>))}</div>
      )}
      <Pager page={info.page} last={info.last} onPage={setPage} />
      {rej && <Modal title="Tolak bukti" onClose={() => setRej(null)}><textarea className={areaCls} placeholder="Alasan penolakan (dilihat pendaki)" value={note} onChange={(e) => setNote(e.target.value)} /><div className="mt-4 flex gap-2"><button type="button" onClick={() => setRej(null)} className={`${btnGhost} flex-1`}>Batal</button><button type="button" onClick={reject} className="btn flex-1 rounded-xl border-none bg-rose-600 text-white">Tolak bukti</button></div></Modal>}
    </div>
  );
}