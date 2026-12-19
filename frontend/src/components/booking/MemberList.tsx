import type { BookingMember } from "@/lib/types";

/** Daftar anggota rombongan (peserta ke-2 dst.) pada detail booking pendaki dan tinjauan admin. */
export default function MemberList({ members, showPrivate = false }: { members: BookingMember[]; showPrivate?: boolean }) {
  if (members.length === 0) return null;
  const mask = (nik: string) => (showPrivate ? nik : `${nik.slice(0, 4)}********${nik.slice(-4)}`);
  return (
    <ol className="grid gap-3 sm:grid-cols-2">
      {members.map((m) => {
        const info = [m.gender, m.age ? `${m.age} th` : null, m.blood_type ? `Gol. ${m.blood_type}` : null, m.experience].filter(Boolean).join(" \u00B7 ");
        return (
          <li key={m.position} className="hb-glass-soft rounded-2xl p-4 text-sm">
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-sm font-black text-white">{m.position}</span>
              <div className="min-w-0">
                <p className="truncate font-extrabold">{m.full_name}</p>
                <p className="hb-mute hb-num text-xs">NIK {mask(m.nik)}</p>
                {info && <p className="hb-mute text-xs">{info}</p>}
              </div>
            </div>
            <dl className="mt-3 space-y-1 border-t border-[var(--p-card-b)] pt-2 text-xs">
              <div className="flex justify-between gap-3"><dt className="hb-mute">HP</dt><dd className="text-right font-bold">{m.phone}</dd></div>
              {m.email && <div className="flex justify-between gap-3"><dt className="hb-mute">Email</dt><dd className="truncate text-right font-bold">{m.email}</dd></div>}
              <div className="flex justify-between gap-3"><dt className="hb-mute">Kontak darurat</dt><dd className="text-right font-bold">{m.emergency_name} ({m.emergency_phone}){m.emergency_relation ? `, ${m.emergency_relation}` : ""}</dd></div>
              {showPrivate && m.address && <div className="flex justify-between gap-3"><dt className="hb-mute">Alamat</dt><dd className="text-right font-bold">{m.address}</dd></div>}
              {m.medical_notes && <div className="flex justify-between gap-3"><dt className="hb-mute">Catatan medis</dt><dd className="text-right font-bold">{m.medical_notes}</dd></div>}
            </dl>
          </li>
        );
      })}
    </ol>
  );
}
