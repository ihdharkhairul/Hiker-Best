"use client";

import MountainCard from "@/components/MountainCard";
import { MOCK_MOUNTAINS } from "@/lib/mockData";

/** Judul dan penjelasan halaman ada di banner (PanelShell). Halaman ini hanya berisi daftar gunung. */
export default function UserDestinasiPage() {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      {MOCK_MOUNTAINS.map((m) => <MountainCard key={m.id} mountain={m} base="/user/destinasi" />)}
    </div>
  );
}
