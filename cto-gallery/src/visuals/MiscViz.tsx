import { GlowDefs, VizProps, useSvgId } from './common';

/** Elegant "coming soon" frame for projects without materials yet. */
export function PendingViz({ mode }: VizProps) {
  const id = useSvgId();
  const hero = mode === 'hero';
  return (
    <svg viewBox="0 0 640 420" className="viz" preserveAspectRatio="xMidYMid meet">
      <defs>
        <linearGradient id={`${id}-sh`} x1="0" x2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#9fd8ff" stopOpacity="0.35" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <clipPath id={`${id}-clip`}>
          <rect x={170} y={90} width={300} height={240} rx={26} />
        </clipPath>
      </defs>
      <rect x={170} y={90} width={300} height={240} rx={26} fill="#0a2552" fillOpacity={0.5} stroke="#5aa9ff" strokeOpacity={0.6} strokeWidth={2} strokeDasharray="8 10">
        <animate attributeName="stroke-dashoffset" from="0" to="-36" dur="2s" repeatCount="indefinite" />
      </rect>
      <g clipPath={`url(#${id}-clip)`}>
        <rect y={90} width={160} height={240} fill={`url(#${id}-sh)`}>
          <animate attributeName="x" values="10;520" dur="3.5s" repeatCount="indefinite" />
        </rect>
      </g>
      <g transform="translate(320 210)" stroke="#9fd8ff" strokeWidth={4} strokeLinecap="round">
        <circle r={36} fill="none" strokeOpacity={0.4} strokeWidth={2} />
        <path d="M0 -16 V16 M-16 0 H16" />
      </g>
      {hero && (
        <text x={320} y={380} textAnchor="middle" fontSize={20} fill="#cfe7ff" fontWeight={600}>
          בקרוב
        </text>
      )}
    </svg>
  );
}

/** Decorative globe with orbiting satellites (placeholder for Starlink). */
export function OrbitViz({ mode }: VizProps) {
  const id = useSvgId();
  const hero = mode === 'hero';
  return (
    <svg viewBox="0 0 640 420" className="viz" preserveAspectRatio="xMidYMid meet">
      <defs>
        <GlowDefs id={id} std={4} />
        <radialGradient id={`${id}-g`} cx="0.4" cy="0.35">
          <stop offset="0" stopColor="#1e6bff" />
          <stop offset="1" stopColor="#061a44" />
        </radialGradient>
      </defs>
      <circle cx={320} cy={230} r={110} fill={`url(#${id}-g)`} stroke="#5aa9ff" strokeOpacity={0.6} />
      {[-60, -20, 20, 60].map((y) => (
        <ellipse key={y} cx={320} cy={230 + y} rx={Math.sqrt(110 * 110 - y * y)} ry={10} fill="none" stroke="#9be7ff" strokeOpacity={0.2} />
      ))}
      {[30, 70].map((rx) => (
        <ellipse key={rx} cx={320} cy={230} rx={rx} ry={110} fill="none" stroke="#9be7ff" strokeOpacity={0.2} />
      ))}
      {[0, 1].map((k) => (
        <g key={k} transform={`rotate(${k ? -18 : 14} 320 230)`}>
          <ellipse id={`${id}-o${k}`} cx={320} cy={230} rx={210 - k * 25} ry={60 + k * 20} fill="none" stroke="#9be7ff" strokeOpacity={0.35} strokeDasharray="3 6" />
          {[0, 1, 2].map((s) => (
            <g key={s}>
              <animateMotion dur={`${9 + k * 3}s`} begin={`${-s * 3 - k}s`} repeatCount="indefinite">
                <mpath href={`#${id}-o${k}`} />
              </animateMotion>
              <rect x={-7} y={-3} width={14} height={6} fill="#cfe7ff" filter={`url(#${id}-glow)`} />
              <rect x={-16} y={-2} width={7} height={4} fill="#5aa9ff" />
              <rect x={9} y={-2} width={7} height={4} fill="#5aa9ff" />
            </g>
          ))}
        </g>
      ))}
      {hero && (
        <text x={320} y={395} textAnchor="middle" fontSize={20} fill="#cfe7ff" fontWeight={600}>
          בקרוב
        </text>
      )}
    </svg>
  );
}
