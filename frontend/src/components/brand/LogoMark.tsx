/**
 * Logo HikerBest (SVG orisinal): matahari berkacamata bergaya coretan tangan yang terbit
 * di balik puncak gunung, di atas kotak hijau hutan. Satu sumber untuk navbar, panel, footer, loader, dan favicon (app/icon.svg).
 */
export default function LogoMark({ className = "h-10 w-10", title }: { className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={`${className} shrink-0`} role={title ? "img" : undefined} aria-hidden={title ? undefined : true} aria-label={title}>
      <rect width="64" height="64" rx="16" fill="#1F4D3A" />
      {/* Sinar: garis coretan, panjangnya sengaja tidak sama */}
      <g stroke="#FDE047" strokeWidth="2.6" strokeLinecap="round" fill="none">
        <path d="M32 11.5 L32.4 5.5" />
        <path d="M42.4 15.8 L46.2 11.6" />
        <path d="M21.8 16.2 L18.6 12.9" />
        <path d="M46.6 25.4 L52.6 24.6" />
        <path d="M17.4 26.1 L12.2 26.9" />
        <path d="M45.8 33.2 L49.8 35.4" strokeWidth="2" />
      </g>
      {/* Matahari + garis tepi kedua yang sedikit meleset agar terasa digambar tangan */}
      <circle cx="32" cy="26" r="11" fill="#FACC15" />
      <circle cx="32.5" cy="25.6" r="11.3" fill="none" stroke="#EAB308" strokeWidth="1.3" strokeDasharray="44 3 20 2" />
      {/* Kacamata hitam */}
      <path d="M23.6 22.1 C28 21.6 36 21.6 40.4 22.1" stroke="#111827" strokeWidth="1.7" strokeLinecap="round" fill="none" />
      <path d="M24.6 22.4 H31 L30.4 25.6 Q30 27.5 27.7 27.5 Q25.3 27.4 25 25.6 Z" fill="#111827" />
      <path d="M33 22.4 H39.4 L39 25.6 Q38.6 27.5 36.3 27.5 Q34 27.4 33.6 25.6 Z" fill="#111827" />
      <path d="M26.2 23.6 L28 23.4" stroke="#fff" strokeOpacity=".75" strokeWidth="1" strokeLinecap="round" />
      {/* Senyum */}
      <path d="M29.6 30.6 Q32.1 32.9 34.6 30.4" stroke="#92400E" strokeWidth="1.6" strokeLinecap="round" fill="none" />
      {/* Gunung: puncak belakang hijau, puncak depan lime dengan tepi coretan */}
      <path d="M25 64 L44 40.5 L51.5 48.5 L57.5 44.5 L64 50 V64 Z" fill="#2E7D5B" stroke="#14532D" strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M0 64 V51 L12 40.5 L19 46.5 L30.5 35.5 L47 64 Z" fill="#BEF264" stroke="#14532D" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M30.5 35.5 L26.6 40.2 L29 39.4 L30.6 41.6 L32.9 39.2 Z" fill="#fff" />
      <path d="M8 56 Q15 53 22 56" stroke="#14532D" strokeOpacity=".45" strokeWidth="1.2" strokeLinecap="round" fill="none" />
    </svg>
  );
}
