import { GlowDefs, VizProps, useSvgId } from './common';

/** Sensor above a bed sending radar waves to a resting patient whose chest gently rises. */
export function RadarScene({ mode, showLabels = false }: VizProps & { showLabels?: boolean }) {
  const id = useSvgId();
  const hero = mode === 'hero';
  const S = { x: 150, y: 92 };
  return (
    <svg viewBox="0 0 640 420" className="viz" preserveAspectRatio="xMidYMid meet">
      <defs>
        <GlowDefs id={id} std={5} />
        <radialGradient id={`${id}-beam`} cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform={`translate(${S.x} ${S.y}) scale(330)`}>
          <stop offset="0" stopColor="#3cf0d8" stopOpacity=".35" />
          <stop offset="1" stopColor="#3cf0d8" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${id}-cone`}>
          <path d={`M${S.x} ${S.y} L640 140 L640 420 L330 420 Z`} />
        </clipPath>
      </defs>

      {/* room */}
      <line x1={0} y1={360} x2={640} y2={360} stroke="#5aa9ff" strokeOpacity={0.25} />
      <line x1={100} y1={20} x2={100} y2={360} stroke="#5aa9ff" strokeOpacity={0.15} />

      {/* radar cone + expanding wave fronts */}
      <path d={`M${S.x} ${S.y} L640 140 L640 420 L330 420 Z`} fill={`url(#${id}-beam)`} />
      <g clipPath={`url(#${id}-cone)`} fill="none" stroke="#3cf0d8" strokeWidth={2.5}>
        {[0, 1, 2, 3].map((k) => (
          <circle key={k} cx={S.x} cy={S.y} r={20}>
            <animate attributeName="r" values="20;360" dur="2.8s" begin={`${k * 0.7}s`} repeatCount="indefinite" />
            <animate attributeName="opacity" values=".9;0" dur="2.8s" begin={`${k * 0.7}s`} repeatCount="indefinite" />
          </circle>
        ))}
      </g>

      {/* bed and patient */}
      <g>
        <rect x={180} y={300} width={400} height={22} rx={8} fill="#123468" stroke="#5aa9ff" strokeOpacity={0.6} />
        <rect x={190} y={322} width={10} height={38} fill="#123468" />
        <rect x={560} y={322} width={10} height={38} fill="#123468" />
        <rect x={170} y={250} width={16} height={110} rx={6} fill="#123468" stroke="#5aa9ff" strokeOpacity={0.5} />
        <ellipse cx={230} cy={284} rx={38} ry={14} fill="#e8f4ff" opacity={0.85} />
        {/* body under blanket */}
        <g>
          <path d="M250 290 C300 250 360 252 420 268 C480 280 540 276 572 290 L572 302 L250 302 Z" fill="#2b5fb0" stroke="#9fd0ff" strokeOpacity={0.6}>
            <animate
              attributeName="d"
              dur="4s"
              repeatCount="indefinite"
              values="M250 290 C300 250 360 252 420 268 C480 280 540 276 572 290 L572 302 L250 302 Z;M250 290 C300 241 360 244 420 264 C480 280 540 276 572 290 L572 302 L250 302 Z;M250 290 C300 250 360 252 420 268 C480 280 540 276 572 290 L572 302 L250 302 Z"
            />
          </path>
          <circle cx={240} cy={262} r={22} fill="#f2c9a5" />
          <path d="M222 254 C226 236 256 236 260 254" fill="#5b3b2a" />
        </g>
        {/* chest focus ring */}
        <circle cx={322} cy={262} r={16} fill="none" stroke="#6fe04c" strokeWidth={2} filter={`url(#${id}-glow)`}>
          <animate attributeName="r" values="12;20;12" dur="4s" repeatCount="indefinite" />
        </circle>
      </g>

      {/* the sensor */}
      <g transform={`translate(${S.x} ${S.y})`} filter={`url(#${id}-glow)`}>
        <rect x={-34} y={-44} width={68} height={88} rx={14} fill="#0b1f45" stroke="#3cf0d8" strokeWidth={2.5} />
        <circle r={14} fill="none" stroke="#3cf0d8" strokeWidth={2} />
        <circle r={5} fill="#3cf0d8">
          <animate attributeName="opacity" values="1;.3;1" dur="1.2s" repeatCount="indefinite" />
        </circle>
      </g>

      {/* vital waveforms (illustrative, no numbers) */}
      <g transform="translate(360 40)">
        <rect x={0} y={0} width={250} height={110} rx={14} fill="#061a44" fillOpacity={0.85} stroke="#3cf0d8" strokeOpacity={0.5} />
        <g clipPath={`url(#${id}-wclip)`}>
          <clipPath id={`${id}-wclip`}>
            <rect x={14} y={8} width={222} height={96} />
          </clipPath>
          <g>
            <animateTransform attributeName="transform" type="translate" from="0 0" to="-110 0" dur="2.2s" repeatCount="indefinite" />
            <path
              d={Array.from({ length: 4 })
                .map((_, k) => {
                  const x = 14 + k * 110;
                  return `M${x} 40 H${x + 40} L${x + 48} 22 L${x + 56} 56 L${x + 62} 34 L${x + 68} 40 H${x + 110}`;
                })
                .join(' ')}
              fill="none"
              stroke="#ff7a8a"
              strokeWidth={2.4}
            />
          </g>
          <g>
            <animateTransform attributeName="transform" type="translate" from="0 0" to="-220 0" dur="8s" repeatCount="indefinite" />
            <path
              d={`M14 82 ${Array.from({ length: 8 })
                .map((_, k) => `Q${14 + k * 55 + 27} ${k % 2 ? 98 : 66} ${14 + (k + 1) * 55} 82`)
                .join(' ')}`}
              fill="none"
              stroke="#3cf0d8"
              strokeWidth={2.4}
            />
          </g>
        </g>
        {(hero || showLabels) && (
          <g fontSize={13} fill="#dffcff" fontWeight={600}>
            <text x={242} y={24} textAnchor="end">
              דופק
            </text>
            <text x={242} y={100} textAnchor="end">
              נשימה
            </text>
          </g>
        )}
      </g>
    </svg>
  );
}

export function NeteeraCardViz({ mode }: VizProps) {
  return <RadarScene mode={mode} />;
}
