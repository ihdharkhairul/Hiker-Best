"use client";

import { useMemo } from "react";
import { Mountain } from "lucide-react";
import { VBars } from "@/components/charts/HbCharts";
import type { Certificate } from "@/lib/types";
import { useApi } from "@/lib/useApi";
import { Card, Skeleton } from "./ui";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

/** Grafik berapa kali pengguna mendaki (pendakian terverifikasi) dalam 6 bulan terakhir. Batang tumbuh dengan animasi saat tampil. */
export default function HikeActivity() {
  const { data, loading } = useApi<{ data: Certificate[] }>("/history");
  const list = data?.data;

  const series = useMemo(() => {
    const now = new Date();
    const base = Array.from({ length: 6 }, (_, i) => { const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1); return { key: `${d.getFullYear()}-${d.getMonth()}`, m: MONTHS[d.getMonth()], v: 0 }; });
    for (const c of list ?? []) { const d = new Date(c.hike_date); const row = base.find((b) => b.key === `${d.getFullYear()}-${d.getMonth()}`); if (row) row.v += 1; }
    return base;
  }, [list]);

  if (loading) return <Skeleton className="h-64" />;
  const total = list?.length ?? 0;
  const recent = series.reduce((s, x) => s + x.v, 0);

  return (
    <Card title="Aktivitas Mendaki" sub="Jumlah pendakian terverifikasi per bulan, 6 bulan terakhir"
      action={<span className="hb-chip hb-tone-emerald inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold"><Mountain className="h-3.5 w-3.5" aria-hidden />{total} pendakian</span>}>
      <div className="h-56 sm:h-64" role="img" aria-label={`Grafik pendakian per bulan: ${recent} pendakian dalam 6 bulan terakhir, ${total} secara keseluruhan`}>
        <VBars data={series} xKey="m" yKey="v" />
      </div>
      {total === 0 && <p className="hb-mute mt-2 text-center text-xs font-medium">Belum ada pendakian terverifikasi. Grafik akan terisi setelah bukti pendakianmu disetujui admin.</p>}
    </Card>
  );
}