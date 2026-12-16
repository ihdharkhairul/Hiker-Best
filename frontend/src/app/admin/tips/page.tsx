"use client";

import AdminCrud from "@/components/panel/AdminCrud";
import { formatDate } from "@/lib/api";
import type { Tip } from "@/lib/types";

export default function AdminTipsPage() {
  return (
    <AdminCrud<Tip>
      title="Kelola Tips" sub="Artikel panduan pendakian yang tampil di situs publik." noun="tips" path="/admin/tips" update="post"
      defaults={{ category: "Persiapan", status: "published" }} loadOne={(r) => `/admin/tips/${r.id}`}
      cols={[
        { label: "Judul", cell: (r) => <span className="font-bold">{r.title}</span> },
        { label: "Kategori", cell: (r) => r.category }, { label: "Status", cell: (r) => r.status },
        { label: "Dibaca", cell: (r) => r.views }, { label: "Dibuat", cell: (r) => formatDate(r.created_at) },
      ]}
      fields={[
        { key: "title", label: "Judul", req: true }, { key: "category", label: "Kategori", type: "select", options: ["Persiapan", "Peralatan", "Survival", "Kesehatan", "Darurat"], half: true },
        { key: "status", label: "Status", type: "select", options: ["published", "draft"], half: true },
        { key: "content", label: "Isi artikel", type: "textarea", req: true, hint: "Pisahkan paragraf dengan baris kosong." },
        { key: "thumbnail", label: "Gambar sampul", type: "file", hint: "jpg, png, atau webp, maksimal 2 MB." },
      ]}
    />
  );
}