"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, Camera, Upload } from "lucide-react";
import { Card } from "@/components/panel/ui";
import { Field, allErrors, areaCls, btnPrimary } from "@/components/panel/form";
import { api, toForm } from "@/lib/api";

export default function UploadBuktiPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [peak, setPeak] = useState<File | null>(null);
  const [act, setAct] = useState<File | null>(null);
  const [desc, setDesc] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function submit() {
    if (!peak || !act) { setErr("Kedua foto wajib diunggah."); return; }
    setBusy(true); setErr(null);
    try { await api(`/bookings/${id}/proof`, { method: "POST", form: toForm({ photo_peak: peak, photo_act: act, description: desc }) }); router.replace(`/user/booking/${id}`); }
    catch (e) { setErr(allErrors(e)); setBusy(false); }
  }
  const pick = (set: (f: File | null) => void) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] ?? null;
    if (f && f.size > 5 * 1024 * 1024) { setErr("Ukuran foto maksimal 5 MB."); e.target.value = ""; set(null); return; }
    if (f && !f.type.startsWith("image/")) { setErr("Berkas harus berupa foto."); e.target.value = ""; set(null); return; }
    setErr(null); set(f);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <Link href={`/user/booking/${id}`} className="hb-mute inline-flex items-center gap-2 text-sm font-bold"><ArrowLeft className="h-4 w-4" /> Detail booking</Link>
      <Card title="Unggah bukti pendakian" sub="Dua foto wajib: di puncak dan saat beraktivitas. Maksimal 5 MB per foto. Setelah admin memverifikasi, sertifikat terbit otomatis.">
        <div className="space-y-4">
          <Field label="Foto di puncak *"><input type="file" accept="image/*" className="file-input file-input-bordered w-full rounded-xl" onChange={pick(setPeak)} /></Field>
          <Field label="Foto aktivitas pendakian *"><input type="file" accept="image/*" className="file-input file-input-bordered w-full rounded-xl" onChange={pick(setAct)} /></Field>
          <Field label="Cerita singkat (opsional)"><textarea className={areaCls} value={desc} onChange={(e) => setDesc(e.target.value)} /></Field>
          {err && <p role="alert" className="rounded-xl bg-rose-500/10 p-3 text-sm font-semibold text-rose-600">{err}</p>}
          <button type="button" disabled={busy} onClick={submit} className={`${btnPrimary} w-full`}>{busy ? <Upload className="h-4 w-4 animate-pulse" /> : <Camera className="h-4 w-4" />} {busy ? "Mengunggah" : "Kirim bukti"}</button>
        </div>
      </Card>
    </div>
  );
}