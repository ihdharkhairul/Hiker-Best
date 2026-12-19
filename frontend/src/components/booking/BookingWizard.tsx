"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, ChevronDown, ClipboardCheck, CreditCard, Mountain as MountainIcon, Tent, UserRound, Users, Zap } from "lucide-react";
import { Card, Empty, Skeleton } from "@/components/panel/ui";
import { Field, allErrors, areaCls, btnGhost, btnPrimary, inputCls } from "@/components/panel/form";
import { api, rupiah } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { Booking, Mountain, Paged } from "@/lib/types";
import { useApi } from "@/lib/useApi";

interface CL { id: number; title: string; category: string; items: { id: number; item: string; is_required: boolean }[] }
const STEPS = [{ t: "Pilih Gunung", icon: MountainIcon }, { t: "Cek Kesiapan", icon: ClipboardCheck }, { t: "Isi Data", icon: UserRound }, { t: "Konfirmasi", icon: CreditCard }];
const PAY = [["qris", "QRIS"], ["transfer_bank", "Transfer bank"], ["ewallet", "E-wallet"], ["tunai", "Tunai di pos"]];
const today = () => new Date().toISOString().slice(0, 10);
/** Data satu anggota rombongan: sama lengkapnya dengan data ketua. */
const blankMember = { full_name: "", nik: "", phone: "", email: "", age: "", gender: "", blood_type: "", address: "", emergency_name: "", emergency_phone: "", emergency_relation: "", experience: "", medical_notes: "" };
type Member = typeof blankMember;
const memberOk = (m: Member) => !!(m.full_name.trim() && /^\d{16}$/.test(m.nik) && m.phone.trim() && m.emergency_name.trim() && m.emergency_phone.trim());
const blank = { hike_date: "", hike_end_date: "", trail: "", participants: 1, full_name: "", nik: "", phone: "", email: "", age: "", gender: "", blood_type: "", address: "", emergency_name: "", emergency_phone: "", emergency_relation: "", experience: "", medical_notes: "", notes: "" };

export default function BookingWizard() {
  const router = useRouter();
  const { user } = useAuth();
  const preset = useSearchParams().get("gunung");
  const ms = useApi<Paged<Mountain>>("/mountains?per_page=50");
  const [step, setStep] = useState(1);
  const [mid, setMid] = useState<number | null>(null);
  const [type, setType] = useState<"tektok" | "camp">("tektok");
  const [checked, setChecked] = useState<number[]>([]);
  const [f, setF] = useState({ ...blank, full_name: user?.name ?? "", phone: user?.phone ?? "", email: user?.email ?? "" });
  const [pay, setPay] = useState("qris");
  /** Anggota rombongan (peserta ke-2 dst.). Jumlahnya mengikuti "Jumlah peserta"; isian disimpan walau jumlah diturunkan lalu dinaikkan lagi. */
  const [memberStore, setMemberStore] = useState<Member[]>([]);
  const [openMember, setOpenMember] = useState<number | null>(0);
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const cl = useApi<CL[]>(`/checklists?type=${type}`);

  const mountains = useMemo(() => ms.data?.data ?? [], [ms.data]);
  const pre = useMemo(() => mountains.find((m) => m.slug === preset && m.status === "open"), [mountains, preset]);
  const sel = mountains.find((m) => m.id === (mid ?? pre?.id ?? -1)) ?? null;
  const required = useMemo(() => (cl.data ?? []).flatMap((c) => c.items).filter((i) => i.is_required).map((i) => i.id), [cl.data]);
  const missing = required.filter((id) => !checked.includes(id)).length;
  const set = (k: keyof typeof blank, v: string | number) => setF((s) => ({ ...s, [k]: v }));

  const pickType = (v: "tektok" | "camp") => { if (v !== type) { setType(v); setChecked([]); } };

  const members: Member[] = Array.from({ length: Math.max(0, f.participants - 1) }, (_, i) => memberStore[i] ?? blankMember);
  const setMember = (i: number, k: keyof Member, v: string) => setMemberStore((list) => {
    const next = Array.from({ length: Math.max(list.length, i + 1) }, (_, j) => list[j] ?? blankMember);
    next[i] = { ...next[i], [k]: v };
    return next;
  });
  const copyEmergency = (i: number) => { setMember(i, "emergency_name", f.emergency_name); setMember(i, "emergency_phone", f.emergency_phone); setMember(i, "emergency_relation", f.emergency_relation); };
  /** NIK yang dipakai lebih dari satu peserta (ketua termasuk). */
  const allNik = [f.nik, ...members.map((m) => m.nik)].filter((n) => /^\d{16}$/.test(n));
  const dupNik = new Set(allNik.filter((n, i) => allNik.indexOf(n) !== i));
  const membersDone = members.filter(memberOk).length;

  const ok1 = !!sel && !!f.hike_date && f.hike_date >= today() && (type === "tektok" || !f.hike_end_date || f.hike_end_date >= f.hike_date) && f.participants >= 1;
  const ok2 = !cl.loading && missing === 0;
  const ok3 = !!(f.full_name.trim() && /^\d{16}$/.test(f.nik) && f.phone.trim() && f.emergency_name.trim() && f.emergency_phone.trim()) && membersDone === members.length && dupNik.size === 0;
  const can = [false, ok1, ok2, ok3, agree][step];

  async function submit() {
    if (!sel) return;
    setBusy(true); setErr(null);
    const body: Record<string, unknown> = { mountain_id: sel.id, hiking_type: type, checklist: checked, payment_method: pay, ...f, age: f.age ? Number(f.age) : undefined };
    for (const k of Object.keys(body)) if (body[k] === "") delete body[k];
    if (members.length > 0) {
      body.members = members.map((m) => {
        const o: Record<string, unknown> = { ...m, age: m.age ? Number(m.age) : undefined };
        for (const k of Object.keys(o)) if (o[k] === "" || o[k] === undefined) delete o[k];
        return o;
      });
    }
    if (type === "tektok") delete body.hike_end_date;
    try {
      const r = await api<{ data: Booking }>("/bookings", { method: "POST", json: body });
      router.replace(`/user/booking/${r.data.id}`);
    } catch (e) { setErr(allErrors(e)); setBusy(false); }
  }

  if (ms.loading) return <Skeleton className="h-96" />;
  if (ms.error) return <Empty text={ms.error} />;

  return (
    <div className="space-y-4">
      <Card>
        <ol className="grid grid-cols-4 gap-2" aria-label="Langkah booking">
          {STEPS.map((s, i) => { const n = i + 1; const done = step > n; const on = step === n; return (
            <li key={s.t} aria-current={on ? "step" : undefined} className={`hb-tone-emerald flex flex-col items-center gap-1.5 rounded-2xl p-2 text-center text-[11px] font-bold sm:flex-row sm:justify-center sm:text-sm ${on ? "bg-[var(--t-bg)] ring-1 ring-[var(--t)]/40" : ""}`}>
              <span className={`flex h-8 w-8 items-center justify-center rounded-full ${done || on ? "bg-emerald-600 text-white" : "bg-slate-500/20"}`}>{done ? <Check className="h-4 w-4" /> : <s.icon className="h-4 w-4" />}</span><span className={on || done ? "" : "hb-mute"}>{s.t}</span>
            </li>); })}
        </ol>
      </Card>

      {step === 1 && (
        <Card title="Langkah 1: Pilih gunung dan jenis pendakian">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {mountains.map((m) => { const open = m.status === "open"; const on = sel?.id === m.id; return (
              <button key={m.id} type="button" disabled={!open} onClick={() => { setMid(m.id); set("trail", ""); }} aria-pressed={on}
                className={`hb-glass-soft overflow-hidden rounded-2xl text-left transition ${on ? "ring-2 ring-emerald-500" : ""} ${open ? "hover:-translate-y-0.5" : "opacity-50"}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {m.thumbnail_url && <img src={m.thumbnail_url} alt="" className="h-28 w-full object-cover" />}
                <div className="p-3"><p className="text-sm font-extrabold">{m.name}</p><p className="hb-mute text-[11px]">{m.altitude.toLocaleString("id-ID")} mdpl &middot; {rupiah(m.ticket_price)}{!open && " \u00B7 tidak dibuka"}</p></div>
              </button>); })}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {([["tektok", "Tektok", "Naik dan turun di hari yang sama", Zap], ["camp", "Camp", "Bermalam di gunung", Tent]] as const).map(([v, l, d, I]) => (
              <button key={v} type="button" onClick={() => pickType(v)} aria-pressed={type === v} className={`hb-tone-amber rounded-2xl border-2 p-4 text-left ${type === v ? "border-amber-500 bg-[var(--t-bg)]" : "border-[var(--p-card-b)]"}`}><I className="hb-ico h-5 w-5" /><p className="mt-1 font-extrabold">{l}</p><p className="hb-mute text-[11px]">{d}</p></button>
            ))}
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <Field label="Tanggal naik *"><input type="date" min={today()} className={inputCls} value={f.hike_date} onChange={(e) => set("hike_date", e.target.value)} /></Field>
            {type === "camp" && <Field label="Tanggal turun"><input type="date" min={f.hike_date || today()} className={inputCls} value={f.hike_end_date} onChange={(e) => set("hike_end_date", e.target.value)} /></Field>}
            <Field label="Jumlah peserta *"><input type="number" min={1} max={100} className={inputCls} value={f.participants} onChange={(e) => set("participants", Math.max(1, Number(e.target.value) || 1))} /></Field>
            {sel && sel.trails.length > 0 && <Field label="Jalur pendakian"><select className={inputCls} value={f.trail} onChange={(e) => set("trail", e.target.value)}><option value="">Belum menentukan</option>{sel.trails.map((t) => <option key={t}>{t}</option>)}</select></Field>}
          </div>
        </Card>
      )}

      {step === 2 && (
        <Card title="Langkah 2: Cek kesiapan" sub={`Centang semua item wajib untuk pendakian ${type === "camp" ? "camp" : "tektok"}.`}>
          {cl.loading ? <Skeleton className="h-40" /> : cl.error ? <Empty text={cl.error} /> : (
            <div className="space-y-4">
              <div className="h-2 overflow-hidden rounded-full bg-slate-500/20"><div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${required.length ? ((required.length - missing) / required.length) * 100 : 100}%` }} /></div>
              <p className="hb-mute text-xs font-semibold">{missing === 0 ? "Semua item wajib sudah dicentang." : `${missing} item wajib belum dicentang.`}</p>
              {(cl.data ?? []).map((c) => (
                <div key={c.id} className="hb-glass-soft rounded-2xl p-4"><p className="mb-2 text-sm font-extrabold">{c.title}</p>
                  {c.items.map((i) => <label key={i.id} className="flex cursor-pointer items-center gap-2.5 py-1 text-sm"><input type="checkbox" className="checkbox checkbox-sm checkbox-success" checked={checked.includes(i.id)} onChange={(e) => setChecked((s) => (e.target.checked ? [...s, i.id] : s.filter((x) => x !== i.id)))} /><span>{i.item}{i.is_required && <span className="ml-1.5 text-[10px] font-bold text-rose-500">WAJIB</span>}</span></label>)}
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {step === 3 && (
        <Card title="Langkah 3: Data pendaki dan kontak darurat" sub="Isi sesuai KTP. Data dipakai untuk izin pendakian dan keselamatan.">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Nama sesuai KTP *"><input className={inputCls} value={f.full_name} onChange={(e) => set("full_name", e.target.value)} /></Field>
            <Field label="NIK (16 digit) *" hint={f.nik && !/^\d{16}$/.test(f.nik) ? "NIK harus 16 angka." : undefined}><input inputMode="numeric" maxLength={16} className={inputCls} value={f.nik} onChange={(e) => set("nik", e.target.value.replace(/\D/g, ""))} /></Field>
            <Field label="No. HP *"><input type="tel" className={inputCls} value={f.phone} onChange={(e) => set("phone", e.target.value)} /></Field>
            <Field label="Email"><input type="email" className={inputCls} value={f.email} onChange={(e) => set("email", e.target.value)} /></Field>
            <Field label="Usia"><input type="number" min={1} max={120} className={inputCls} value={f.age} onChange={(e) => set("age", e.target.value)} /></Field>
            <Field label="Jenis kelamin"><select className={inputCls} value={f.gender} onChange={(e) => set("gender", e.target.value)}><option value="">-</option><option>Laki-laki</option><option>Perempuan</option></select></Field>
            <Field label="Golongan darah"><select className={inputCls} value={f.blood_type} onChange={(e) => set("blood_type", e.target.value)}><option value="">-</option>{["A", "B", "AB", "O"].map((b) => <option key={b}>{b}</option>)}</select></Field>
            <Field label="Pengalaman mendaki"><select className={inputCls} value={f.experience} onChange={(e) => set("experience", e.target.value)}><option value="">-</option><option>Pemula</option><option>Menengah</option><option>Berpengalaman</option></select></Field>
            <Field label="Alamat" className="sm:col-span-2"><input className={inputCls} value={f.address} onChange={(e) => set("address", e.target.value)} /></Field>
            <Field label="Nama kontak darurat *"><input className={inputCls} value={f.emergency_name} onChange={(e) => set("emergency_name", e.target.value)} /></Field>
            <Field label="HP kontak darurat *"><input type="tel" className={inputCls} value={f.emergency_phone} onChange={(e) => set("emergency_phone", e.target.value)} /></Field>
            <Field label="Hubungan kontak darurat"><input className={inputCls} placeholder="Orang tua, saudara, teman" value={f.emergency_relation} onChange={(e) => set("emergency_relation", e.target.value)} /></Field>
            <Field label="Catatan medis" className="sm:col-span-2"><textarea className={areaCls} placeholder="Alergi, asma, riwayat penyakit, obat rutin" value={f.medical_notes} onChange={(e) => set("medical_notes", e.target.value)} /></Field>
          </div>
        </Card>
      )}

      {step === 3 && members.length > 0 && (
        <Card title="Anggota rombongan" sub={`Peserta 1 adalah ketua (data di atas). Lengkapi data ${members.length} anggota lainnya, sesuai KTP masing-masing.`}>
          <div className="mb-3 flex items-center gap-3">
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-500/20" role="progressbar" aria-label="Data anggota lengkap" aria-valuenow={membersDone} aria-valuemin={0} aria-valuemax={members.length}>
              <div className="h-full rounded-full bg-emerald-500 transition-all duration-500" style={{ width: `${(membersDone / members.length) * 100}%` }} />
            </div>
            <span className="hb-mute shrink-0 text-xs font-bold"><span className="hb-num">{membersDone}</span>/<span className="hb-num">{members.length}</span> lengkap</span>
          </div>
          <ul className="space-y-2">
            {members.map((m, i) => {
              const done = memberOk(m);
              const open = openMember === i;
              const dup = dupNik.has(m.nik);
              const id = `anggota-${i + 2}`;
              return (
                <li key={i} className={`hb-glass-soft overflow-hidden rounded-2xl transition-shadow ${open ? "ring-1 ring-emerald-500/40" : ""}`}>
                  <button type="button" onClick={() => setOpenMember(open ? null : i)} aria-expanded={open} aria-controls={id}
                    className="flex min-h-14 w-full items-center gap-3 px-4 py-2 text-left">
                    <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-black ${done && !dup ? "bg-emerald-600 text-white" : "bg-slate-500/20"}`}>{done && !dup ? <Check className="h-4 w-4" aria-hidden /> : i + 2}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-extrabold">{m.full_name.trim() || `Peserta ${i + 2}`}</span>
                      <span className={`block text-[11px] font-semibold ${dup ? "text-rose-600" : done ? "text-emerald-700" : "hb-mute"}`}>{dup ? "NIK sama dengan peserta lain" : done ? "Data lengkap" : "Belum lengkap"}</span>
                    </span>
                    <ChevronDown className={`h-5 w-5 shrink-0 transition-transform duration-300 ${open ? "rotate-180" : ""}`} aria-hidden />
                  </button>
                  {open && (
                    <div id={id} className="grid gap-3 border-t border-[var(--p-card-b)] p-4 sm:grid-cols-2">
                      <Field label="Nama sesuai KTP *"><input className={inputCls} value={m.full_name} onChange={(e) => setMember(i, "full_name", e.target.value)} /></Field>
                      <Field label="NIK (16 digit) *" hint={dup ? "NIK ini sudah dipakai peserta lain." : m.nik && !/^\d{16}$/.test(m.nik) ? "NIK harus 16 angka." : undefined}><input inputMode="numeric" maxLength={16} className={inputCls} value={m.nik} onChange={(e) => setMember(i, "nik", e.target.value.replace(/\D/g, ""))} /></Field>
                      <Field label="No. HP *"><input type="tel" className={inputCls} value={m.phone} onChange={(e) => setMember(i, "phone", e.target.value)} /></Field>
                      <Field label="Email"><input type="email" className={inputCls} value={m.email} onChange={(e) => setMember(i, "email", e.target.value)} /></Field>
                      <Field label="Usia"><input type="number" min={1} max={120} className={inputCls} value={m.age} onChange={(e) => setMember(i, "age", e.target.value)} /></Field>
                      <Field label="Jenis kelamin"><select className={inputCls} value={m.gender} onChange={(e) => setMember(i, "gender", e.target.value)}><option value="">-</option><option>Laki-laki</option><option>Perempuan</option></select></Field>
                      <Field label="Golongan darah"><select className={inputCls} value={m.blood_type} onChange={(e) => setMember(i, "blood_type", e.target.value)}><option value="">-</option>{["A", "B", "AB", "O"].map((b) => <option key={b}>{b}</option>)}</select></Field>
                      <Field label="Pengalaman mendaki"><select className={inputCls} value={m.experience} onChange={(e) => setMember(i, "experience", e.target.value)}><option value="">-</option><option>Pemula</option><option>Menengah</option><option>Berpengalaman</option></select></Field>
                      <Field label="Alamat" className="sm:col-span-2"><input className={inputCls} value={m.address} onChange={(e) => setMember(i, "address", e.target.value)} /></Field>
                      <div className="flex flex-wrap items-center justify-between gap-2 sm:col-span-2">
                        <p className="text-sm font-extrabold">Kontak darurat</p>
                        <button type="button" onClick={() => copyEmergency(i)} disabled={!f.emergency_name.trim()} className={`${btnGhost} disabled:opacity-50`}>Samakan dengan ketua</button>
                      </div>
                      <Field label="Nama kontak darurat *"><input className={inputCls} value={m.emergency_name} onChange={(e) => setMember(i, "emergency_name", e.target.value)} /></Field>
                      <Field label="HP kontak darurat *"><input type="tel" className={inputCls} value={m.emergency_phone} onChange={(e) => setMember(i, "emergency_phone", e.target.value)} /></Field>
                      <Field label="Hubungan kontak darurat"><input className={inputCls} placeholder="Orang tua, saudara, teman" value={m.emergency_relation} onChange={(e) => setMember(i, "emergency_relation", e.target.value)} /></Field>
                      <Field label="Catatan medis" className="sm:col-span-2"><textarea className={areaCls} placeholder="Alergi, asma, riwayat penyakit, obat rutin" value={m.medical_notes} onChange={(e) => setMember(i, "medical_notes", e.target.value)} /></Field>
                      {i < members.length - 1 && (
                        <div className="sm:col-span-2"><button type="button" disabled={!done || dup} onClick={() => setOpenMember(i + 1)} className={`${btnPrimary} disabled:opacity-50`}>Lanjut ke peserta {i + 3} <ArrowRight className="h-4 w-4" aria-hidden /></button></div>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </Card>
      )}

      {step === 3 && !ok3 && (members.length > 0 || dupNik.size > 0) && (
        <p className="hb-mute text-sm font-semibold">{dupNik.size > 0 ? "Ada NIK yang sama antar peserta. Periksa kembali." : `Lengkapi data ketua dan ${members.length - membersDone} anggota lagi untuk lanjut.`}</p>
      )}

      {step === 4 && sel && (
        <Card title="Langkah 4: Konfirmasi dan pembayaran">
          <dl className="hb-glass-soft space-y-2 rounded-2xl p-4 text-sm">
            {([["Gunung", sel.name], ["Jenis", type === "camp" ? "Camp" : "Tektok"], ["Tanggal", f.hike_end_date && type === "camp" ? `${f.hike_date} s/d ${f.hike_end_date}` : f.hike_date], ["Peserta", `${f.participants} orang`], ["Pendaki utama", `${f.full_name} (${f.phone})`], ["Kontak darurat", `${f.emergency_name} (${f.emergency_phone})`]] as const).map(([k, v]) => <div key={k} className="flex justify-between gap-4"><dt className="hb-mute">{k}</dt><dd className="text-right font-bold">{v}</dd></div>)}
            {members.length > 0 && (
              <div className="border-t border-[var(--p-card-b)] pt-2">
                <dt className="hb-mute mb-1 flex items-center gap-1.5"><Users className="h-4 w-4" aria-hidden /> Rombongan ({f.participants} orang)</dt>
                <dd><ol className="space-y-1">{[{ n: f.full_name, nik: f.nik, lead: true }, ...members.map((m) => ({ n: m.full_name, nik: m.nik, lead: false }))].map((p, i) => (
                  <li key={i} className="flex justify-between gap-4"><span className="font-bold">{i + 1}. {p.n}{p.lead && <span className="hb-mute font-semibold"> (ketua)</span>}</span><span className="hb-mute hb-num text-xs">NIK {p.nik.slice(0, 4)}********{p.nik.slice(-4)}</span></li>
                ))}</ol></dd>
              </div>
            )}
            <div className="flex justify-between border-t border-[var(--p-card-b)] pt-2 text-base font-black"><dt>Total tiket</dt><dd className="text-[var(--hb-accent)]">{rupiah(sel.ticket_price * f.participants)}</dd></div>
          </dl>
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">{PAY.map(([v, l]) => <button key={v} type="button" onClick={() => setPay(v)} aria-pressed={pay === v} className={`btn rounded-xl ${pay === v ? "border-none bg-emerald-700 text-white" : "border border-[var(--p-card-b)] bg-transparent"}`}>{l}</button>)}</div>
          <label className="mt-4 flex cursor-pointer items-start gap-2.5 text-sm"><input type="checkbox" className="checkbox checkbox-sm checkbox-success mt-0.5" checked={agree} onChange={(e) => setAgree(e.target.checked)} /><span>Saya sudah membaca dan menyetujui <Link href="/syarat" target="_blank" className="font-bold underline">Syarat dan Ketentuan</Link> HikerBest.</span></label>
          {err && <p role="alert" className="mt-3 rounded-xl bg-rose-500/10 p-3 text-sm font-semibold text-rose-600">{err}</p>}
        </Card>
      )}

      <div className="flex gap-3">
        {step > 1 ? <button type="button" onClick={() => setStep(step - 1)} className={btnGhost}><ArrowLeft className="h-4 w-4" /> Kembali</button> : <Link href="/user/destinasi" className={btnGhost}><ArrowLeft className="h-4 w-4" /> Batal</Link>}
        <span className="flex-1" />
        {step < 4 ? <button type="button" disabled={!can} onClick={() => setStep(step + 1)} className={`${btnPrimary} disabled:opacity-50`}>Lanjut <ArrowRight className="h-4 w-4" /></button>
          : <button type="button" disabled={!can || busy} onClick={submit} className={`${btnPrimary} disabled:opacity-50`}><Check className="h-4 w-4" /> {busy ? "Mengirim" : "Konfirmasi Booking"}</button>}
      </div>
    </div>
  );
}