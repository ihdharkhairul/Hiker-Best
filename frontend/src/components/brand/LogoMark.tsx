/**
 * Logo HikerBest (gambar tanpa latar: pendaki, gunung, dan matahari terbit).
 * Satu sumber untuk navbar, panel, footer, loader, dan halaman masuk. Tanpa latar, jadi tetap terbaca di tema terang, gelap, dan warna;
 * garis tepinya gelap dan warna matahari serta gunung cukup terang untuk latar gelap.
 */
export default function LogoMark({ className = "h-10 w-10", title }: { className?: string; title?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src="/brand/logo.png" alt={title ?? ""} aria-hidden={title ? undefined : true} draggable={false} decoding="async" className={`${className} shrink-0 select-none object-contain`} />
  );
}
