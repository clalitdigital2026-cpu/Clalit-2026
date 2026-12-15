import { BotIcon, GlowDefs, LockIcon, Packet, PersonIcon, ServerIcon, ShieldIcon, SparkIcon, VizProps, useSvgId } from './common';

/**
 * One secured gate between consumers (people, apps, agents) and AI models.
 * Packets enter carrying an orange "personal data" ring and leave clean.
 */
export function GatewayViz({ mode, agents = false }: VizProps & { agents?: boolean }) {
  const id = useSvgId();
  const hero = mode === 'hero';
  const GX = 320;
  const sources = agents
    ? [
        { y: 90, Icon: BotIcon, label: 'סוכן AI', color: '#2de2c4' },
        { y: 210, Icon: BotIcon, label: 'סוכן AI', color: '#2de2c4' },
        { y: 330, Icon: BotIcon, label: 'סוכן AI', color: '#8b9bff' },
      ]
    : [
        { y: 90, Icon: PersonIcon, label: 'עובדים', color: '#6fe04c' },
        { y: 210, Icon: ServerIcon, label: 'מערכות', color: '#38d6ff' },
        { y: 330, Icon: BotIcon, label: 'סוכני AI', color: '#2de2c4' },
      ];
  const targets = agents
    ? [
        { y: 90, label: 'מערכות הארגון', Icon: ServerIcon },
        { y: 210, label: 'מודלים', Icon: SparkIcon },
        { y: 330, label: 'שירותים חיצוניים', Icon: ServerIcon },
      ]
    : [
        { y: 90, label: 'מודל', Icon: SparkIcon },
        { y: 210, label: 'מודל', Icon: SparkIcon },
        { y: 330, label: 'מודל', Icon: SparkIcon },
      ];

  return (
    <svg viewBox="0 0 640 420" className="viz" preserveAspectRatio="xMidYMid meet">
      <defs>
        <GlowDefs id={id} std={5} />
        <linearGradient id={`${id}-gate`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#8b9bff" />
          <stop offset="0.5" stopColor="#38d6ff" />
          <stop offset="1" stopColor="#6fe04c" />
        </linearGradient>
        <linearGradient id={`${id}-beam`} x1="0" x2="1">
          <stop offset="0" stopColor="#38d6ff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#38d6ff" stopOpacity="0.35" />
          <stop offset="1" stopColor="#38d6ff" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* inbound (right) and outbound (left) lanes */}
      {sources.map((s, i) => (
        <path key={`in${i}`} id={`${id}-in${i}`} d={`M560 ${s.y} C460 ${s.y} 420 210 ${GX + 30} 210`} fill="none" stroke={s.color} strokeOpacity={0.35} strokeWidth={2} />
      ))}
      {targets.map((t, i) => (
        <path key={`out${i}`} id={`${id}-out${i}`} d={`M${GX - 30} 210 C220 210 180 ${t.y} 80 ${t.y}`} fill="none" stroke="#38d6ff" strokeOpacity={0.35} strokeWidth={2} />
      ))}

      {sources.map((s, i) => (
        <g key={`pi${i}`}>
          <Packet path={`${id}-in${i}`} dur={2.2} begin={i * 0.7} color="#ffb547" r={6} />
          <Packet path={`${id}-in${i}`} dur={2.2} begin={i * 0.7} color="#ffffff" r={3} />
        </g>
      ))}
      {targets.map((_, i) => (
        <Packet key={`po${i}`} path={`${id}-out${i}`} dur={2.2} begin={i * 0.7 + 0.4} color="#7fe6ff" r={4} glow={`${id}-glow`} />
      ))}

      {/* the gate */}
      <rect x={GX - 90} y={150} width={180} height={120} fill={`url(#${id}-beam)`} />
      <rect x={GX - 34} y={40} width={68} height={340} rx={30} fill="#071d4c" stroke={`url(#${id}-gate)`} strokeWidth={3} filter={`url(#${id}-glow)`} />
      <rect x={GX - 22} y={60} width={44} height={300} rx={20} fill="none" stroke="#38d6ff" strokeOpacity={0.3} strokeDasharray="4 6">
        <animate attributeName="stroke-dashoffset" from="0" to="-40" dur="2s" repeatCount="indefinite" />
      </rect>
      <rect x={GX - 30} y={60} width={60} height={4} rx={2} fill="#7fe6ff" opacity={0.8}>
        <animate attributeName="y" values="60;350;60" dur="3.2s" repeatCount="indefinite" />
      </rect>
      <ShieldIcon x={GX} y={210} s={1.5} color="#ffffff" />

      {/* consumers */}
      {sources.map((s, i) => (
        <g key={`s${i}`}>
          <circle cx={575} cy={s.y} r={26} fill="#061a44" stroke={s.color} strokeWidth={2.2} />
          <s.Icon x={575} y={s.y} color={s.color} />
          {hero && (
            <text x={575} y={s.y + 46} textAnchor="middle" fontSize={15} fill="#dceeff">
              {s.label}
            </text>
          )}
        </g>
      ))}
      {/* models / destinations */}
      {targets.map((t, i) => (
        <g key={`t${i}`}>
          <rect x={40} y={t.y - 24} width={60} height={48} rx={14} fill="#061a44" stroke="#8b9bff" strokeWidth={2.2} />
          <t.Icon x={70} y={t.y} color="#c7d0ff" />
          {hero && (
            <text x={70} y={t.y + 44} textAnchor="middle" fontSize={15} fill="#dceeff">
              {t.label}
            </text>
          )}
        </g>
      ))}

      {hero && (
        <g fontSize={14} fontWeight={600}>
          <g transform={`translate(${GX} 22)`}>
            <rect x={-62} y={-14} width={124} height={28} rx={14} fill="#0b2a63" stroke="#38d6ff" strokeOpacity={0.6} />
            <text textAnchor="middle" y={5} fill="#bff3ff">
              AI GATEWAY
            </text>
          </g>
          <g transform={`translate(${GX} 402)`}>
            <rect x={-150} y={-14} width={300} height={28} rx={14} fill="#0b2a63" stroke="#6fe04c" strokeOpacity={0.6} />
            <LockIcon x={-128} y={-1} s={0.8} color="#6fe04c" />
            <text textAnchor="middle" y={5} fill="#d9ffd0">
              Zero-PII · עלויות · הרשאות
            </text>
          </g>
        </g>
      )}
    </svg>
  );
}
