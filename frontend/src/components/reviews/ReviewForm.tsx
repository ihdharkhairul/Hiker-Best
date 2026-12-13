"use client";

import { useEffect, useMemo, useState } from "react";
import { ImagePlus, Send, Star, X } from "lucide-react";
import { api, errMsg, toForm } from "@/lib/api";

export const MOUNTAIN_CATEGORIES = ["Jalur", "Pemandangan", "Fasilitas", "Keamanan", "Kebersihan", "Pelayanan"];
export const PLATFORM_CATEGORIES = ["Booking", "Aplikasi", "Layanan", "Saran"];
const MAX_PHOTOS = 4;
const MAX_MB = 4;
const LABELS = ["", "Buruk", "Kurang", "Cukup", "Bagus", "Luar biasa"];

interface Props {
  type: "mountain" | "platform";
  bookingId?: number;
  heading: string;
  onDone: () => void;
  onCancel?: () => void;
}

/** Form tulis ulasan: rating, kategori, teks, dan sampai 4 foto (seperti ulasan produk marketplace). */
export default function ReviewForm({ type, bookingId, heading, onDone, onCancel }: Props) {
  const cats = type === "platform" ? PLATFORM_CATEGORIES : MOUNTAIN_CATEGORIES;
  const [rating, setRating] = useState(0);
  const [category, setCategory] = useState(cats[0]);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const previews = useMemo(() => files.map((f) => URL.createObjectURL(f)), [files]);
  useEffect(() => () => previews.forEach(URL.revokeObjectURL), [previews]);

  function pick(list: FileList | null) {
    if (!list) return;
    const next = [...files];
    for (const f of Array.from(list)) {
      if (!f.type.startsWith("image/")) { setError("Hanya file gambar yang diperbolehkan."); continue; }
      if (f.size > MAX_MB * 1024 * 1024) { setError(`Ukuran foto maksimal ${MAX_MB} MB.`); continue; }
      if (next.length < MAX_PHOTOS) next.push(f);
    }
    setFiles(next);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (rating < 1) return setError("Pilih rating bintang dulu.");
    if (body.trim().length < 10) return setError("Ulasan minimal 10 karakter.");
    setBusy(true);
    try {
      await api("/reviews", { method: "POST", form: toForm({ type, booking_id: bookingId, category, rating, title: title.trim() || undefined, body: body.trim(), photos: files }) });
      onDone();
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4 rounded-3xl border border-emerald-500/25 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-base font-black text-slate-900">{heading}</h3>
        {onCancel && <button type="button" onClick={onCancel} aria-label="Batal" className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900/5"><X className="h-4 w-4" /></button>}
      </div>

      <div>
        <div className="flex items-center gap-1" role="radiogroup" aria-label="Rating">
          {[1, 2, 3, 4, 5].map((i) => (
            <button key={i} type="button" role="radio" aria-checked={rating === i} aria-label={`${i} bintang`} onClick={() => setRating(i)} className="p-1 transition active:scale-90">
              <Star className={`h-8 w-8 ${i <= rating ? "fill-amber-400 text-amber-400" : "text-slate-300"}`} />
            </button>
          ))}
          <span className="ml-2 text-sm font-bold text-amber-600">{LABELS[rating]}</span>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {cats.map((c) => (
          <button key={c} type="button" onClick={() => setCategory(c)} className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${category === c ? "border-emerald-600 bg-emerald-600 text-white" : "border-slate-200 bg-white text-slate-600 hover:border-emerald-400"}`}>{c}</button>
        ))}
      </div>

      <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} placeholder="Judul singkat (opsional)" className="input input-bordered w-full rounded-xl bg-white" />
      <div>
        <textarea value={body} onChange={(e) => setBody(e.target.value)} maxLength={2000} rows={4} placeholder="Ceritakan pengalamanmu: kondisi jalur, pemandangan, fasilitas, tips untuk pendaki lain..." className="textarea textarea-bordered w-full rounded-xl bg-white" />
        <p className="mt-1 text-right text-[11px] text-slate-400">{body.length}/2000</p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {previews.map((src, i) => (
          <div key={src} className="relative h-20 w-20 overflow-hidden rounded-xl border border-slate-200">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={`Foto ${i + 1}`} className="h-full w-full object-cover" />
            <button type="button" onClick={() => setFiles(files.filter((_, x) => x !== i))} aria-label="Hapus foto" className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-slate-900/70 text-white"><X className="h-3 w-3" /></button>
          </div>
        ))}
        {files.length < MAX_PHOTOS && (
          <label className="flex h-20 w-20 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-slate-300 text-[10px] font-bold text-slate-500 hover:border-emerald-500 hover:text-emerald-700">
            <ImagePlus className="h-5 w-5" /> Foto
            <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => { pick(e.target.files); e.target.value = ""; }} />
          </label>
        )}
        <p className="text-[11px] text-slate-500">Maks. {MAX_PHOTOS} foto, {MAX_MB} MB per foto.</p>
      </div>

      {error && <p role="alert" className="rounded-xl bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-600">{error}</p>}
      <button type="submit" disabled={busy} className="btn h-11 w-full rounded-full border-none bg-emerald-700 text-white hover:bg-emerald-600 disabled:opacity-60 sm:w-auto sm:px-8">
        <Send className="h-4 w-4" /> {busy ? "Mengirim..." : "Kirim ulasan"}
      </button>
    </form>
  );
}