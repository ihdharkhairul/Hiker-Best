/** Filter SVG untuk distorsi "cairan" pada liquid glass (dipakai .hb-liquid di layar besar). */
export default function LiquidFilter() {
  return (
    <svg aria-hidden className="pointer-events-none absolute size-0">
      <defs>
        <filter id="hb-liquid-warp" x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.006 0.012" numOctaves="2" seed="7" result="noise">
            <animate attributeName="baseFrequency" dur="22s" values="0.006 0.012;0.011 0.006;0.006 0.012" repeatCount="indefinite" />
          </feTurbulence>
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="38" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
    </svg>
  );
}