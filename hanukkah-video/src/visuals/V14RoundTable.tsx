import React from 'react';
import {interpolate} from 'remotion';
import {Bubble, Person, Spark} from '../components/shapes';
import {backOut, clamp, easeInOut, qbez} from '../lib/anim';
import {C} from '../theme';
import {svgProps, timeline, VisualProps} from './types';

const TX = 750;
const TY = 470;

const PHI = (1 + Math.sqrt(5)) / 2;
const ICO_V: [number, number, number][] = [
  [-1, PHI, 0], [1, PHI, 0], [-1, -PHI, 0], [1, -PHI, 0],
  [0, -1, PHI], [0, 1, PHI], [0, -1, -PHI], [0, 1, -PHI],
  [PHI, 0, -1], [PHI, 0, 1], [-PHI, 0, -1], [-PHI, 0, 1],
];
const ICO_E: [number, number][] = [];
ICO_V.forEach((a, i) =>
  ICO_V.forEach((b, j) => {
    if (j > i && Math.abs(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) - 2) < 0.01) ICO_E.push([i, j]);
  }),
);

const SEATS = [
  {x: 470, y: 420, tone: 'turq' as const, back: true},
  {x: 640, y: 390, tone: 'blue' as const, back: true},
  {x: 860, y: 390, tone: 'gold' as const, back: true},
  {x: 1030, y: 420, tone: 'turq' as const, back: true},
  {x: 330, y: 560, tone: 'blue' as const, back: false},
  {x: 1170, y: 560, tone: 'gold' as const, back: false},
];

/** meeting around a round table; ideas rise and lock into a glowing geometric form */
export const V14RoundTable: React.FC<VisualProps> = ({f, d}) => {
  const {P} = timeline(f, d);
  const table = P(0, 0.14);
  const rise = P(0.3, 0.6, easeInOut);
  const form = P(0.5, 0.72, backOut);
  const R = 120 * form;
  const ay = f / 40;
  const ax = 0.4 + f / 90;
  const proj = (v: [number, number, number]) => {
    let [x, y, z] = v;
    [x, z] = [x * Math.cos(ay) - z * Math.sin(ay), x * Math.sin(ay) + z * Math.cos(ay)];
    [y, z] = [y * Math.cos(ax) - z * Math.sin(ax), y * Math.sin(ax) + z * Math.cos(ax)];
    const k = 4 / (4 + z);
    return [TX + (x * R * k) / 1.9, 150 + (y * R * k) / 1.9, z] as const;
  };
  const PV = ICO_V.map(proj);

  const seat = (s: (typeof SEATS)[number], i: number) => {
    const t = P(0.06 + i * 0.04, 0.16 + i * 0.04, backOut);
    return <Person key={i} x={s.x} y={s.y + 70 - (1 - t) * 60} s={1.0} tone={s.tone} pose="bust" o={Math.min(1, t * 1.6)} />;
  };

  return (
    <svg {...svgProps(1500, 660)}>
      <ellipse cx={TX} cy={TY + 40} rx={620} ry={170} fill="url(#g-floor)" />
      {SEATS.filter((s) => s.back).map((s, i) => seat(s, i))}
      <g opacity={table} transform={`translate(0 ${(1 - table) * 40})`}>
        <path d={`M${TX - 380},${TY} L${TX - 380},${TY + 40} A380,110 0 0 0 ${TX + 380},${TY + 40} L${TX + 380},${TY} Z`} fill="#06304F" />
        <ellipse cx={TX} cy={TY} rx={380} ry={110} fill="url(#g-blue)" />
        <ellipse cx={TX} cy={TY} rx={380} ry={110} fill="url(#g-glass)" stroke="url(#g-glass-stroke)" strokeWidth={2} />
        <ellipse cx={TX} cy={TY} rx={150} ry={42} fill="url(#g-halo)" opacity={0.4 + 0.6 * form} />
        {/* laptops & notes */}
        {[-220, -80, 80, 220].map((dx, i) => (
          <g key={i} transform={`translate(${TX + dx} ${TY - 20 + Math.abs(dx) * 0.08})`}>
            <rect x={-30} y={-6} width={60} height={30} rx={4} fill="#0B2036" stroke="rgba(255,255,255,0.4)" />
            <rect x={-24} y={-2} width={48} height={20} rx={2} fill={i % 2 ? C.turq : C.gold} opacity={0.35} />
          </g>
        ))}
      </g>
      {SEATS.filter((s) => !s.back).map((s, i) => seat(s, i + 4))}
      {/* speech bubbles */}
      {SEATS.map((s, i) => {
        const t = P(0.18 + i * 0.03, 0.28 + i * 0.03, backOut);
        return <Bubble key={i} x={s.x - 60} y={s.y - 190} w={120} h={56} s={t} o={t * (1 - rise)} tone={i % 2 ? 'glass' : 'turq'} tail={s.x > TX ? 'l' : 'r'} />;
      })}
      {/* ideas rising into the form */}
      {SEATS.map((s, i) =>
        [0, 1, 2].map((k) => {
          const t = interpolate(rise, [k * 0.15, 0.7 + k * 0.15], [0, 1], {...clamp, easing: easeInOut});
          if (t <= 0 || t >= 1) return null;
          const [x, y] = qbez([s.x, s.y - 150], [(s.x + TX) / 2, s.y - 360], [TX, 150], t);
          return <Spark key={`${i}${k}`} x={x} y={y} r={10} rot={f * 4} fill={k === 1 ? C.turq : C.gold} />;
        }),
      )}
      {/* glowing icosahedron */}
      {form > 0 ? (
        <g>
          <circle cx={TX} cy={150} r={R * 2.2} fill="url(#g-halo)" />
          {ICO_E.map(([i, j], k) => {
            const z = (PV[i][2] + PV[j][2]) / 2;
            return (
              <line key={k} x1={PV[i][0]} y1={PV[i][1]} x2={PV[j][0]} y2={PV[j][1]} stroke={k % 4 ? C.gold : C.turq} strokeWidth={3 + (1 - z) * 1.5} strokeOpacity={0.5 + 0.4 * (1 - z / 2)} strokeLinecap="round" />
            );
          })}
          {PV.map((p, i) => (
            <circle key={i} cx={p[0]} cy={p[1]} r={7 - p[2] * 1.5} fill={C.white} />
          ))}
        </g>
      ) : null}
    </svg>
  );
};
