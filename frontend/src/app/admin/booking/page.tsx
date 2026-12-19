"use client";

import { useMemo, useState } from "react";
import { Check, CheckCheck, ClipboardCheck, CreditCard, Eye, Mountain as MountainIcon, UserRound, X } from "lucide-react";
import StatusFlow from "@/components/booking/StatusFlow";
import MemberList from "@/components/booking/MemberList";
import { Card, Empty, Skeleton, StatusBadge } from "@/components/panel/ui";
import { Field, Modal, Pager, allErrors, areaCls, btnGhost, btnPrimary, inputCls } from "@/components/panel/form";
import { api, formatDate, rupiah } from "@/lib/api";
import { pageInfo, type Booking, type Paged } from "@/lib/types";
import { useApi } from "@/lib/useApi";

const STATUS = ["pending", "approved", "ongoing", "completed", "rejected", "cancelled"];
interface CL { id: number; title: string; items: { id: number; item: string; is_required: boolean }[] }

function Review({ b, onClose, act }: { b: Booking; onClose: () => void; act: (kind: "approve" | "reject" | "complete", id: number, notes?: string) => Promise<void> }) {
  const [tab, setTab] = useState(1);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const cls = useApi<CL[]>("/admin/checklists");
  const detail = useApi<{ data: Booking }>(`/admin/bookings/${b.id}`);
  const d = detail.data?.data ?? b;
  const items = useMemo(() => (cls.data ?? []).flatMap((c) => c.items.map((i) => ({ ...i, group: c.title }))), [cls.data]);
  const done = (d.checklist_ids ?? []);
  const run = async (k: "approve" | "reject" | "complete") => { setBusy(true); await act(k, b.id, note); setBusy(false); };
  const tabs = [{ t: "Gunung", i: MountainIcon }, { t: "Kesiapan", i: ClipboardCheck }, { t: "Data rombongan", i: UserRound }, { t: "Pembayaran", i: CreditCard }];
  const row = (k: string, v: React.ReactNode) => <div className="flex justify-between gap-4 border-b border-[var(--p-card-b)] py-1.5 text-sm"><span className="hb-mute">{k}</span><span className="text-right font-bold">{v}</span></div>;

  return (
    <Modal title={`Tinjau ${b.booking_code}`} onClose={onClose} wide>
      <StatusFlow status={d.status} />
      <div className="mt-4 grid grid-cols-4 gap-1.5" role="tablist" aria-label="Empat langkah booking">
        {tabs.map((x, i) => <button key={x.t} type="button" role="tab" aria-selected={tab === i + 1} onClick={() => setTab(i + 1)} className={`hb-tone-emerald flex flex-col items-center gap-1 rounded-xl p-2 text-[11px] font-bold sm:flex-row sm:justify-center sm:text-xs ${tab === i + 1 ? "bg-[var(--t-bg)] ring-1 ring-[var(--t)]/40" : "hb-mute"}`}><x.i className="h-4 w-4" />{i + 1}. {x.t}</button>)}
      </div>
      <div className="mt-3 min-h-40">
        {tab === 1 && <div>{row("Gunung", d.mountain?.name)}{row("Jenis", d.hiking_type === "camp" ? "Camp" : "Tektok")}{row("Jalur", d.trail ?? "-")}{row("Tanggal naik", formatDate(d.hike_date))}{d.hike_end_date && row("Tanggal turun", formatDate(d.hike_end_date))}{row("Peserta", `${d.participants} orang`)}</div>}
        {tab === 2 && (cls.loading || detail.loading ? <Skeleton className="h-32" /> : items.length === 0 ? <Empty text="Daftar checklist tidak tersedia." /> : (
          <div><p className="hb-mute mb-2 text-xs font-semibold">{done.length} item dicentang pendaki.</p>
            <ul className="grid gap-1 sm:grid-cols-2">{items.filter((i) => done.includes(i.id)).map((i) => <li key={i.id} className="flex items-center gap-2 text-sm"><Check className="h-4 w-4 shrink-0 text-emerald-600" />{i.item}</li>)}</ul>
            {items.filter((i) => i.is_required && !done.includes(i.id)).length > 0 && <p className="hb-tone-rose hb-chip mt-3 rounded-xl p-2 text-xs font-bold">Ada item wajib yang tidak tercentang pada checklist saat ini.</p>}</div>))}
        {tab === 3 && <div>{row("Nama", d.full_name)}{row("NIK", d.nik)}{row("HP", d.phone)}{row("Email", d.email ?? "-")}{row("Pengalaman", d.experience ?? "-")}{row("Kontak darurat", `${d.emergency_name} (${d.emergency_phone})${d.emergency_relation ? `, ${d.emergency_relation}` : ""}`)}{row("Catatan medis", d.medical_notes ?? "-")}
          {(d.members?.length ?? 0) > 0 && <div className="mt-4"><p className="mb-2 text-sm font-extrabold">Anggota rombongan ({d.members?.length} orang)</p><MemberList members={d.members ?? []} showPrivate /></div>}
          {detail.loading && d.participants > 1 && !d.members && <Skeleton className="mt-4 h-24" />}</div>}
        {tab === 4 && <div>{row("Metode", d.payment_method.replace("_", " "))}{row("Total", rupiah(d.total_price))}{row("Status", <StatusBadge status={d.status} />)}{d.admin_notes && row("Catatan admin", d.admin_notes)}
          {d.proof && <div className="mt-3 grid grid-cols-2 gap-2">{[d.proof.photo_peak_url, d.proof.photo_act_url].map((u, i) => u && /* eslint-disable-next-line @next/next/no-img-element */ <img key={i} src={u} alt={i ? "Foto aktivitas" : "Foto puncak"} className="h-36 w-full rounded-xl object-cover" />)}</div>}</div>}
      </div>
      {(d.status === "pending") && <Field label="Alasan penolakan (opsional)" className="mt-3"><textarea className={areaCls} value={note} onChange={(e) => setNote(e.target.value)} /></Field>}
      <div className="mt-4 flex flex-wrap justify-end gap-2">
        <button type="button" onClick={onClose} className={btnGhost}>Tutup</button>
        {d.status === "pending" && <><button type="button" disabled={busy} onClick={() => run("reject")} className={`${btnGhost} text-[var(--hb-danger)]`}><X className="h-4 w-4" aria-hidden /> Tolak</button><button type="button" disabled={busy} onClick={() => run("approve")} className={btnPrimary}><Check className="h-4 w-4" /> Setujui</button></>}
        {(d.status === "approved" || d.status === "ongoing") && <button type="button" disabled={busy} onClick={() => run("complete")} className={btnPrimary}><CheckCheck className="h-4 w-4" /> Tandai selesai</button>}
      </div>
    </Modal>
  );
}

export default function AdminBookingsPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const { data, error, loading, reload } = useApi<Paged<Booking>>(`/admin/bookings?page=${page}&per_page=15${status ? `&status=${status}` : ""}`);
  const [open, setOpen] = useState<Booking | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const info = pageInfo(data);

  async function act(kind: "approve" | "reject" | "complete", id: number, notes?: string) {
    try { await api(`/admin/bookings/${id}/${kind}`, { method: "PATCH", json: kind === "reject" ? { admin_notes: notes || undefined } : undefined }); setOpen(null); setMsg(null); reload(); }
    catch (e) { setMsg(allErrors(e)); }
  }

  return (
    <div className="space-y-4">
      <section className="hb-card flex flex-wrap items-center justify-between gap-3 p-4">
        <p className="hb-mute text-sm"><span className="hb-num font-bold text-[var(--hb-ink)]">{info.total}</span> pemesanan. Buka tinjauan untuk melihat empat langkah booking sebelum menyetujui.</p>
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} aria-label="Filter status" className={`${inputCls} sm:w-56`}><option value="">Semua status</option>{STATUS.map((s) => <option key={s}>{s}</option>)}</select>
              </section>
      {msg && <p role="alert" className="hb-tone-rose hb-chip rounded-[var(--hb-r-md)] p-3 text-sm font-semibold">{msg}</p>}
      {loading ? <Skeleton className="h-64" /> : error ? <Card><Empty kind="error" text={error} action={<button type="button" onClick={reload} className="hb-btn hb-btn-ghost">Coba lagi</button>} /></Card> : (
        <div className="hb-card overflow-x-auto p-0"><table className="w-full min-w-[760px] text-left text-sm">
          <thead><tr className="hb-mute border-b border-[var(--hb-line)] text-xs">{["Kode", "Pendaki", "Gunung", "Tanggal", "Total", "Status", "Aksi"].map((h) => <th key={h} className="px-4 py-3 font-bold">{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-[var(--p-card-b)]">{(data?.data ?? []).map((b) => (
            <tr key={b.id}><td className="hb-num px-4 py-3 text-xs">{b.booking_code}</td><td className="px-4 py-3 font-semibold">{b.user?.name ?? b.full_name}</td><td className="px-4 py-3">{b.mountain?.name}</td><td className="px-4 py-3">{formatDate(b.hike_date)}</td><td className="px-4 py-3">{rupiah(b.total_price)}</td><td className="px-4 py-3"><StatusBadge status={b.status} /></td>
              <td className="px-4 py-3"><button type="button" onClick={() => setOpen(b)} aria-label={`Tinjau ${b.booking_code}`} className="flex h-11 w-11 items-center justify-center rounded-[var(--hb-r-md)] border border-[var(--hb-line)] hover:bg-[var(--hb-surface-2)]"><Eye className="h-4 w-4" aria-hidden /></button></td></tr>))}
            {!data?.data.length && <tr><td colSpan={7} className="hb-mute px-4 py-10 text-center">{status ? "Tidak ada booking dengan status ini." : "Belum ada booking."}</td></tr>}</tbody></table></div>
      )}
      <Pager page={info.page} last={info.last} onPage={setPage} />
      {open && <Review b={open} onClose={() => setOpen(null)} act={act} />}
    </div>
  );
}