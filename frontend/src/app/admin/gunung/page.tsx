"use client";

import Link from "next/link";
import { Eye } from "lucide-react";
import AdminCrud from "@/components/panel/AdminCrud";
import type { Mountain } from "@/lib/types";
import { rupiah } from "@/lib/api";
import { useAuth } from "@/lib/auth";

const STATUS: Record<string, [string, string]> = { open: ["Buka", "hb-tone-emerald"], closed: ["Tutup", "hb-tone-rose"], maintenance: ["Perawatan", "hb-tone-amber"] };
const yes = (ok: boolean, label: string) => <span className={`${ok ? "hb-tone-emerald" : "hb-tone-rose"} hb-chip rounded-full px-2 py-0.5 text-[10px] font-bold`}>{label} {ok ? "ada" : "belum"}</span>;

export default function AdminMountainsPage() {
  const { user } = useAuth();
  const isSuper = !!user?.is_super_admin;
  return (
    <AdminCrud<Mountain>
      canCreate={isSuper} canDelete={isSuper}
      title="Kelola Gunung" sub={isSuper ? "Data gunung, koordinat peta, kode wilayah BMKG untuk cuaca, dan berkas peta offline." : "Gunung yang kamu kelola. Menambah atau menghapus gunung hanya bisa dilakukan Super Admin."} noun="gunung" path="/admin/mountains" searchable update="post"
      defaults={{ difficulty: "Sedang", status: "open", quota: 100, ticket_price: 0, is_featured: false }}
      toValues={(r) => ({ ...(r as unknown as Record<string, unknown>), trails: (r.trails ?? []).join(", "), latitude: r.latitude ?? "", longitude: r.longitude ?? "", bmkg_adm4: r.bmkg_adm4 ?? "", weather_area: r.weather_area ?? "", thumbnail: undefined, offline_map: undefined, gallery: undefined })}
      cols={[
        { label: "Gunung", cell: (r) => <div className="flex items-center gap-3">{r.thumbnail_url ? <img src={r.thumbnail_url} alt="" className="h-11 w-11 rounded-xl object-cover" /> : <span className="hb-chip hb-tone-teal h-11 w-11 rounded-xl" />}<div><p className="font-bold">{r.name}</p><p className="hb-mute text-[11px]">{r.city} &middot; {r.altitude.toLocaleString("id-ID")} mdpl &middot; {r.difficulty}</p></div></div> },
        { label: "Tiket", cell: (r) => <div><p className="font-semibold">{rupiah(r.ticket_price)}</p><p className="hb-mute text-[11px]">kuota {r.quota}</p></div> },
        { label: "Status", cell: (r) => { const s = STATUS[r.status]; return <span className={`${s[1]} hb-chip rounded-full px-2.5 py-0.5 text-[11px] font-bold`}>{s[0]}</span>; } },
        { label: "Kelengkapan", cell: (r) => <div className="flex flex-wrap gap-1">{yes(r.latitude != null && r.longitude != null, "Koordinat")}{yes(!!r.bmkg_adm4, "BMKG")}{yes(r.has_offline_map, "Peta")}</div> },
      ]}
      extra={(r) => <Link href={`/admin/gunung/${r.slug}`} aria-label="Lihat detail" className="hb-chip hb-tone-emerald flex h-9 w-9 items-center justify-center rounded-xl"><Eye className="h-4 w-4" /></Link>}
      fields={[
        { key: "name", label: "Nama gunung", req: true }, { key: "location", label: "Lokasi / kawasan", req: true, half: true }, { key: "city", label: "Kota / kabupaten", req: true, half: true },
        { key: "altitude", label: "Ketinggian (mdpl)", type: "number", req: true, half: true }, { key: "difficulty", label: "Kesulitan", type: "select", options: ["Mudah", "Sedang", "Sulit", "Sangat Sulit"], half: true },
        { key: "ticket_price", label: "Harga tiket (Rp)", type: "number", req: true, half: true }, { key: "quota", label: "Kuota per hari", type: "number", req: true, half: true },
        { key: "status", label: "Status", type: "select", options: ["open", "closed", "maintenance"], half: true }, { key: "est_duration", label: "Estimasi durasi", half: true, hint: "Contoh: 2 hari 1 malam" },
        { key: "latitude", label: "Latitude", type: "number", step: "any", half: true, nullable: true, hint: "Contoh -6.892. Negatif untuk selatan khatulistiwa." },
        { key: "longitude", label: "Longitude", type: "number", step: "any", half: true, nullable: true, hint: "Contoh 108.400. Jangan tertukar dengan latitude." },
        { key: "bmkg_adm4", label: "Kode wilayah BMKG (adm4)", half: true, nullable: true, hint: "Format 32.05.14.2001 (provinsi.kab.kec.desa). Dipakai untuk cuaca resmi BMKG." },
        { key: "weather_area", label: "Nama area cuaca", half: true, nullable: true, hint: "Opsional, tampil di halaman cuaca." },
        { key: "trails", label: "Jalur pendakian", hint: "Pisahkan dengan koma, contoh: Linggarjati, Palutungan, Apuy.", nullable: true },
        { key: "description", label: "Deskripsi", type: "textarea", nullable: true },
        { key: "thumbnail", label: "Foto utama", type: "file", hint: "Maksimal 3 MB. Kosongkan bila tidak diganti." },
        { key: "gallery", label: "Galeri foto", type: "files", hint: "Boleh banyak file, masing-masing maksimal 3 MB." },
        { key: "offline_map", label: "Peta offline", type: "file", hint: "pdf, jpg, png, webp, gpx, atau geojson, maksimal 20 MB. Diunduh pendaki setelah booking disetujui." },
        { key: "remove_offline_map", label: "Hapus peta offline", type: "checkbox", hint: "Hapus peta offline yang sudah ada", half: true },
        { key: "is_featured", label: "Unggulan", type: "checkbox", hint: "Tampilkan di beranda", half: true },
      ]}
    />
  );
}