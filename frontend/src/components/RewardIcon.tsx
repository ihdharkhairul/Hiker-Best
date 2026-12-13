import { Medal, Award, Trophy, Crown } from "lucide-react";

const TONE = {
  bronze: { Icon: Medal, color: "text-amber-700" },
  silver: { Icon: Award, color: "text-slate-500" },
  gold: { Icon: Trophy, color: "text-yellow-600" },
  expert: { Icon: Crown, color: "text-emerald-800" },
} as const;

export default function RewardIcon({ label, className = "h-6 w-6" }: { label: string; className?: string }) {
  const k = label.toLowerCase();
  const key = k.includes("silver") ? "silver" : k.includes("gold") ? "gold" : k.includes("expert") ? "expert" : "bronze";
  const { Icon, color } = TONE[key];
  return <Icon className={`${className} ${color}`} strokeWidth={1.8} />;
}