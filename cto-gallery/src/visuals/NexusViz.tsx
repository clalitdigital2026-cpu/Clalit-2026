import { GlowDefs, HomeIcon, HospitalIcon, Packet, PhoneIcon, VizProps, useSvgId } from './common';

const HUB = { x: 320, y: 175 };
const NODES = [
  { key: 'community', label: 'קהילה', x: 115, y: 120, Icon: HomeIcon, color: '#6fe04c' },
  { key: 'hospitals', label: 'בתי חולים', x: 525, y: 120, Icon: HospitalIcon, color: '#38d6ff' },
  { key: 'digital', label: 'דיגיטל', x: 320, y: 350, Icon: PhoneIcon, color: '#8b9bff' },
];

export function NexusViz({ mode }: VizProps) {
  const id = useSvgId();
  const hero = mode === 'hero';
  return (
    <svg viewBox="0 0 640 420" className="viz" preserveAspectRatio="xMidYMid meet">
      <defs>
        <GlowDefs id={id} std={5} />
        <radialGradient id={`${id}-hub`}>
          <stop offset="0" stopColor="#38d6ff" stopOpacity=".55" />
          <stop offset="1" stopColor="#38d6ff" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* satellite systems around each domain */}
      {NODES.map((n, i) =>
        [0, 1, 2, 3, 4].map((k) => {
          const a = (k / 5) * Math.PI * 2 + i;
          const sx = n.x + Math.cos(a) * 62;
          const sy = n.y + Math.sin(a) * 46;
          return (
            <g key={`${n.key}-${k}`} opacity={0.55}>
              <line x1={n.x} y1={n.y} x2={sx} y2={sy} stroke={n.color} strokeOpacity={0.35} strokeWidth={1} />
              <circle cx={sx} cy={sy} r={4} fill="#0a2350" stroke={n.color} strokeWidth={1.4}>
                <animate attributeName="r" values="3.5;5;3.5" dur={`${2 + k * 0.4}s`} repeatCount="indefinite" />
              </circle>
            </g>
          );
        }),
      )}

      {/* event streams between every domain and the hub */}
      {NODES.map((n) => {
        const mx = (n.x + HUB.x) / 2 + (n.y - HUB.y) * 0.25;
        const my = (n.y + HUB.y) / 2 - (n.x - HUB.x) * 0.25;
        return (
          <g key={`p-${n.key}`}>
            <path id={`${id}-${n.key}`} d={`M${n.x} ${n.y} Q${mx} ${my} ${HUB.x} ${HUB.y}`} fill="none" stroke={n.color} strokeOpacity={0.35} strokeWidth={2} />
            <path d={`M${n.x} ${n.y} Q${mx} ${my} ${HUB.x} ${HUB.y}`} fill="none" stroke={n.color} strokeWidth={2} strokeDasharray="3 14" className="flow-dash" />
          </g>
        );
      })}
      {NODES.map((n, i) => (
        <g key={`pk-${n.key}`}>
          <Packet path={`${id}-${n.key}`} dur={2.4} begin={i * 0.5} color={n.color} glow={`${id}-glow`} />
          <Packet path={`${id}-${n.key}`} dur={2.4} begin={i * 0.5 + 1.2} color="#ffffff" r={3} reverse glow={`${id}-glow`} />
          <Packet path={`${id}-${n.key}`} dur={3.1} begin={i * 0.9 + 0.6} color={n.color} r={2.6} reverse />
        </g>
      ))}

      {/* hub */}
      <circle cx={HUB.x} cy={HUB.y} r={95} fill={`url(#${id}-hub)`} />
      <g transform={`translate(${HUB.x} ${HUB.y})`}>
        <circle r={62} fill="none" stroke="#38d6ff" strokeOpacity={0.5} strokeDasharray="2 8" strokeWidth={2}>
          <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="24s" repeatCount="indefinite" />
        </circle>
        <circle r={50} fill="none" stroke="#6fe04c" strokeOpacity={0.6} strokeDasharray="40 18" strokeWidth={2.5}>
          <animateTransform attributeName="transform" type="rotate" from="360" to="0" dur="14s" repeatCount="indefinite" />
        </circle>
        <polygon
          points={[0, 1, 2, 3, 4, 5].map((k) => `${Math.cos((k * Math.PI) / 3) * 38},${Math.sin((k * Math.PI) / 3) * 38}`).join(' ')}
          fill="#061a44"
          stroke="#7fe6ff"
          strokeWidth={2.5}
          filter={`url(#${id}-glow)`}
        />
        <text y={hero ? 7 : 5} textAnchor="middle" className="viz-title" fontSize={hero ? 20 : 15} fill="#ffffff">
          NEXUS
        </text>
              </g>

      {/* domains */}
      {NODES.map((n) => (
        <g key={n.key}>
          <circle cx={n.x} cy={n.y} r={30} fill="#061a44" stroke={n.color} strokeWidth={2.5} filter={`url(#${id}-glow)`} />
          <n.Icon x={n.x} y={n.y} color={n.color} s={1.1} />
          {hero && n.label && (
            <text x={n.x} y={n.y + 54} textAnchor="middle" fontSize={17} fontWeight={600} fill="#e8f4ff">
              {n.label}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}
