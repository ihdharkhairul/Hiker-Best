import {
  Award, Backpack, BookOpen, CloudSun, Compass, History, Image as ImageIcon, LayoutDashboard, ListChecks,
  Map as MapIcon, MessageSquareText, Mountain, Ticket, Trophy, UserCircle, Users, type LucideIcon,
} from "lucide-react";

export type Tone = "emerald" | "sky" | "amber" | "violet" | "rose" | "teal";
export interface MenuItem { href: string; label: string; icon: LucideIcon; tone: Tone }

export const ADMIN_MENU: MenuItem[] = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard, tone: "emerald" },
  { href: "/admin/users", label: "Pengguna", icon: Users, tone: "sky" },
  { href: "/admin/gunung", label: "Gunung", icon: Mountain, tone: "teal" },
  { href: "/admin/booking", label: "Booking", icon: Ticket, tone: "amber" },
  { href: "/admin/bukti", label: "Bukti", icon: ImageIcon, tone: "violet" },
  { href: "/admin/sertifikat", label: "Sertifikat", icon: Award, tone: "amber" },
  { href: "/admin/ulasan", label: "Ulasan", icon: MessageSquareText, tone: "rose" },
  { href: "/admin/cuaca", label: "Cuaca", icon: CloudSun, tone: "sky" },
  { href: "/admin/tips", label: "Tips", icon: BookOpen, tone: "emerald" },
  { href: "/admin/peralatan", label: "Peralatan", icon: Backpack, tone: "teal" },
  { href: "/admin/checklist", label: "Checklist", icon: ListChecks, tone: "violet" },
];

export const USER_MENU: MenuItem[] = [
  { href: "/user/dashboard", label: "Dashboard", icon: LayoutDashboard, tone: "emerald" },
  { href: "/user/destinasi", label: "Destinasi", icon: Compass, tone: "teal" },
  { href: "/user/booking", label: "Booking", icon: Ticket, tone: "amber" },
  { href: "/user/peta-offline", label: "Peta Offline", icon: MapIcon, tone: "sky" },
  { href: "/user/cuaca", label: "Cuaca", icon: CloudSun, tone: "sky" },
  { href: "/user/tips", label: "Tips", icon: BookOpen, tone: "emerald" },
  { href: "/user/checklist", label: "Checklist", icon: ListChecks, tone: "violet" },
  { href: "/user/peralatan", label: "Peralatan", icon: Backpack, tone: "teal" },
  { href: "/user/sertifikat", label: "Sertifikat", icon: Award, tone: "amber" },
  { href: "/user/riwayat", label: "Riwayat", icon: History, tone: "rose" },
  { href: "/user/reward", label: "Reward", icon: Trophy, tone: "amber" },
  { href: "/user/ulasan", label: "Ulasan", icon: MessageSquareText, tone: "rose" },
  { href: "/user/profil", label: "Profil", icon: UserCircle, tone: "violet" },
];

export const DOCK: Record<"admin" | "user", string[]> = {
  admin: ["/admin/dashboard", "/admin/gunung", "/admin/booking", "/admin/bukti"],
  user: ["/user/dashboard", "/user/destinasi", "/user/booking", "/user/peta-offline"],
};

const SUB: Record<string, [string, string]> = {
  dashboard: ["Dashboard", "Ringkasan aktivitas dan data terbaru"],
  users: ["Pengguna", "Kelola akun pendaki dan administrator"],
  gunung: ["Kelola Gunung", "Data gunung, koordinat, kode BMKG, dan peta offline"],
  destinasi: ["Destinasi Gunung", "Pilih gunung tujuan dan lanjutkan ke pemesanan"],
  booking: ["Booking", "Pemesanan tiket pendakian"],
  bukti: ["Bukti Pendakian", "Verifikasi foto puncak dan aktivitas"],
  sertifikat: ["Sertifikat", "Sertifikat digital pendakian"],
  cuaca: ["Cuaca BMKG", "Prakiraan cuaca resmi untuk setiap gunung"],
  tips: ["Tips Pendakian", "Panduan persiapan dan keselamatan"],
  peralatan: ["Peralatan", "Daftar perlengkapan pendakian"],
  checklist: ["Checklist", "Kesiapan sebelum berangkat"],
  profil: ["Profil Saya", "Data akun dan keamanan"],
  riwayat: ["Riwayat Pendakian", "Semua gunung yang pernah kamu daki"],
  reward: ["Reward", "Level dan pencapaian pendaki"],
  ulasan: ["Ulasan", "Ulasan gunung dan platform"],
  "peta-offline": ["Peta Offline", "Unduh peta sebelum berangkat, sinyal di jalur sering hilang"],
};

/** Judul dan subjudul banner dari alamat halaman. */
export function pageMeta(pathname: string, role: "admin" | "user"): { title: string; sub: string; big: boolean } {
  const parts = pathname.split("/").filter(Boolean).slice(1);
  const seg = parts[0] ?? "dashboard";
  if (seg === "dashboard") {
    return role === "admin"
      ? { title: "Dashboard Overview", sub: "Pantau operasional HikerBest di seluruh Jawa Barat", big: true }
      : { title: "Dashboard Pendaki", sub: "Pantau booking, cuaca gunung, dan pencapaianmu", big: true };
  }
  if (seg === "booking" && parts[1] === "buat") return { title: "Booking Baru", sub: "Empat langkah menuju tiket pendakianmu", big: false };
  if (seg === "booking" && parts[1]) return { title: "Detail Booking", sub: "Status, peserta, dan bukti pendakian", big: false };
  if ((seg === "destinasi" || seg === "gunung") && parts[1]) return { title: "Detail Gunung", sub: "Informasi lengkap, cuaca, dan ulasan pendaki", big: false };
  const s = SUB[seg] ?? ["Panel", "HikerBest"];
  return { title: s[0], sub: s[1], big: false };
}