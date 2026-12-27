import { BotIcon, GlowDefs, VizProps, useSvgId } from './common';

const TASKS = ['סקירת פערים', 'שרטוט ארכיטקטורה', 'ניתוב למסלול ירוק'];

/** AI agents orbit the CTO knowledge core and complete tasks one after another. */
export function AgentsViz({ mode }: VizProps) {
  const id = useSvgId();
  const hero = mode === 'hero';
  const C = { x: hero ? 230 : 320, y: 210 };
  return (
    <svg viewBox="0 0 640 420" className="viz rtl-text" preserveAspectRatio="xMidYMid meet">
      <defs>
        <GlowDefs id={id} std={4} />
        <radialGradient id={`${id}-core`}>
          <stop offset="0" stopColor="#2de2c4" stopOpacity=".5" />
          <stop offset="1" stopColor="#2de2c4" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* a path, not an ellipse: Chrome's mpath only follows <path> elements */}
      <path id={`${id}-orbit`} d={`M${C.x + 170} ${C.y} a170 120 0 1 1 -340 0 a170 120 0 1 1 340 0`} fill="none" stroke="#2de2c4" strokeOpacity={0.25} strokeWidth={1.5} strokeDasharray="3 7" />
      <ellipse cx={C.x} cy={C.y} rx={110} ry={76} fill="none" stroke="#8b9bff" strokeOpacity={0.25} strokeWidth={1.5} />
      <circle cx={C.x} cy={C.y} r={110} fill={`url(#${id}-core)`} />

      {/* knowledge core: stacked standards documents */}
      <g transform={`translate(${C.x} ${C.y})`} filter={`url(#${id}-glow)`}>
        {[2, 1, 0].map((k) => (
          <rect key={k} x={-30 + k * 7} y={-38 - k * 7} width={58} height={74} rx={7} fill="#06204f" stroke={k === 0 ? '#2de2c4' : '#2de2c477'} strokeWidth={2} />
        ))}
        {[0, 1, 2, 3].map((k) => (
          <rect key={k} x={-20} y={-24 + k * 13} width={k === 3 ? 24 : 38} height={4} rx={2} fill="#2de2c4" opacity={0.75} />
        ))}
        <text y={58} textAnchor="middle" fontSize={hero ? 15 : 0} fill="#c8fff4" fontWeight={600}>
          הידע והסטנדרטים של ה-CTO
        </text>
      </g>

      {/* agents travelling on the orbit */}
      {[0, 1, 2].map((k) => (
        <g key={k}>
          <animateMotion dur="12s" begin={`${-k * 4}s`} repeatCount="indefinite">
            <mpath href={`#${id}-orbit`} />
          </animateMotion>
          <circle r={22} fill="#061a44" stroke={k === 1 ? '#8b9bff' : '#2de2c4'} strokeWidth={2.2} filter={`url(#${id}-glow)`} />
          <BotIcon x={0} y={1} color={k === 1 ? '#c7d0ff' : '#b5fff0'} />
        </g>
      ))}

      {/* tasks completing in sequence */}
      {hero ? (
        <g>
          {TASKS.map((t, i) => (
            <g key={t} transform={`translate(${430} ${110 + i * 95})`}>
              <g className={`task task-${i}`}>
                <rect x={-14} y={-30} width={210} height={60} rx={16} fill="#071f50" stroke="#2de2c4" strokeOpacity={0.6} strokeWidth={1.8} />
                <circle cx={170} cy={0} r={14} fill="#2de2c4" opacity={0.18} />
                <path d="M163 0 L168 6 L178 -6" fill="none" stroke="#6fe04c" strokeWidth={3} strokeLinecap="round" className="task-check" />
                <text x={76} y={6} textAnchor="middle" fontSize={17} fill="#e9fbff" fontWeight={600}>
                  {t}
                </text>
              </g>
            </g>
          ))}
        </g>
      ) : (
        <g>
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(${520} ${120 + i * 70})`} className={`task task-${i}`}>
              <rect x={-36} y={-20} width={90} height={40} rx={10} fill="#071f50" stroke="#2de2c4" strokeOpacity={0.6} />
              <rect x={-24} y={-4} width={40} height={6} rx={3} fill="#2de2c4" opacity={0.5} />
              <path d="M26 0 L31 6 L41 -6" fill="none" stroke="#6fe04c" strokeWidth={3} strokeLinecap="round" className="task-check" />
            </g>
          ))}
        </g>
      )}
    </svg>
  );
}
