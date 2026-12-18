"use client";

import { useCallback, useEffect, useState } from "react";
import { api, errMsg } from "./api";

const cache = new Map<string, { t: number; v: unknown }>();
const inflight = new Map<string, Promise<unknown>>();
const TTL = 15_000;

/**
 * GET ke API dengan cache: data lama langsung tampil saat halaman dibuka ulang (tanpa skeleton),
 * lalu diperbarui di latar belakang bila sudah lewat 15 detik. Permintaan ganda digabung.
 * reload() memaksa ambil ulang.
 */
export function useApi<T>(path: string | null) {
  const [st, setSt] = useState<{ path: string | null; data: T | null; error: string | null }>({ path: null, data: null, error: null });
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    if (!path) return;
    let alive = true;
    const hit = cache.get(path);
    const fresh = hit && Date.now() - hit.t < TTL && nonce === 0;
    let job = fresh ? Promise.resolve(hit.v) : inflight.get(path);
    if (!job) {
      job = api<unknown>(path).then((v) => { cache.set(path, { t: Date.now(), v }); return v; }).finally(() => inflight.delete(path));
      inflight.set(path, job);
    }
    job
      .then((v) => { if (alive) setSt({ path, data: v as T, error: null }); })
      .catch((e) => { if (alive) setSt({ path, data: null, error: errMsg(e) }); });
    return () => { alive = false; };
  }, [path, nonce]);

  const reload = useCallback(() => { if (path) cache.delete(path); setNonce((n) => n + 1); }, [path]);

  const cached = path ? (cache.get(path)?.v as T | undefined) : undefined;
  const cur = path && st.path === path ? st : null;
  const data = cur ? cur.data : (cached ?? null);
  return { data, error: cur?.error ?? null, loading: !!path && !cur && cached === undefined, reload };
}