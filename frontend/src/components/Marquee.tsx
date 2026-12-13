import type { CSSProperties, ReactNode } from "react";

/**
 * Baris kartu yang bergerak terus. Isi digandakan dua kali, lalu digeser 50% agar putarannya tanpa sambungan.
 * Daftar pendek diulang di dalam grup supaya tidak ada celah di layar lebar.
 */
export default function Marquee({ items, direction = "left", secondsPerItem = 6, label }: {
  items: ReactNode[];
  direction?: "left" | "right";
  secondsPerItem?: number;
  label: string;
}) {
  if (items.length === 0) return null;
  const reps = Math.max(1, Math.ceil(12 / items.length));
  const group = Array.from({ length: reps }, (_, r) => items.map((node, i) => <div key={`${r}-${i}`} className="shrink-0">{node}</div>));
  const seconds = Math.max(30, reps * items.length * secondsPerItem);
  const style = { "--hb-dur": `${seconds}s` } as CSSProperties;
  return (
    <div className="hb-marquee" data-dir={direction} style={style} role="region" aria-label={label}>
      <div className="hb-marquee-track">
        <div className="hb-marquee-group">{group}</div>
        <div className="hb-marquee-group" aria-hidden="true" inert>{group}</div>
      </div>
    </div>
  );
}