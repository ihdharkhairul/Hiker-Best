"use client";

import AdminCrud from "@/components/panel/AdminCrud";

interface E { id: number; name: string; category: string; description: string | null; is_essential: boolean }

export default function AdminEquipmentPage() {
  return (
    <AdminCrud<E>
      title="Kelola Peralatan" sub="Daftar perlengkapan yang dilihat pendaki." noun="peralatan" path="/admin/equipment" update="put"
      defaults={{ category: "Wajib", is_essential: true }}
      rows={(res) => (res && typeof res === "object" ? Object.values(res as Record<string, E[]>).flat() : [])}
      cols={[
        { label: "Nama", cell: (r) => <span className="font-bold">{r.name}</span> }, { label: "Kategori", cell: (r) => r.category },
        { label: "Penting", cell: (r) => (r.is_essential ? "Ya" : "Tidak") }, { label: "Keterangan", cell: (r) => r.description ?? "-" },
      ]}
      fields={[
        { key: "name", label: "Nama peralatan", req: true }, { key: "category", label: "Kategori", type: "select", options: ["Wajib", "Pakaian", "Logistik", "Obat-obatan", "Darurat"], half: true },
        { key: "is_essential", label: "Penting", type: "checkbox", hint: "Peralatan penting", half: true },
        { key: "description", label: "Keterangan", type: "textarea", nullable: true },
      ]}
    />
  );
}