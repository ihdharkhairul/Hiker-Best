"use client";

import { useCallback, useEffect, useState } from "react";
import { api, errMsg } from "./api";

const cache = new Map<string, { t: number; v: unknown }>();
const inflight = new Map<string, Promise<unknown>>();
const TTL = 15_000;

/** GET ke API dengan cache singkat (15 dtk) dan permintaan ganda digabung. reload() memaksa ambil ulang. */
export function useApi<T>(path: string | null) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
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
      .then((v) => { if (alive) { setData(v as T); setError(null); setDone(path); } })
      .catch((e) => { if (alive) { setError(errMsg(e)); setDone(path); } });
    return () => { alive = false; };
  }, [path, nonce]);

  const reload = useCallback(() => { if (path) cache.delete(path); setNonce((n) => n + 1); }, [path]);
  return { data, error, loading: !!path && done !== path, reload };
}