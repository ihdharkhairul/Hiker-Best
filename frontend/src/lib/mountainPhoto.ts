"use client";

import { useEffect, useState } from "react";

/**
 * Foto gunung di landing: foto yang diunggah admin (thumbnail_url dari API) didahulukan,
 * tetapi hanya bila filenya benar-benar bisa dimuat. Kalau tidak (file seed belum ada di storage),
 * tetap memakai foto lokal bawaan supaya tampilan tidak kosong.
 */
export function usePhotoCheck(urls: (string | null | undefined)[]): Set<string> {
  const [ok, setOk] = useState<Set<string>>(() => new Set());
  const key = urls.filter(Boolean).join("|");

  useEffect(() => {
    let alive = true;
    for (const u of key ? key.split("|") : []) {
      const img = new Image();
      img.onload = () => { if (alive) setOk((s) => (s.has(u) ? s : new Set(s).add(u))); };
      img.src = u;
    }
    return () => { alive = false; };
  }, [key]);

  return ok;
}

/** Pilih foto: unggahan admin yang lolos pengecekan, lalu foto lokal, lalu URL API apa adanya. */
export const pickPhoto = (apiUrl: string | null | undefined, local: string | null | undefined, ok: Set<string>) =>
  (apiUrl && ok.has(apiUrl) ? apiUrl : null) ?? local ?? apiUrl ?? null;
