"use client";

import AdminCrud from "@/components/panel/AdminCrud";
import { useApi } from "@/lib/useApi";
import type { Paged } from "@/lib/types";

interface MountainOpt { id: number; name: string }
interface A {
  id: number; name: string; email: string; phone: string | null; status: string;
  mountains?: { id: number; name: string }[];
}
const tone: Record<string, string> = { active: "hb-tone-emerald", inactive: "hb-tone-amber" };

/** Kelola akun Admin Gunung. Hanya Super Admin (menu dan API sama-sama dibatasi). */
export default function AdminGunungPage() {
  const list = useApi<Paged<MountainOpt>>("/admin/mountains?per_page=100");
  const options = (list.data?.data ?? []).map((m) => ({ v: String(m.id), l: m.name }));

  return (
    <AdminCrud<A>
      title="Admin Gunung" sub="Setiap Admin Gunung hanya melihat dan mengelola gunung yang ditetapkan di sini: booking, bukti, sertifikat, cuaca, dan ulasan gunungnya."
      noun="admin gunung" path="/admin/admin-gunung" searchable update="put"
      filter={{ param: "status", label: "Status", options: ["active", "inactive"] }}
      defaults={{ status: "active", mountain_ids: [] }}
      cols={[
        { label: "Admin", cell: (r) => <div><p className="font-bold">{r.name}</p><p className="hb-mute text-[11px]">{r.email}</p></div> },
        { label: "Gunung yang dikelola", cell: (r) => <div className="flex flex-wrap gap-1">{(r.mountains ?? []).map((m) => <span key={m.id} className="hb-chip hb-tone-teal rounded-full px-2 py-0.5 text-[11px] font-bold">{m.name.replace(/^Gunung /, "")}</span>)}{(r.mountains ?? []).length === 0 && <span className="hb-mute text-xs">Belum ada</span>}</div> },
        { label: "Status", cell: (r) => <span className={`${tone[r.status] ?? ""} hb-chip rounded-full px-2.5 py-0.5 text-[11px] font-bold`}>{r.status === "active" ? "Aktif" : "Nonaktif"}</span> },
      ]}
      fields={[
        { key: "name", label: "Nama", req: true, half: true }, { key: "email", label: "Email (untuk login)", type: "email", req: true, half: true, hint: "Contoh: admincikuray@hikerbest.id" },
        { key: "password", label: "Kata sandi", type: "password", req: true, half: true, hint: "Minimal 8 karakter. Kosongkan saat mengubah bila tidak diganti. Mengganti sandi mengeluarkan admin ini dari semua perangkat." },
        { key: "phone", label: "No. HP", type: "tel", half: true },
        { key: "status", label: "Status", type: "select", options: [{ v: "active", l: "Aktif" }, { v: "inactive", l: "Nonaktif" }], half: true },
        { key: "mountain_ids", label: "Gunung yang dikelola", type: "multicheck", req: true, options, hint: "Pilih minimal satu. Admin hanya bisa mengakses gunung yang dicentang." },
      ]}
      toValues={(r) => ({ ...(r as unknown as Record<string, unknown>), password: "", mountain_ids: (r.mountains ?? []).map((m) => String(m.id)) })}
    />
  );
}
