import { BotIcon, GlowDefs, Packet, PersonIcon, ServerIcon, VizProps, useSvgId } from './common';

/** One identity core serving people, systems and AI agents; an intrusion is deflected. */
export function IdentityViz({ mode }: VizProps) {
  const id = useSvgId();
  const hero = mode === 'hero';
  const C = { x: 320, y: 200 };
  const sats = [
    { x: 110, y: 110, Icon: PersonIcon, label: 'עובד', color: '#6fe04c' },
    { x: 530, y: 110, Icon: ServerIcon, label: 'מערכת', color: '#38d6ff' },
    { x: 530, y: 320, Icon: BotIcon, label: 'סוכן AI', color: '#2de2c4' },
  ];
  return (
    <svg viewBox="0 0 640 420" className="viz" preserveAspectRatio="xMidYMid meet">
      <defs>
        <GlowDefs id={id} std={4} />
        <radialGradient id={`${id}-c`}>
          <stop offset="0" stopColor="#6fe04c" stopOpacity=".4" />
          <stop offset="1" stopColor="#6fe04c" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx={C.x} cy={C.y} r={130} fill={`url(#${id}-c)`} />

      {sats.map((s, i) => (
        <g key={i}>
          <path id={`${id}-l${i}`} d={`M${s.x} ${s.y} L${C.x} ${C.y}`} stroke={s.color} strokeOpacity={0.35} strokeWidth={2} />
          <Packet path={`${id}-l${i}`} dur={2.4} begin={i * 0.8} color={s.color} glow={`${id}-glow`} />
          <Packet path={`${id}-l${i}`} dur={2.4} begin={i * 0.8 + 1.2} color="#ffffff" r={3} reverse />
        </g>
      ))}

      {/* intrusion attempt, deflected by the shield ring */}
      <path id={`${id}-atk`} d={`M90 340 L${C.x - 82} ${C.y + 58}`} stroke="#ff5a6a" strokeOpacity={0.3} strokeWidth={2} strokeDasharray="5 6" />
      <circle r={5} fill="#ff5a6a">
        <animateMotion dur="2.6s" repeatCount="indefinite" keyPoints="0;1;1" keyTimes="0;0.7;1">
          <mpath href={`#${id}-atk`} />
        </animateMotion>
        <animate attributeName="opacity" values="1;1;0;0" keyTimes="0;0.68;0.72;1" dur="2.6s" repeatCount="indefinite" />
      </circle>
      <circle cx={C.x - 82} cy={C.y + 58} r={6} fill="none" stroke="#ff5a6a" strokeWidth={2}>
        <animate attributeName="r" values="4;4;24" keyTimes="0;0.7;1" dur="2.6s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="0;0;1;0" keyTimes="0;0.69;0.72;1" dur="2.6s" repeatCount="indefinite" />
      </circle>
      <g transform="translate(90 340)">
        <circle r={20} fill="#2a0b1f" stroke="#ff5a6a" strokeWidth={2} />
        <path d="M-7 -7 L7 7 M7 -7 L-7 7" stroke="#ff5a6a" strokeWidth={2.5} strokeLinecap="round" />
      </g>

      {/* identity core: fingerprint arcs inside a rotating shield ring */}
      <g transform={`translate(${C.x} ${C.y})`}>
        <circle r={100} fill="none" stroke="#6fe04c" strokeOpacity={0.6} strokeWidth={3} strokeDasharray="60 16" filter={`url(#${id}-glow)`}>
          <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="18s" repeatCount="indefinite" />
        </circle>
        <circle r={84} fill="#061a44" stroke="#38d6ff" strokeOpacity={0.5} strokeWidth={1.5} />
        {[14, 24, 34, 44, 54].map((r, i) => (
          <path
            key={r}
            d={`M${-r} 6 A${r} ${r} 0 0 1 ${r} 6`}
            fill="none"
            stroke={i % 2 ? '#38d6ff' : '#6fe04c'}
            strokeWidth={3}
            strokeLinecap="round"
            strokeDasharray={`${r * 1.2} ${r * 0.5}`}
          >
            <animate attributeName="stroke-dashoffset" values={`0;${-r * 1.7}`} dur={`${3 + i}s`} repeatCount="indefinite" />
          </path>
        ))}
        <rect x={-58} y={-3} width={116} height={3} rx={1.5} fill="#bfffb0" opacity={0.85}>
          <animate attributeName="y" values="-60;50;-60" dur="2.8s" repeatCount="indefinite" />
        </rect>
        {hero && (
          <text y={42} textAnchor="middle" fontSize={16} fill="#e6ffe0" fontWeight={700}>
            זהות אחת
          </text>
        )}
      </g>

      {sats.map((s, i) => (
        <g key={`s${i}`}>
          <circle cx={s.x} cy={s.y} r={30} fill="#061a44" stroke={s.color} strokeWidth={2.4} filter={`url(#${id}-glow)`} />
          <s.Icon x={s.x} y={s.y} s={1.15} color={s.color} />
          {hero && (
            <text x={s.x} y={s.y + 52} textAnchor="middle" fontSize={16} fill="#e8f4ff" fontWeight={600}>
              {s.label}
            </text>
          )}
        </g>
      ))}
      {hero && (
        <text x={90} y={390} textAnchor="middle" fontSize={14} fill="#ffb3bb">
          ניסיון פריצה נחסם
        </text>
      )}
    </svg>
  );
}
