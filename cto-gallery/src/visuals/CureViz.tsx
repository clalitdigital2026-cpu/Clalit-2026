import { GlowDefs, VizProps, useSvgId } from './common';

/** Colourful cartoon scene used as the "video" the child watches. */
export function CartoonScene({ id }: { id: string }) {
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#5ec8ff" />
          <stop offset="1" stopColor="#c9f1ff" />
        </linearGradient>
      </defs>
      <rect width={400} height={260} fill={`url(#${id}-sky)`} />
      <circle cx={320} cy={60} r={30} fill="#ffd84a" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => (
        <line key={k} x1={320} y1={60} x2={320 + Math.cos((k * Math.PI) / 4) * 46} y2={60 + Math.sin((k * Math.PI) / 4) * 46} stroke="#ffd84a" strokeWidth={4} strokeLinecap="round" />
      ))}
      <g fill="#ffffff" opacity={0.9}>
        <ellipse cx={90} cy={55} rx={38} ry={16} />
        <ellipse cx={115} cy={45} rx={26} ry={16} />
        <ellipse cx={210} cy={85} rx={30} ry={12} />
      </g>
      <path d="M0 190 Q80 130 170 180 T400 165 V260 H0 Z" fill="#4cd07a" />
      <path d="M0 220 Q120 180 230 215 T400 210 V260 H0 Z" fill="#2fae5e" />
      <g transform="translate(250 150)">
        <rect x={0} y={20} width={70} height={52} fill="#ff8a5c" />
        <path d="M-8 22 L35 -12 L78 22 Z" fill="#d6453d" />
        <rect x={26} y={44} width={18} height={28} fill="#7a3b2e" />
        <rect x={8} y={32} width={14} height={14} fill="#fff6c2" />
      </g>
      <g transform="translate(120 120)">
        <path d="M0 0 C-22 -2 -22 -38 0 -40 C22 -38 22 -2 0 0 Z" fill="#ff5a8a" />
        <path d="M0 0 L0 40" stroke="#ffffff" strokeWidth={1.5} />
        <animateTransform attributeName="transform" type="translate" values="120 120; 120 108; 120 120" dur="4s" repeatCount="indefinite" />
      </g>
      <g transform="translate(60 205)">
        <circle r={14} fill="#ffcf3a" />
        <circle cx={-4} cy={-3} r={2.4} fill="#222" />
        <circle cx={5} cy={-3} r={2.4} fill="#222" />
        <path d="M-5 4 Q0 9 5 4" stroke="#222" strokeWidth={2} fill="none" />
      </g>
    </g>
  );
}

/** Card / fallback illustration: a tablet playing video while both eyes are tracked. */
export function CureCardViz(_: VizProps) {
  const id = useSvgId();
  return (
    <svg viewBox="0 0 640 420" className="viz" preserveAspectRatio="xMidYMid meet">
      <defs>
        <GlowDefs id={id} std={5} />
        <clipPath id={`${id}-scr`}>
          <rect x={120} y={120} width={400} height={260} rx={10} />
        </clipPath>
      </defs>
      {/* eyes with tracking reticles */}
      {[230, 410].map((x, i) => (
        <g key={x} transform={`translate(${x} 58)`}>
          <path d="M-56 0 Q0 -40 56 0 Q0 40 -56 0 Z" fill="#eaf6ff" stroke="#4be3a0" strokeWidth={2.5} filter={`url(#${id}-glow)`} />
          <g>
            <animateTransform attributeName="transform" type="translate" values="-14 2; 12 -3; 4 6; -14 2" dur="6s" repeatCount="indefinite" />
            <circle r={17} fill={i ? '#2f7d5a' : '#2a6aa8'} />
            <circle r={8} fill="#0a1020" />
            <circle cx={-5} cy={-5} r={3} fill="#ffffff" />
          </g>
          <rect x={-68} y={-30} width={136} height={60} rx={8} fill="none" stroke="#4be3a0" strokeOpacity={0.7} strokeDasharray="10 6" />
        </g>
      ))}
      {/* tablet */}
      <rect x={104} y={104} width={432} height={292} rx={26} fill="#0c1730" stroke="#4be3a0" strokeOpacity={0.8} strokeWidth={2.5} filter={`url(#${id}-glow)`} />
      <g clipPath={`url(#${id}-scr)`}>
        <g transform="translate(120 120)">
          <CartoonScene id={id} />
        </g>
      </g>
      <rect x={300} y={108} width={40} height={6} rx={3} fill="#4be3a0" opacity={0.7} />
      <g transform="translate(320 250)" opacity={0.85}>
        <circle r={28} fill="#0a1020" opacity={0.45} />
        <path d="M-9 -13 L14 0 L-9 13 Z" fill="#ffffff" />
      </g>
    </svg>
  );
}
