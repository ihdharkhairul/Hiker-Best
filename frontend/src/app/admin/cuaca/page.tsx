"use client";

import AdminCrud from "@/components/panel/AdminCrud";
import WeatherBoard from "@/components/weather/WeatherBoard";
import { formatDate } from "@/lib/api";
import type { Mountain, Paged } from "@/lib/types";
import { useApi } from "@/lib/useApi";

interface W { id: number; mountain_id: number; record_date: string; temperature: string; humidity: number; wind_speed: string | null; weather_condition: string; is_safe: boolean; notes: string | null; mountain?: { name: string } }

export default function AdminWeatherPage() {
  const ms = useApi<Paged<Mountain>>("/mountains?per_page=50");
  const mountains = ms.data?.data ?? [];
  return (
    <div className="space-y-6">
      <WeatherBoard role="admin" />
      <AdminCrud<W>
        title="Catatan Cuaca Manual" sub="Dipakai sebagai cadangan bila data BMKG belum tersedia untuk gunung tersebut." noun="catatan cuaca" path="/admin/weather" update="put"
        defaults={{ mountain_id: String(mountains[0]?.id ?? ""), weather_condition: "Cerah", is_safe: true, record_date: new Date().toISOString().slice(0, 10) }}
        toValues={(r) => ({ ...(r as unknown as Record<string, unknown>), record_date: String(r.record_date).slice(0, 10) })}
        cols={[
          { label: "Gunung", cell: (r) => <span className="font-bold">{r.mountain?.name}</span> }, { label: "Tanggal", cell: (r) => formatDate(r.record_date) },
          { label: "Suhu", cell: (r) => `${Number(r.temperature).toFixed(0)}\u00B0C` }, { label: "Kondisi", cell: (r) => r.weather_condition },
          { label: "Status", cell: (r) => (r.is_safe ? "Aman" : "Waspada") },
        ]}
        fields={[
          { key: "mountain_id", label: "Gunung", type: "select", req: true, options: mountains.map((m) => ({ v: String(m.id), l: m.name })) },
          { key: "record_date", label: "Tanggal", type: "date", req: true, half: true }, { key: "weather_condition", label: "Kondisi", type: "select", options: ["Cerah", "Berawan", "Mendung", "Hujan Ringan", "Hujan Lebat", "Berkabut", "Badai"], half: true },
          { key: "temperature", label: "Suhu (\u00B0C)", type: "number", step: "0.1", req: true, half: true }, { key: "humidity", label: "Kelembapan (%)", type: "number", req: true, half: true },
          { key: "wind_speed", label: "Kecepatan angin (km/jam)", type: "number", step: "0.1", half: true }, { key: "is_safe", label: "Aman didaki", type: "checkbox", hint: "Aman didaki", half: true },
          { key: "notes", label: "Catatan", type: "textarea", nullable: true },
        ]}
      />
    </div>
  );
}