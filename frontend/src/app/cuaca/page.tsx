import Link from "next/link";
import { CloudSun, Droplets, Wind, ArrowRight } from "lucide-react";
import { MOCK_MOUNTAINS } from "@/lib/mockData";

export default function CuacaPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 space-y-8">
      <div className="liquid-glass rounded-3xl p-8 text-center">
        <span className="badge badge-soft badge-info font-bold mb-2">Update Harian</span>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900">Informasi <span className="text-sky-600">Cuaca</span> 12 Gunung</h1>
        <p className="mt-2 text-sm text-slate-600 max-w-md mx-auto">Pantau suhu, kelembaban, angin, dan status keamanan jalur sebelum mendaki.</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {MOCK_MOUNTAINS.map((m) => (
          <div key={m.id} className="rounded-3xl bg-white border border-slate-200 p-6 shadow-xs hover:shadow-lg transition-shadow">
            <div className="flex items-start justify-between">
              <div><h2 className="text-lg font-extrabold text-slate-900">{m.name}</h2><p className="text-xs text-slate-500">{m.weather.record_date}</p></div>
              <CloudSun className="h-7 w-7 text-sky-500" />
            </div>
            <div className="mt-4 text-4xl font-black text-slate-900">{m.weather.temperature}°C</div>
            <p className="text-sm font-medium text-slate-600 mt-1">{m.weather.condition}</p>
            <div className="mt-4 flex items-center gap-4 text-xs text-slate-500">
              <span className="flex items-center gap-1"><Droplets className="h-3.5 w-3.5 text-sky-500" /> {m.weather.humidity}%</span>
              <span className="flex items-center gap-1"><Wind className="h-3.5 w-3.5 text-slate-400" /> {m.weather.wind_speed} km/jam</span>
            </div>
            <div className="mt-4 flex items-center justify-between pt-4 border-t border-slate-100">
              <span className={`rounded-full px-3 py-1 text-xs font-bold ${m.weather.is_safe ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"}`}>{m.weather.is_safe ? "Aman Didaki" : "Tidak Aman"}</span>
              <Link href={`/destinasi/${m.slug}`} className="text-xs font-bold text-emerald-600 flex items-center gap-1 hover:underline">Detail <ArrowRight className="h-3.5 w-3.5" /></Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}