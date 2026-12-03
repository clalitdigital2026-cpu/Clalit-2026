import React from 'react';
import {interpolate} from 'remotion';
import {Flame, Spark, SvgOrb} from '../components/shapes';
import {backOut, clamp, rnd} from '../lib/anim';
import {C} from '../theme';
import {svgProps, timeline, VisualProps} from './types';

const WORDS = [
  {w: 'הקשבה', x: 1210, y: 300},
  {w: 'סבלנות', x: 900, y: 420},
  {w: 'מילה טובה', x: 600, y: 300},
  {w: 'לב פתוח', x: 290, y: 420},
];

/** "small things shine big": four words each light a digital candle until the whole space glows */
export const V02SmallLights: React.FC<VisualProps> = ({f, d}) => {
  const {P} = timeline(f, d);
  const spark = P(0, 0.1);
  const fill = P(0.72, 0.95);

  return (
    <svg {...svgProps(1500, 640)}>
      {/* darkness that lifts as lights are added */}
      <ellipse cx={750} cy={330} rx={760} ry={360} fill="url(#g-shadow)" opacity={0.9 * (1 - fill)} />
      {/* final glow filling the space */}
      <ellipse cx={750} cy={360} rx={300 + 700 * fill} ry={160 + 300 * fill} fill="url(#g-halo)" opacity={fill * 0.9} />
      {Array.from({length: 60}).map((_, i) => {
        const x = rnd(`v2x${i}`, 30, 1470);
        const y = rnd(`v2y${i}`, 20, 600);
        const t = interpolate(fill, [rnd(`v2t${i}`, 0, 0.7), 1], [0, 1], clamp);
        return <Spark key={i} x={x} y={y - t * 30} r={3 + rnd(`v2r${i}`, 0, 7)} o={t * (0.5 + 0.5 * Math.sin(f / 5 + i))} rot={f + i * 20} fill={i % 4 ? C.gold : C.white} />;
      })}

      {/* thread of light connecting the candles */}
      <path
        d={`M1360,200 ${WORDS.map((w) => `L${w.x},${w.y + 12}`).join(' ')}`}
        fill="none"
        stroke={C.gold}
        strokeWidth={2.5}
        strokeDasharray={`${P(0.12, 0.78, (t) => t) * 1500} 1500`}
        opacity={0.6}
      />

      {/* the initial small spark */}
      <SvgOrb x={1360} y={200} r={6 + 4 * spark + Math.sin(f / 4) * 1.5} o={spark} rot={f * 2} />

      {WORDS.map((w, i) => {
        const a = 0.12 + i * 0.15;
        const wordT = P(a, a + 0.08, backOut);
        const lit = P(a + 0.06, a + 0.14);
        return (
          <g key={i}>
            {/* digital candle: glass column with circuit lines */}
            <g transform={`translate(${w.x} ${w.y})`} opacity={Math.min(1, wordT * 1.4)}>
              <circle cy={-40} r={60 + 200 * lit} fill="url(#g-halo)" opacity={lit} />
              <ellipse cx={0} cy={150} rx={70} ry={16} fill="url(#g-shadow)" />
              <rect x={-26} y={10} width={52} height={140} rx={10} fill="rgba(10,50,90,0.65)" />
              <rect x={-26} y={10} width={52} height={140} rx={10} fill="url(#g-glass)" stroke="url(#g-glass-stroke)" strokeWidth={2} />
              <rect x={-26} y={10} width={52} height={140 * lit} rx={10} fill="url(#g-gold)" opacity={0.35} />
              <path d="M-10,140 V90 L0,80 V40 M10,140 V110 L0,100" stroke={C.turq} strokeWidth={2} fill="none" opacity={0.5 + 0.5 * lit} />
              <rect x={-2} y={-4} width={4} height={16} fill={C.white} opacity={0.7} />
              <Flame x={0} y={0} s={0.85 * lit} f={f} seed={i} o={lit} />
            </g>
            {/* the word */}
            <text
              x={w.x}
              y={w.y + 220}
              textAnchor="middle"
              direction="rtl"
              fontFamily="HeeboHe"
              fontWeight={800}
              fontSize={58}
              fill={lit > 0.5 ? C.gold : C.white}
              opacity={wordT}
              transform={`translate(${w.x} ${w.y + 200}) scale(${0.6 + 0.4 * wordT}) translate(${-w.x} ${-(w.y + 200)})`}
              style={{filter: lit > 0.2 ? 'drop-shadow(0 0 12px rgba(255,196,92,0.6))' : undefined}}
            >
              {w.w}
            </text>
          </g>
        );
      })}
    </svg>
  );
};
