"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import UnifiedSidebar from "@/components/UnifiedSidebar";
import { MOCK_MOUNTAINS } from "@/lib/mockData";
import { MOCK_CHECKLISTS } from "@/lib/userMockData";
import { CheckCircle2, Mountain, Users, CreditCard } from "lucide-react";

const STEPS = ["Pilih Gunung", "Cek Kesiapan", "Data Pendaki", "Konfirmasi"];

export default function BookingBuatMultiStepPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [mountainId, setMountainId] = useState(1);
  const [hikingType, setHikingType] = useState<"tektok" | "camp">("tektok");
  const [checked, setChecked] = useState<string[]>([]);
  const [hikeDate, setHikeDate] = useState("2026-12-20");
  const [participants, setParticipants] = useState(2);
  const [fullName, setFullName] = useState("Muhammad Khairul Ihdhar");
  const [nik, setNik] = useState("7404252010070001");
  const [phone, setPhone] = useState("085246360541");
  const [emergencyName, setEmergencyName] = useState("Orang Tua");
  const [emergencyPhone, setEmergencyPhone] = useState("085241500344");
  const [payment, setPayment] = useState<"qris" | "tunai">("qris");

  const mountain = MOCK_MOUNTAINS.find((m) => m.id === mountainId) || MOCK_MOUNTAINS[0];
  const checklistGroups = MOCK_CHECKLISTS[hikingType];

  function toggleItem(label: string) {
    setChecked((prev) => prev.includes(label) ? prev.filter((x) => x !== label) : [...prev, label]);
  }

  return (
    <UnifiedSidebar role="user">
      <div className="space-y-6">
        <div className="liquid-glass rounded-3xl p-6">
          <h1 className="text-2xl font-black text-slate-900">Pesan Tiket Pendakian</h1>
          <ul className="steps steps-horizontal w-full mt-5 text-xs font-bold">
            {STEPS.map((s, idx) => (
              <li key={s} className={`step ${step >= idx + 1 ? "step-primary" : ""}`}>{s}</li>
            ))}
          </ul>
        </div>

        {/* STEP 1 */}
        {step === 1 && (
          <div className="rounded-3xl bg-white border border-slate-200 p-6 space-y-5">
            <h2 className="font-extrabold text-lg flex items-center gap-2"><Mountain className="h-5 w-5 text-emerald-600" /> Step 1 · Pilih Gunung</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {MOCK_MOUNTAINS.map((m) => (
                <button key={m.id} type="button" onClick={() => setMountainId(m.id)} className={`text-left rounded-2xl border p-3 transition-all cursor-pointer ${mountainId === m.id ? "border-emerald-600 bg-emerald-50/70 ring-2 ring-emerald-200" : "border-slate-200 hover:bg-slate-50"}`}>
                  <img src={m.thumbnail_url} alt={m.name} className="h-28 w-full rounded-xl object-cover mb-2" />
                  <div className="font-extrabold text-sm text-slate-900">{m.name}</div>
                  <div className="text-xs text-slate-500">{m.altitude} mdpl · Rp{m.ticket_price.toLocaleString("id-ID")}</div>
                </button>
              ))}
            </div>
            <button onClick={() => setStep(2)} className="btn rounded-xl bg-emerald-600 text-white border-none">Lanjut ke Cek Kesiapan →</button>
          </div>
        )}

        {/* STEP 2 */}
        {step === 2 && (
          <div className="rounded-3xl bg-white border border-slate-200 p-6 space-y-5">
            <h2 className="font-extrabold text-lg">Step 2 · Jenis Pendakian & Checklist Kesiapan</h2>
            <div className="grid grid-cols-2 gap-3">
              <button type="button" onClick={() => setHikingType("tektok")} className={`rounded-2xl border-2 p-4 font-bold cursor-pointer ${hikingType === "tektok" ? "border-emerald-600 bg-emerald-50 text-emerald-800" : "border-slate-200"}`}>⚡ Tektok (Pulang Hari)</button>
              <button type="button" onClick={() => setHikingType("camp")} className={`rounded-2xl border-2 p-4 font-bold cursor-pointer ${hikingType === "camp" ? "border-emerald-600 bg-emerald-50 text-emerald-800" : "border-slate-200"}`}>⛺ Ngecamp (Bermalam)</button>
            </div>
            <div className="space-y-4">
              {checklistGroups.map((g) => (
                <div key={g.group} className="rounded-2xl bg-slate-50 p-4 space-y-2">
                  <div className="font-bold text-sm text-slate-900">{g.group}</div>
                  {g.items.map((item) => (
                    <label key={item} className="flex items-center gap-2.5 text-sm cursor-pointer">
                      <input type="checkbox" className="checkbox checkbox-sm checkbox-success" checked={checked.includes(item)} onChange={() => toggleItem(item)} />
                      <span>{item}</span>
                    </label>
                  ))}
                </div>
              ))}
            </div>
            <div className="flex gap-3">
              <button onClick={() => setStep(1)} className="btn rounded-xl">← Kembali</button>
              <button onClick={() => setStep(3)} className="btn rounded-xl bg-emerald-600 text-white border-none">Lanjut Data Pendaki →</button>
            </div>
          </div>
        )}

        {/* STEP 3 */}
        {step === 3 && (
          <div className="rounded-3xl bg-white border border-slate-200 p-6 space-y-4">
            <h2 className="font-extrabold text-lg flex items-center gap-2"><Users className="h-5 w-5 text-emerald-600" /> Step 3 · Data Pendaki & Kontak Darurat</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Nama Sesuai KTP" className="input input-bordered rounded-xl bg-white" />
              <input type="text" value={nik} onChange={(e) => setNik(e.target.value)} placeholder="NIK 16 Digit" className="input input-bordered rounded-xl bg-white" />
              <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Nomor HP" className="input input-bordered rounded-xl bg-white" />
              <input type="date" value={hikeDate} onChange={(e) => setHikeDate(e.target.value)} className="input input-bordered rounded-xl bg-white" />
              <input type="number" min={1} max={10} value={participants} onChange={(e) => setParticipants(Number(e.target.value))} placeholder="Jumlah Peserta" className="input input-bordered rounded-xl bg-white" />
              <input type="text" value={emergencyName} onChange={(e) => setEmergencyName(e.target.value)} placeholder="Nama Kontak Darurat" className="input input-bordered rounded-xl bg-white" />
              <input type="tel" value={emergencyPhone} onChange={(e) => setEmergencyPhone(e.target.value)} placeholder="HP Kontak Darurat" className="input input-bordered rounded-xl bg-white" />
            </div>
            <div className="flex gap-3">
              <button onClick={() => setStep(2)} className="btn rounded-xl">← Kembali</button>
              <button onClick={() => setStep(4)} className="btn rounded-xl bg-emerald-600 text-white border-none">Lanjut Konfirmasi →</button>
            </div>
          </div>
        )}

        {/* STEP 4 */}
        {step === 4 && (
          <div className="rounded-3xl bg-white border border-slate-200 p-6 space-y-5">
            <h2 className="font-extrabold text-lg flex items-center gap-2"><CreditCard className="h-5 w-5 text-emerald-600" /> Step 4 · Konfirmasi & Pembayaran</h2>
            <div className="rounded-2xl bg-slate-50 p-4 space-y-2 text-sm">
              <div className="flex justify-between"><span>Gunung Tujuan</span><span className="font-bold">{mountain.name}</span></div>
              <div className="flex justify-between"><span>Jenis Pendakian</span><span className="font-bold uppercase">{hikingType}</span></div>
              <div className="flex justify-between"><span>Tanggal & Peserta</span><span className="font-bold">{hikeDate} ({participants} orang)</span></div>
              <div className="flex justify-between text-base font-black text-emerald-700 pt-2 border-t border-slate-200">
                <span>Total Tiket</span><span>Rp {(mountain.ticket_price * participants).toLocaleString("id-ID")}</span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button type="button" onClick={() => setPayment("qris")} className={`btn rounded-xl ${payment === "qris" ? "bg-emerald-600 text-white" : "bg-slate-100"}`}>QRIS Instan</button>
              <button type="button" onClick={() => setPayment("tunai")} className={`btn rounded-xl ${payment === "tunai" ? "bg-emerald-600 text-white" : "bg-slate-100"}`}>Bayar di Pos (Tunai)</button>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setStep(3)} className="btn rounded-xl">← Kembali</button>
              <button onClick={() => router.push("/user/booking")} className="btn rounded-xl bg-emerald-600 text-white border-none">
                <CheckCircle2 className="h-4 w-4" /> Konfirmasi Booking
              </button>
            </div>
          </div>
        )}
      </div>
    </UnifiedSidebar>
  );
}