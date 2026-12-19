"use client";

import AdminCrud from "@/components/panel/AdminCrud";
import { formatDate } from "@/lib/api";

interface U { id: number; name: string; username: string; email: string; phone: string | null; status: string; last_login_at: string | null; created_at: string }
const tone: Record<string, string> = { active: "hb-tone-emerald", inactive: "hb-tone-amber", banned: "hb-tone-rose" };

export default function AdminUsersPage() {
  return (
    <AdminCrud<U>
      title="Kelola Pengguna" sub="Akun pendaki. Nonaktifkan akun lewat kolom status." noun="pengguna" path="/admin/users" searchable
      filter={{ param: "status", label: "Status", options: ["active", "inactive", "banned"] }} update="post" defaults={{ status: "active" }}
      cols={[
        { label: "Nama", cell: (r) => <div><p className="font-bold">{r.name}</p><p className="hb-mute text-[11px]">@{r.username}</p></div> },
        { label: "Email", cell: (r) => r.email },
        { label: "HP", cell: (r) => r.phone ?? "-" },
        { label: "Status", cell: (r) => <span className={`${tone[r.status] ?? ""} hb-chip rounded-full px-2.5 py-0.5 text-[11px] font-bold`}>{r.status}</span> },
        { label: "Login terakhir", cell: (r) => formatDate(r.last_login_at) },
      ]}
      fields={[
        { key: "name", label: "Nama lengkap", req: true, half: true }, { key: "username", label: "Username", req: true, half: true, hint: "Hanya saat membuat akun baru." },
        { key: "email", label: "Email", type: "email", req: true, half: true }, { key: "password", label: "Kata sandi", type: "password", req: true, half: true, hint: "Minimal 8 karakter. Kosongkan saat mengubah bila tidak diganti." },
        { key: "phone", label: "No. HP", type: "tel", half: true }, { key: "status", label: "Status", type: "select", options: ["active", "inactive", "banned"], half: true },
        { key: "gender", label: "Gender", type: "select", options: ["", "L", "P"], half: true, nullable: true }, { key: "birth_date", label: "Tanggal lahir", type: "date", half: true },
        { key: "photo", label: "Foto profil", type: "file" },
      ]}
      toValues={(r) => ({ ...(r as unknown as Record<string, unknown>), password: "" })}
    />
  );
}