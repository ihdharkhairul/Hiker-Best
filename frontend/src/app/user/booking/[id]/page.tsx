"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import UnifiedSidebar from "@/components/UnifiedSidebar";
import { MOCK_USER_BOOKINGS } from "@/lib/mockData";
import { Upload, ArrowLeft } from "lucide-react";

export default function UserBookingDetailPage() {
  const { id } = useParams<{ id: string }>();
  const booking = MOCK_USER_BOOKINGS.find((b) => String(b.id) === id) || MOCK_USER_BOOKINGS[0];

  return (
    <UnifiedSidebar role="user">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-black text-slate-900">Detail Booking #{booking.code}</h1>
          <Link href="/user/booking" className="btn btn-sm rounded-xl"><ArrowLeft className="h-4 w-4" /> Kembali</Link>
        </div>
        <div className="rounded-3xl bg-white border border-slate-200 p-6 space-y-3 text-sm">
          <div className="flex justify-between"><span className="text-slate-500">Gunung</span><span className="font-bold">{booking.mountain}</span></div>
          <div className="flex justify-between"><span className="text-slate-500">Tanggal Mendaki</span><span className="font-bold">{booking.date}</span></div>
          <div className="flex justify-between"><span className="text-slate-500">Jumlah Peserta</span><span className="font-bold">{booking.participants} orang</span></div>
          <div className="flex justify-between"><span className="text-slate-500">Total Biaya</span><span className="font-bold text-emerald-700">Rp {booking.total.toLocaleString("id-ID")}</span></div>
          <div className="flex justify-between"><span className="text-slate-500">Status</span><span className="badge badge-soft badge-success">{booking.status}</span></div>
          <div className="pt-4">
            <Link href={`/user/booking/${booking.id}/bukti`} className="btn rounded-xl bg-emerald-600 text-white border-none">
              <Upload className="h-4 w-4" /> Upload Bukti Pendakian (2 Foto)
            </Link>
          </div>
        </div>
      </div>
    </UnifiedSidebar>
  );
}