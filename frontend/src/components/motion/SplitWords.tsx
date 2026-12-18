import { Fragment } from "react";

/**
 * Teks yang muncul per kata (dianimasikan GSAP oleh MotionController lewat atribut data-split).
 * Dirender sebagai JSX biasa, jadi aman untuk React dan terbaca utuh oleh pembaca layar.
 */
export default function SplitWords({ text, className = "", delay }: { text: string; className?: string; delay?: number }) {
  const words = text.split(" ");
  return (
    <span data-split data-delay={delay} className={className} aria-label={text}>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span aria-hidden className="hb-w"><span className="hb-wi">{w}</span></span>
          {i < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </span>
  );
}