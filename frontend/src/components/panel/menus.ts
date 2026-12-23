import {
  Award, Backpack, BookOpen, CloudSun, Compass, History, Image as ImageIcon, LayoutDashboard, ListChecks,
  Map as MapIcon, MessageSquareText, Mountain, ShieldCheck, Ticket, Trophy, UserCircle, Users, type LucideIcon,
} from "lucide-react";

export type Tone = "emerald" | "sky" | "amber" | "violet" | "rose" | "teal";
/** group: judul kelompok di sidebar dan sheet mobile. short: label pendek untuk dock. */
export interface MenuItem { href: string; label: string; icon: LucideIcon; tone: Tone; group: string; short?: string;
  /** true = hanya tampil untuk Super Admin (Admin Gunung tidak melihat menu ini). */
  superOnly?: boolean }

/** Urutan = urutan tampil. Kelompok admin mengikuti tugas utama: tindakan dulu, lalu data, lalu konten. */
export const ADMIN_MENU: MenuItem[] = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard, tone: "emerald", group: "Ringkasan" },
  { href: "/admin/booking", label: "Booking", icon: Ticket, tone: "amber", group: "Perlu tindakan" },
  { href: "/admin/bukti", label: "Bukti Pendakian", short: "Bukti", icon: ImageIcon, tone: "violet", group: "Perlu tindakan" },
  { href: "/admin/gunung", label: "Gunung", icon: Mountain, tone: "teal", group: "Data" },
  { href: "/admin/admin-gunung", label: "Admin Gunung", icon: ShieldCheck, tone: "violet", group: "Data", superOnly: true },
  { href: "/admin/users", label: "Pengguna", icon: Users, tone: "sky", group: "Data", superOnly: true },
  { href: "/admin/sertifikat", label: "Sertifikat", icon: Award, tone: "amber", group: "Data" },
  { href: "/admin/ulasan", label: "Ulasan", icon: MessageSquareText, tone: "rose", group: "Data" },
  { href: "/admin/cuaca", label: "Cuaca", icon: CloudSun, tone: "sky", group: "Konten panduan" },
  { href: "/admin/tips", label: "Tips", icon: BookOpen, tone: "emerald", group: "Konten panduan", superOnly: true },
  { href: "/admin/peralatan", label: "Peralatan", icon: Backpack, tone: "teal", group: "Konten panduan", superOnly: true },
  { href: "/admin/checklist", label: "Checklist", icon: ListChecks, tone: "violet", group: "Konten panduan", superOnly: true },
];

/** Kelompok pendaki mengikuti urutan perjalanan: rencanakan, siapkan, lalu setelah mendaki. */
export const USER_MENU: MenuItem[] = [
  { href: "/user/dashboard", label: "Dashboard", icon: LayoutDashboard, tone: "emerald", group: "Rencana" },
  { href: "/user/destinasi", label: "Destinasi", icon: Compass, tone: "teal", group: "Rencana" },
  { href: "/user/booking", label: "Booking Saya", short: "Booking", icon: Ticket, tone: "amber", group: "Rencana" },
  { href: "/user/cuaca", label: "Cuaca", icon: CloudSun, tone: "sky", group: "Persiapan" },
  { href: "/user/peta-offline", label: "Peta Offline", short: "Peta", icon: MapIcon, tone: "sky", group: "Persiapan" },
  { href: "/user/checklist", label: "Checklist", icon: ListChecks, tone: "violet", group: "Persiapan" },
  { href: "/user/peralatan", label: "Peralatan", icon: Backpack, tone: "teal", group: "Persiapan" },
  { href: "/user/tips", label: "Tips", icon: BookOpen, tone: "emerald", group: "Persiapan" },
  { href: "/user/riwayat", label: "Riwayat", icon: History, tone: "rose", group: "Setelah mendaki" },
  { href: "/user/sertifikat", label: "Sertifikat", icon: Award, tone: "amber", group: "Setelah mendaki" },
  { href: "/user/reward", label: "Reward", icon: Trophy, tone: "amber", group: "Setelah mendaki" },
  { href: "/user/ulasan", label: "Ulasan", icon: MessageSquareText, tone: "rose", group: "Setelah mendaki" },
  { href: "/user/profil", label: "Profil", icon: UserCircle, tone: "violet", group: "Akun" },
];

/** Menu dikelompokkan sesuai urutan kemunculan kelompoknya. */
export function groupMenu(menu: MenuItem[]): { group: string; items: MenuItem[] }[] {
  const out: { group: string; items: MenuItem[] }[] = [];
  for (const m of menu) {
    const g = out.find((x) => x.group === m.group);
    if (g) g.items.push(m); else out.push({ group: m.group, items: [m] });
  }
  return out;
}

export const DOCK: Record<"admin" | "user", string[]> = {
  admin: ["/admin/dashboard", "/admin/gunung", "/admin/booking", "/admin/bukti"],
  user: ["/user/dashboard", "/user/destinasi", "/user/booking", "/user/peta-offline"],
};

const SUB: Record<string, [string, string]> = {
  dashboard: ["Dashboard", "Ringkasan aktivitas dan data terbaru"],
  users: ["Pengguna", "Kelola akun pendaki dan administrator"],
  "admin-gunung": ["Admin Gunung", "Akun admin per gunung. Setiap admin hanya mengelola gunung yang ditetapkan."],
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
  if (seg === "booking" && parts[1] === "buat") return { title: "Pendaftaran Pendakian", sub: "Ajukan izin pendakian dengan empat langkah mudah.", big: false };
  if (seg === "booking" && parts[1]) return { title: "Detail Booking", sub: "Status, peserta, dan bukti pendakian", big: false };
  if ((seg === "destinasi" || seg === "gunung") && parts[1]) return { title: "Detail Gunung", sub: "Informasi lengkap, cuaca, dan ulasan pendaki", big: false };
  if (seg === "booking" && role === "user") return { title: "Booking Saya", sub: "Semua pemesanan tiket pendakianmu", big: false };
  if (seg === "checklist" && role === "admin") return { title: "Master Checklist", sub: "Daftar item yang dipakai pendaki untuk mode tektok dan camp", big: false };
  if (seg === "sertifikat" && role === "admin") return { title: "Sertifikat Digital", sub: "Sertifikat yang terbit dari bukti pendakian yang disetujui", big: false };
  const s = SUB[seg] ?? ["Panel", "HikerBest"];
  return { title: s[0], sub: s[1], big: false };
}