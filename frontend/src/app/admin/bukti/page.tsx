"use client";

import { useState } from "react";
import { Check, X } from "lucide-react";
import { Card, Empty, Skeleton, StatusBadge } from "@/components/panel/ui";
import { Modal, Pager, allErrors, areaCls, btnGhost, btnPrimary, inputCls } from "@/components/panel/form";
import { api, formatDate } from "@/lib/api";
import { pageInfo, type Paged } from "@/lib/types";
import { useApi } from "@/lib/useApi";
import { useConfirm, useToast } from "@/components/ui/Feedback";

interface Proof { id: number; status: string; description: string | null; photo_peak_url: string | null; photo_act_url: string | null; reject_note: string | null; created_at: string; user?: { name: string }; booking?: { booking_code: string; hike_date: string; mountain_name: string | null } }

export default function AdminProofsPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("pending");
  const { data, error, loading, reload } = useApi<Paged<Proof>>(`/admin/proofs?page=${page}&per_page=12${status ? `&status=${status}` : ""}`);
  const [rej, setRej] = useState<Proof | null>(null);
  const [note, setNote] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const info = pageInfo(data);
  const confirm = useConfirm();
  const toast = useToast();

  async function approve(p: Proof) {
    if (!(await confirm({ title: "Setujui bukti?", message: "Booking ditandai selesai dan sertifikat pendaki terbit otomatis.", confirmLabel: "Setujui" }))) return;
    try { await api(`/admin/proofs/${p.id}/approve`, { method: "PATCH" }); setMsg(null); reload(); toast.success("Bukti disetujui, sertifikat diterbitkan."); } catch (e) { setMsg(allErrors(e)); }
  }
  async function reject() {
    if (!rej) return;
    try { await api(`/admin/proofs/${rej.id}/reject`, { method: "PATCH", json: { reject_note: note || undefined } }); setRej(null); setNote(""); reload(); } catch (e) { setMsg(allErrors(e)); }
  }

  return (
    <div className="space-y-4">
      <section className="hb-card flex flex-wrap items-center justify-between gap-3 p-4">
        <p className="hb-mute max-w-xl text-sm">Periksa foto puncak dan foto aktivitas. Bukti yang disetujui menerbitkan sertifikat otomatis.</p>
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} aria-label="Filter status" className={`${inputCls} sm:w-56`}><option value="pending">Menunggu</option><option value="approved">Disetujui</option><option value="rejected">Ditolak</option><option value="">Semua</option></select>
              </section>
      {msg && <p role="alert" className="hb-tone-rose hb-chip rounded-[var(--hb-r-md)] p-3 text-sm font-semibold">{msg}</p>}
      {loading ? <Skeleton className="h-64" /> : error ? <Card><Empty kind="error" text={error} action={<button type="button" onClick={reload} className={btnGhost}>Coba lagi</button>} /></Card> : !data?.data.length ? <Card><Empty title={status === "pending" ? "Antrean kosong" : undefined} text={status === "pending" ? "Tidak ada bukti yang menunggu verifikasi." : "Tidak ada bukti pada filter ini."} /></Card> : (
        <div className="grid gap-4 lg:grid-cols-2">{data.data.map((p) => (
          <Card key={p.id} className="space-y-3">
            <div className="flex items-center justify-between gap-2"><div><p className="font-extrabold">{p.user?.name}</p><p className="hb-mute text-xs">{p.booking?.mountain_name} &middot; <span className="hb-num">{p.booking?.booking_code}</span> &middot; {formatDate(p.created_at)}</p></div><StatusBadge status={p.status === "pending" ? "pending" : p.status} /></div>
            <div className="grid grid-cols-2 gap-2">{[["Puncak", p.photo_peak_url], ["Aktivitas", p.photo_act_url]].map(([l, u]) => u && <a key={l} href={u} target="_blank" rel="noopener noreferrer" className="relative block overflow-hidden rounded-[var(--hb-r-md)]">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={u} alt={`Foto ${l}`} className="h-40 w-full object-cover" /><span className="absolute left-2 top-2 rounded-[var(--hb-r-sm)] bg-black/60 px-2 py-0.5 text-[10px] font-bold text-white">{l}</span></a>)}</div>
            {p.description && <p className="hb-mute text-sm">{p.description}</p>}
            {p.reject_note && <p className="hb-tone-rose hb-chip rounded-[var(--hb-r-md)] p-2 text-xs font-semibold">Ditolak: {p.reject_note}</p>}
            {p.status === "pending" && <div className="flex gap-2"><button type="button" onClick={() => { setRej(p); setNote(""); }} className={`${btnGhost} flex-1 text-[var(--hb-danger)]`}><X className="h-4 w-4" aria-hidden /> Tolak</button><button type="button" onClick={() => approve(p)} className={`${btnPrimary} flex-1`}><Check className="h-4 w-4" aria-hidden /> Setujui</button></div>}
          </Card>))}</div>
      )}
      <Pager page={info.page} last={info.last} onPage={setPage} />
      {rej && <Modal title="Tolak bukti" onClose={() => setRej(null)}><textarea className={areaCls} placeholder="Alasan penolakan (dilihat pendaki)" value={note} onChange={(e) => setNote(e.target.value)} /><div className="mt-4 flex gap-2"><button type="button" onClick={() => setRej(null)} className={`${btnGhost} flex-1`}>Batal</button><button type="button" onClick={reject} className="btn min-h-11 flex-1 rounded-[var(--hb-r-md)] border-none bg-[var(--hb-danger)] text-[var(--hb-surface)]">Tolak bukti</button></div></Modal>}
    </div>
  );
}