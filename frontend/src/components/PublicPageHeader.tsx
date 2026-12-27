/** Judul halaman publik: satu pola untuk Destinasi, Tips, Cuaca, Verifikasi (sama dengan halaman Cuaca). */
export default function PublicPageHeader({ title, accent, sub }: { title: string; accent?: string; sub?: string }) {
  return (
    <div data-reveal className="mb-6">
      <h1 className="text-3xl font-black sm:text-5xl">{title}{accent && <> <span className="text-[var(--hb-accent)]">{accent}</span></>}</h1>
      {sub && <p className="hb-mute mt-2 max-w-2xl text-sm sm:text-base">{sub}</p>}
    </div>
  );
}
