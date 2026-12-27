import { Backpack, ClipboardCheck, Compass, Droplets, Flame, HeartPulse, Leaf, LifeBuoy, type LucideIcon } from "lucide-react";

/** Pilih ikon + warna dari judul/kategori tips supaya tiap artikel punya sampul yang sesuai topik. */
const RULES: { re: RegExp; icon: LucideIcon; from: string; to: string }[] = [
  { re: /navigasi|orientasi|peta|kompas/i, icon: Compass, from: "#0ea5e9", to: "#1d4ed8" },
  { re: /air|hidrasi/i, icon: Droplets, from: "#22d3ee", to: "#0369a1" },
  { re: /leave no trace|etika|sampah|lingkungan/i, icon: Leaf, from: "#34d399", to: "#047857" },
  { re: /tersesat|darurat|evakuasi/i, icon: LifeBuoy, from: "#fb7185", to: "#be123c" },
  { re: /survival|bertahan/i, icon: Flame, from: "#fb923c", to: "#b45309" },
  { re: /kesehatan|sehat|p3k|cedera/i, icon: HeartPulse, from: "#f472b6", to: "#be185d" },
  { re: /peralatan|perlengkapan|gear|ransel|tas/i, icon: Backpack, from: "#a78bfa", to: "#6d28d9" },
  { re: /persiapan|rencana|checklist/i, icon: ClipboardCheck, from: "#a3e635", to: "#15803d" },
];
const FALLBACK = RULES[RULES.length - 1];

/** Sampul tips: foto unggahan admin bila ada, selain itu ilustrasi ikon bergradasi. */
export default function TipCover({ title, category, src, className = "" }: { title: string; category: string; src?: string | null; className?: string }) {
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt="" loading="lazy" className={`h-full w-full object-cover ${className}`} />;
  }
  const r = RULES.find((x) => x.re.test(title)) ?? RULES.find((x) => x.re.test(category)) ?? FALLBACK;
  const Icon = r.icon;
  return (
    <div aria-hidden className={`relative flex h-full w-full items-center justify-center overflow-hidden ${className}`} style={{ background: `linear-gradient(135deg, ${r.from}, ${r.to})` }}>
      <span className="absolute -left-10 -top-10 h-44 w-44 rounded-full bg-white/15" />
      <span className="absolute -bottom-14 -right-8 h-52 w-52 rounded-full bg-white/10" />
      <span className="absolute inset-6 rounded-3xl border border-white/20" />
      <span className="relative flex h-20 w-20 items-center justify-center rounded-3xl bg-white/20 text-white shadow-lg ring-1 ring-white/40 backdrop-blur-sm">
        <Icon className="h-10 w-10" strokeWidth={1.75} />
      </span>
    </div>
  );
}
