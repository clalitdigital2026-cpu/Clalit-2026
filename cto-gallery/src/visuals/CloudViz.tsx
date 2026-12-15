import { GlowDefs, Packet, VizProps, useSvgId } from './common';

const cloudPath = (x: number, y: number, s: number) =>
  `M${x - 60 * s} ${y + 22 * s} a${24 * s} ${24 * s} 0 0 1 ${4 * s} ${-46 * s} a${36 * s} ${36 * s} 0 0 1 ${66 * s} ${-14 * s} a${28 * s} ${28 * s} 0 0 1 ${46 * s} ${22 * s} a${20 * s} ${20 * s} 0 0 1 ${4 * s} ${38 * s} z`;

/** Two public clouds and an on-prem site meshed together, with ready Landing Zones. */
export function CloudViz({ mode }: VizProps) {
  const id = useSvgId();
  const hero = mode === 'hero';
  const A = { x: 150, y: 110 };
  const B = { x: 490, y: 110 };
  const O = { x: 320, y: 225 };
  return (
    <svg viewBox="0 0 640 420" className="viz" preserveAspectRatio="xMidYMid meet">
      <defs>
        <GlowDefs id={id} std={4} />
        <linearGradient id={`${id}-cl`} x1="0" x2="1">
          <stop offset="0" stopColor="#5aa9ff" />
          <stop offset="1" stopColor="#2de2c4" />
        </linearGradient>
      </defs>
      <path id={`${id}-ab`} d={`M${A.x + 50} ${A.y} Q320 40 ${B.x - 50} ${B.y}`} fill="none" stroke="#5aa9ff" strokeOpacity={0.4} strokeWidth={2} />
      <path id={`${id}-ao`} d={`M${A.x} ${A.y + 40} Q${A.x + 20} ${O.y} ${O.x - 70} ${O.y}`} fill="none" stroke="#2de2c4" strokeOpacity={0.4} strokeWidth={2} />
      <path id={`${id}-bo`} d={`M${B.x} ${B.y + 40} Q${B.x - 20} ${O.y} ${O.x + 70} ${O.y}`} fill="none" stroke="#2de2c4" strokeOpacity={0.4} strokeWidth={2} />
      <Packet path={`${id}-ab`} dur={2.6} color="#9fd0ff" glow={`${id}-glow`} />
      <Packet path={`${id}-ab`} dur={2.6} begin={1.3} color="#9fd0ff" reverse />
      <Packet path={`${id}-ao`} dur={2} color="#6fffe0" glow={`${id}-glow`} />
      <Packet path={`${id}-ao`} dur={2} begin={1} color="#6fffe0" reverse />
      <Packet path={`${id}-bo`} dur={2.2} begin={0.4} color="#6fffe0" glow={`${id}-glow`} />
      <Packet path={`${id}-bo`} dur={2.2} begin={1.5} color="#6fffe0" reverse />

      {[A, B].map((c, i) => (
        <g key={i} filter={`url(#${id}-glow)`}>
          <path d={cloudPath(c.x, c.y, 1.15)} fill="#08245a" stroke={`url(#${id}-cl)`} strokeWidth={2.8} />
          <text x={c.x + 4} y={c.y + 12} textAnchor="middle" fontSize={hero ? 18 : 16} fontWeight={700} fill="#d8ecff" className="viz-title">
            {i === 0 ? 'CLOUD A' : 'CLOUD B'}
          </text>
        </g>
      ))}

      {/* on-prem data center */}
      <g transform={`translate(${O.x} ${O.y})`}>
        <rect x={-70} y={-50} width={140} height={100} rx={12} fill="#061a44" stroke="#2de2c4" strokeWidth={2.4} filter={`url(#${id}-glow)`} />
        {[-46, -15, 16].map((x, i) => (
          <g key={i}>
            <rect x={x} y={-36} width={26} height={72} rx={3} fill="#0a2c66" stroke="#2de2c477" />
            {[0, 1, 2, 3, 4].map((k) => (
              <circle key={k} cx={x + 7} cy={-26 + k * 13} r={2.2} fill={k % 2 ? '#6fe04c' : '#38d6ff'}>
                <animate attributeName="opacity" values="1;.2;1" dur={`${0.8 + ((k + i) % 3) * 0.5}s`} repeatCount="indefinite" />
              </circle>
            ))}
          </g>
        ))}
        {hero && (
          <text y={72} textAnchor="middle" fontSize={16} fill="#c8fff4" fontWeight={600}>
            אתרים מקומיים
          </text>
        )}
      </g>

      {/* landing zones */}
      <g transform="translate(0 365)">
        {[170, 320, 470].map((x, i) => (
          <g key={x} transform={`translate(${x} 0)`}>
            <ellipse rx={58} ry={14} fill="#0a2c66" stroke="#6fe04c" strokeOpacity={0.7} strokeWidth={1.8} />
            <ellipse rx={58} ry={14} fill="none" stroke="#6fe04c" strokeWidth={1.2} opacity={0.6}>
              <animate attributeName="rx" values="40;70;40" dur="3s" begin={`${i * 0.6}s`} repeatCount="indefinite" />
              <animate attributeName="opacity" values=".7;0;.7" dur="3s" begin={`${i * 0.6}s`} repeatCount="indefinite" />
            </ellipse>
            <g className="lz-block" style={{ animationDelay: `${i * 0.8}s` }}>
              <rect x={-14} y={-30} width={28} height={22} rx={4} fill="#1d6bff" stroke="#9fd0ff" />
            </g>
          </g>
        ))}
        {hero && (
          <text x={320} y={42} textAnchor="middle" fontSize={15} fill="#d9ffd0" fontWeight={600} letterSpacing={1}>
            LANDING ZONES
          </text>
        )}
      </g>
    </svg>
  );
}
