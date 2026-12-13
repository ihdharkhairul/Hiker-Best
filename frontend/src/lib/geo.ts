"use client";

import { useEffect, useState } from "react";
import { api } from "./api";
import { MOCK_MOUNTAINS } from "./mockData";

/** Data gunung ringkas yang dipakai peta, kartu, dan ulasan (sumber: API, cadangan: data bawaan). */
export interface MountainLite {
  id: number;
  name: string;
  slug: string;
  city: string;
  altitude: number;
  difficulty: string;
  status: string;
  latitude: number | null;
  longitude: number | null;
  thumbnail_url: string | null;
  rating_avg: number;
  rating_count: number;
}

/** Koordinat cadangan (perkiraan) bila kolom latitude/longitude di database belum terisi. */
export const FALLBACK_GEO: Record<string, [number, number]> = {
  ciremai: [-6.892, 108.4], papandayan: [-7.3194, 107.7306], cikuray: [-7.3253, 107.8664],
  "gede-pangrango": [-6.7869, 106.9808], manglayang: [-6.9, 107.725], galunggung: [-7.25, 108.0583],
  burangrang: [-6.7611, 107.585], puntang: [-7.1478, 107.5694], malabar: [-7.1331, 107.6558],
  salak: [-6.7167, 106.7333], putri: [-6.785, 107.65], bentaraja: [-6.56, 107.36],
};

function fromMock(): MountainLite[] {
  return MOCK_MOUNTAINS.map((m) => ({
    id: m.id, name: m.name, slug: m.slug, city: m.city, altitude: m.altitude, difficulty: m.difficulty, status: m.status,
    latitude: FALLBACK_GEO[m.slug]?.[0] ?? null, longitude: FALLBACK_GEO[m.slug]?.[1] ?? null,
    thumbnail_url: m.thumbnail_url, rating_avg: 0, rating_count: 0,
  }));
}

export function useMountains() {
  const [items, setItems] = useState<MountainLite[]>(() => fromMock());
  const [live, setLive] = useState(false);

  useEffect(() => {
    let alive = true;
    api<{ data: MountainLite[] }>("/mountains?per_page=50")
      .then((res) => {
        if (!alive || !res.data?.length) return;
        setItems(res.data.map((m) => ({
          ...m,
          latitude: m.latitude ?? FALLBACK_GEO[m.slug]?.[0] ?? null,
          longitude: m.longitude ?? FALLBACK_GEO[m.slug]?.[1] ?? null,
          rating_avg: Number(m.rating_avg ?? 0),
          rating_count: Number(m.rating_count ?? 0),
        })));
        setLive(true);
      })
      .catch(() => { /* API belum jalan: tetap pakai data bawaan */ });
    return () => { alive = false; };
  }, []);

  return { mountains: items, live };
}

/** Jarak lurus (km) antara dua titik koordinat, rumus haversine. */
export function distanceKm(a: [number, number], b: [number, number]): number {
  const R = 6371;
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(b[0] - a[0]);
  const dLon = rad(b[1] - a[1]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export const formatKm = (km: number) => (km < 10 ? km.toFixed(1) : Math.round(km).toLocaleString("id-ID")) + " km";