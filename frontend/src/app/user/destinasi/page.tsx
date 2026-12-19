"use client";

import MountainBrowser from "@/components/MountainBrowser";

/** Judul dan penjelasan halaman ada di banner (PanelShell). Halaman ini hanya berisi daftar gunung dari API. */
export default function UserDestinasiPage() {
  return <MountainBrowser base="/user/destinasi" />;
}
