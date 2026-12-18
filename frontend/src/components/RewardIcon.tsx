import { Medal, Award, Trophy, Crown } from "lucide-react";

const TONE = {
  bronze: { Icon: Medal },
  silver: { Icon: Award },
  gold: { Icon: Trophy },
  expert: { Icon: Crown },
} as const;

export default function RewardIcon({ label, className = "h-6 w-6" }: { label: string; className?: string }) {
  const k = label.toLowerCase();
  const key = k.includes("silver") ? "silver" : k.includes("gold") ? "gold" : k.includes("expert") ? "expert" : "bronze";
  const { Icon } = TONE[key];
  return <Icon data-k={key} className={`hb-reward-ico ${className}`} strokeWidth={1.8} />;
}