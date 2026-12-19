"use client";

import Link from "next/link";
import { Award, ExternalLink, Trash2 } from "lucide-react";
import { Card, Empty, LoadError, Skeleton } from "@/components/panel/ui";
import { allErrors } from "@/components/panel/form";
import { useConfirm, useToast } from "@/components/ui/Feedback";
import { api } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import type { Certificate } from "@/lib/types";

const date = (d?: string | null) => (d ? new Date(d).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) : "-");

/** Sertifikat terbit dari API (/admin/certificates). Penerbitan terjadi saat admin menyetujui bukti pendakian. */
export default function AdminSertifikatPage() {
  const { data, error, loading, reload } = useApi<{ data: Certificate[] }>("/admin/certificates");
  const confirm = useConfirm();
  const toast = useToast();

  const remove = async (c: Certificate) => {
    if (!(await confirm({ title: "Hapus sertifikat?", message: `Sertifikat ${c.cert_number} milik ${c.user?.name ?? "pendaki"} akan dihapus. Halaman verifikasinya akan menyatakan sertifikat tidak ditemukan.`, confirmLabel: "Hapus", danger: true }))) return;
    try { await api(`/admin/certificates/${c.id}`, { method: "DELETE" }); toast.success("Sertifikat dihapus."); reload(); }
    catch (err) { toast.error(allErrors(err)); }
  };

  if (error && !data) return <Card><LoadError what="Sertifikat" error={error} onRetry={reload} /></Card>;
  if (loading || !data) return <Skeleton className="h-72" />;
  if (data.data.length === 0) return <Card><Empty text="Belum ada sertifikat terbit. Sertifikat muncul setelah bukti pendakian disetujui." icon={Award} action={<Link href="/admin/bukti" className="hb-btn hb-btn-ghost">Buka verifikasi bukti</Link>} /></Card>;

  return (
    <div className="hb-card overflow-x-auto p-0">
      <table className="w-full min-w-[680px] text-left text-sm">
        <caption className="sr-only">Daftar sertifikat digital</caption>
        <thead><tr className="hb-mute border-b border-[var(--hb-line)] text-xs"><th className="px-4 py-3 font-bold">No. sertifikat</th><th className="px-4 py-3 font-bold">Pendaki</th><th className="px-4 py-3 font-bold">Gunung</th><th className="px-4 py-3 font-bold">Tanggal mendaki</th><th className="px-4 py-3 text-right font-bold">Aksi</th></tr></thead>
        <tbody className="divide-y divide-[var(--hb-line)]">
          {data.data.map((c) => (
            <tr key={c.id}>
              <td className="hb-num px-4 py-3 text-xs font-semibold">{c.cert_number}{!c.is_valid && <span className="hb-tone-rose hb-chip ml-2 rounded px-1.5 py-0.5 text-[10px] font-bold">Dicabut</span>}</td>
              <td className="px-4 py-3 font-semibold">{c.user?.name ?? "-"}</td>
              <td className="px-4 py-3">{c.mountain?.name ?? "-"}</td>
              <td className="px-4 py-3">{date(c.hike_date)}</td>
              <td className="px-4 py-3"><div className="flex justify-end gap-1.5">
                <Link href={`/sertifikat/verifikasi/${encodeURIComponent(c.cert_number)}`} aria-label={`Buka verifikasi ${c.cert_number}`} className="flex h-11 w-11 items-center justify-center rounded-[var(--hb-r-md)] border border-[var(--hb-line)] hover:bg-[var(--hb-surface-2)]"><ExternalLink className="h-4 w-4" aria-hidden /></Link>
                <button type="button" onClick={() => void remove(c)} aria-label={`Hapus ${c.cert_number}`} className="flex h-11 w-11 items-center justify-center rounded-[var(--hb-r-md)] border border-[var(--hb-line)] text-[var(--hb-danger)] hover:bg-[var(--hb-surface-2)]"><Trash2 className="h-4 w-4" aria-hidden /></button>
              </div></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
