"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import UnifiedSidebar from "@/components/UnifiedSidebar";
import { Camera, Upload } from "lucide-react";

export default function UploadBuktiPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [peakPreview, setPeakPreview] = useState<string>("");
  const [actPreview, setActPreview] = useState<string>("");
  const [desc, setDesc] = useState("");

  function handleFile(e: React.ChangeEvent<HTMLInputElement>, setter: (val: string) => void) {
    const file = e.target.files?.[0];
    if (!file) return;
    setter(URL.createObjectURL(file));
  }

  return (
    <UnifiedSidebar role="user">
      <form onSubmit={(e) => { e.preventDefault(); router.push(`/user/booking/${id}`); }} className="max-w-2xl space-y-6">
        <div className="liquid-glass rounded-3xl p-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-black text-slate-900">Upload Bukti Pendakian</h1>
            <p className="text-xs text-slate-600">Setelah diverifikasi admin, sertifikat digital otomatis terbit.</p>
          </div>
          <Link href={`/user/booking/${id}`} className="btn btn-sm rounded-xl">Kembali</Link>
        </div>

        <div className="rounded-3xl bg-white border border-slate-200 p-6 space-y-5">
          <div>
            <label className="font-bold text-sm block mb-2">1. Foto di Puncak *</label>
            <input type="file" accept="image/*" onChange={(e) => handleFile(e, setPeakPreview)} className="file-input file-input-bordered w-full rounded-xl" required />
            {peakPreview && <img src={peakPreview} alt="preview puncak" className="mt-3 h-48 w-full object-cover rounded-2xl" />}
          </div>
          <div>
            <label className="font-bold text-sm block mb-2">2. Foto Aktivitas Pendakian *</label>
            <input type="file" accept="image/*" onChange={(e) => handleFile(e, setActPreview)} className="file-input file-input-bordered w-full rounded-xl" required />
            {actPreview && <img src={actPreview} alt="preview aktivitas" className="mt-3 h-48 w-full object-cover rounded-2xl" />}
          </div>
          <div>
            <label className="font-bold text-sm block mb-2">Deskripsi Pendakian</label>
            <textarea value={desc} onChange={(e) => setDesc(e.target.value)} className="textarea textarea-bordered w-full rounded-xl bg-white" rows={3} placeholder="Ceritakan pengalaman pendakian Anda..." />
          </div>
          <button type="submit" className="btn w-full rounded-xl bg-emerald-600 text-white border-none">
            <Upload className="h-4 w-4" /> Kirim Bukti Pendakian
          </button>
        </div>
      </form>
    </UnifiedSidebar>
  );
}