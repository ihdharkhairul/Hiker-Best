"use client";

import Link from "next/link";
import UnifiedSidebar from "@/components/UnifiedSidebar";
import { MOCK_USER_BOOKINGS } from "@/lib/mockData";
import { Plus, Upload, Eye } from "lucide-react";

export default function UserBookingListPage() {
  return (
    <UnifiedSidebar role="user">
      <div className="space-y-6">
        <div className="liquid-glass rounded-3xl p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black text-slate-900">Booking Pendakian Saya</h1>
            <p className="text-sm text-slate-600">Pantau status izin pendakian dan upload bukti puncak.</p>
          </div>
          <Link href="/user/booking/buat" className="btn rounded-2xl bg-emerald-600 text-white border-none">
            <Plus className="h-4 w-4" /> Buat Booking
          </Link>
        </div>

        <div className="rounded-3xl bg-white border border-slate-200 p-5 overflow-x-auto">
          <table className="table">
            <thead><tr><th>Kode</th><th>Gunung</th><th>Tanggal</th><th>Peserta</th><th>Total</th><th>Status</th><th>Aksi</th></tr></thead>
            <tbody>
              {MOCK_USER_BOOKINGS.map((b) => (
                <tr key={b.id}>
                  <td className="font-bold">{b.code}</td>
                  <td>{b.mountain}</td>
                  <td>{b.date}</td>
                  <td>{b.participants} org</td>
                  <td>Rp {b.total.toLocaleString("id-ID")}</td>
                  <td><span className="badge badge-soft badge-success">{b.status}</span></td>
                  <td className="flex gap-2">
                    <Link href={`/user/booking/${b.id}`} className="btn btn-xs rounded-lg"><Eye className="h-3.5 w-3.5" /> Detail</Link>
                    <Link href={`/user/booking/${b.id}/bukti`} className="btn btn-xs rounded-lg bg-emerald-600 text-white border-none"><Upload className="h-3.5 w-3.5" /> Bukti</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </UnifiedSidebar>
  );
}