"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, Award, Camera, Map as MapIcon } from "lucide-react";
import StatusFlow from "@/components/booking/StatusFlow";
import MemberList from "@/components/booking/MemberList";
import { Card, Empty, Skeleton, StatusBadge } from "@/components/panel/ui";
import { allErrors } from "@/components/panel/form";
import { api, formatDate, rupiah } from "@/lib/api";
import type { Booking } from "@/lib/types";
import { useApi } from "@/lib/useApi";
import { useConfirm, useToast } from "@/components/ui/Feedback";

export default function UserBookingDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data, error, loading, reload } = useApi<{ data: Booking }>(`/bookings/${id}`);
  const [msg, setMsg] = useState<string | null>(null);
  const b = data?.data;
  const confirm = useConfirm();
  const toast = useToast();

  async function cancel() {
    if (!(await confirm({ title: "Batalkan booking?", message: "Booking ini akan dibatalkan dan tidak dapat dikembalikan.", confirmLabel: "Ya, batalkan", cancelLabel: "Kembali", danger: true }))) return;
    try { await api(`/bookings/${id}/cancel`, { method: "PATCH" }); reload(); toast.success("Booking dibatalkan."); } catch (e) { setMsg(allErrors(e)); }
  }

  if (loading) return <Skeleton className="h-96" />;
  if (error || !b) return <Card><Empty kind={error ? "error" : "empty"} text={error ?? "Booking tidak ditemukan."} action={<Link href="/user/booking" className="hb-btn hb-btn-ghost">Kembali ke Booking Saya</Link>} /></Card>;
  const PAY: Record<string, string> = { qris: "QRIS", transfer_bank: "Transfer bank", ewallet: "E-wallet", tunai: "Tunai di pos" };
  const PROOF: Record<string, [string, string]> = { approved: ["Terverifikasi", "hb-tone-emerald"], rejected: ["Ditolak", "hb-tone-rose"], pending: ["Menunggu verifikasi", "hb-tone-amber"] };
  const canProof = (b.status === "approved" || b.status === "ongoing") && (!b.proof || b.proof.status === "rejected");
  const rows: [string, string][] = [
    ["Kode booking", b.booking_code], ["Gunung", b.mountain?.name ?? "-"], ["Jenis", b.hiking_type === "camp" ? "Camp" : "Tektok"], ["Jalur", b.trail ?? "-"],
    ["Tanggal", b.hike_end_date ? `${formatDate(b.hike_date)} s/d ${formatDate(b.hike_end_date)}` : formatDate(b.hike_date)], ["Peserta", `${b.participants} orang`],
    ["Pendaki utama", `${b.full_name} (${b.phone})`], ["Kontak darurat", `${b.emergency_name} (${b.emergency_phone})`], ["Pembayaran", PAY[b.payment_method] ?? b.payment_method], ["Total", rupiah(b.total_price)],
  ];

  return (
    <div className="space-y-4">
      <Link href="/user/booking" className="hb-mute inline-flex items-center gap-2 text-sm font-bold"><ArrowLeft className="h-4 w-4" /> Booking saya</Link>
      <Card title={b.mountain?.name} sub={`Dibuat ${formatDate(b.created_at)}`} action={<StatusBadge status={b.status} />}><StatusFlow status={b.status} />
        {b.admin_notes && <p className="hb-tone-amber hb-chip mt-3 rounded-2xl p-3 text-sm font-semibold">Catatan admin: {b.admin_notes}</p>}
        {b.proof?.status === "rejected" && <p className="hb-tone-rose hb-chip mt-3 rounded-2xl p-3 text-sm font-semibold">Bukti ditolak: {b.proof.reject_note}. Silakan unggah ulang.</p>}
        {b.proof?.status === "pending" && <p className="hb-tone-sky hb-chip mt-3 rounded-2xl p-3 text-sm font-semibold">Bukti sudah diunggah dan menunggu verifikasi admin.</p>}
      </Card>
      <Card title="Rincian"><dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">{rows.map(([k, v]) => <div key={k} className="flex justify-between gap-4 border-b border-[var(--p-card-b)] py-1.5"><dt className="hb-mute">{k}</dt><dd className="text-right font-bold">{v}</dd></div>)}</dl></Card>
      {(b.members?.length ?? 0) > 0 && <Card title="Anggota rombongan" sub={`Peserta 1 adalah ${b.full_name} (ketua).`}><MemberList members={b.members ?? []} /></Card>}
      {b.proof && (
        <Card title="Bukti pendakian" action={<span className={`${(PROOF[b.proof.status] ?? PROOF.pending)[1]} hb-chip inline-flex rounded-[var(--hb-r-sm)] px-2 py-0.5 text-[11px] font-bold`}>{(PROOF[b.proof.status] ?? PROOF.pending)[0]}</span>}>
          <div className="grid grid-cols-2 gap-3">
            {[["Foto di puncak", b.proof.photo_peak_url], ["Foto aktivitas", b.proof.photo_act_url]].map(([label, src]) => (
              <figure key={label}>
                {src
                  // eslint-disable-next-line @next/next/no-img-element
                  ? <img src={src} alt={label ?? ""} loading="lazy" className="h-40 w-full rounded-[var(--hb-r-md)] object-cover sm:h-56" />
                  : <div className="hb-mute flex h-40 items-center justify-center rounded-[var(--hb-r-md)] bg-[var(--hb-surface-2)] text-xs sm:h-56">Foto tidak tersedia</div>}
                <figcaption className="hb-mute mt-1 text-[11px] font-semibold">{label}</figcaption>
              </figure>
            ))}
          </div>
          {b.proof.description && <p className="mt-3 whitespace-pre-line text-sm">{b.proof.description}</p>}
        </Card>
      )}
      {msg && <p role="alert" className="rounded-xl bg-rose-500/10 p-3 text-sm font-semibold text-rose-600">{msg}</p>}
      <div className="flex flex-wrap gap-2">
        {b.status === "pending" && <button type="button" onClick={cancel} className="btn rounded-xl border border-rose-400 bg-transparent text-rose-600">Batalkan booking</button>}
        {["approved", "ongoing", "completed"].includes(b.status) && <Link href="/user/peta-offline" className="btn rounded-xl border-none bg-sky-600 text-white"><MapIcon className="h-4 w-4" /> Peta offline</Link>}
        {canProof && <Link href={`/user/booking/${b.id}/bukti`} className="hb-btn hb-btn-primary"><Camera className="h-4 w-4" aria-hidden /> Unggah bukti pendakian</Link>}
        {b.certificate && <Link href="/user/sertifikat" className="btn rounded-xl border-none bg-amber-500 text-white"><Award className="h-4 w-4" /> Lihat sertifikat {b.certificate.cert_number}</Link>}
      </div>
    </div>
  );
}