import React from 'react';
import {interpolate} from 'remotion';
import {Person, Spark, SvgOrb} from '../components/shapes';
import {clamp, easeInOut, rnd} from '../lib/anim';
import {C} from '../theme';
import {svgProps, timeline, VisualProps} from './types';

const PATH: [number, number][] = [
  [900, 880],
  [600, 800],
  [820, 690],
  [470, 590],
  [700, 480],
  [450, 380],
  [560, 250],
];

const lens = PATH.slice(1).map((p, i) => Math.hypot(p[0] - PATH[i][0], p[1] - PATH[i][1]));
const total = lens.reduce((a, b) => a + b, 0);
const pointAt = (t: number): [number, number] => {
  let dist = Math.max(0, Math.min(1, t)) * total;
  for (let i = 0; i < lens.length; i++) {
    if (dist <= lens[i]) {
      const k = dist / lens[i];
      return [PATH[i][0] + (PATH[i + 1][0] - PATH[i][0]) * k, PATH[i][1] + (PATH[i + 1][1] - PATH[i][1]) * k];
    }
    dist -= lens[i];
  }
  return PATH[PATH.length - 1];
};

const OBST = [0.24, 0.5, 0.74];
const FACETS: {pts: string; fill: string}[] = [
  {pts: '100,900 560,200 380,900', fill: '#0A5E8A'},
  {pts: '380,900 560,200 700,900', fill: '#0E7AB0'},
  {pts: '700,900 560,200 1000,900', fill: '#064A6E'},
  {pts: '560,200 760,520 1000,900', fill: '#053A57'},
  {pts: '100,900 300,560 560,200', fill: '#0B6896'},
];

/** team climbing together; obstacles turn into golden milestones on the way to a summit of light */
export const V12Summit: React.FC<VisualProps> = ({f, d}) => {
  const {P} = timeline(f, d);
  const mount = P(0, 0.14);
  const route = P(0.08, 0.24);
  const walk = interpolate(f, [timeline(f, d).at(0.2), timeline(f, d).at(0.88)], [0, 1], {...clamp, easing: easeInOut});
  const summit = P(0.84, 0.98);

  return (
    <svg {...svgProps(1060, 940)}>
      <circle cx={560} cy={200} r={160 + 260 * summit} fill="url(#g-halo)" opacity={0.4 + 0.6 * summit} />
      <g opacity={mount} transform={`translate(0 ${(1 - mount) * 80})`}>
        {FACETS.map((fc, i) => (
          <polygon key={i} points={fc.pts} fill={fc.fill} stroke="rgba(255,244,218,0.12)" strokeWidth={2} />
        ))}
        <polygon points="560,200 610,280 520,290" fill="#FFF4DA" opacity={0.85} />
        <polygon points="560,200 610,280 640,300 700,260" fill="#CDE6F2" opacity={0.6} />
      </g>
      {/* route */}
      <polyline points={PATH.map((p) => p.join(',')).join(' ')} fill="none" stroke="rgba(255,244,218,0.35)" strokeWidth={14} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={`${route * total} ${total}`} />
      <polyline points={PATH.map((p) => p.join(',')).join(' ')} fill="none" stroke={C.gold} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={`${walk * total} ${total}`} style={{filter: 'drop-shadow(0 0 8px rgba(255,196,92,0.8))'}} />
      {/* obstacles -> milestones */}
      {OBST.map((o, i) => {
        const [x, y] = pointAt(o);
        const passed = interpolate(walk, [o - 0.03, o + 0.04], [0, 1], clamp);
        return (
          <g key={i} transform={`translate(${x} ${y})`} opacity={route}>
            {passed < 1 ? (
              <g opacity={1 - passed} transform={`scale(${1 - passed * 0.5})`}>
                <polygon points="-40,0 -26,-58 10,-70 40,-20 30,6" fill="#2B3F55" stroke="#FF8A7A" strokeOpacity={0.6} strokeWidth={3} />
                <polygon points="-26,-58 10,-70 0,-30" fill="#3E5670" />
              </g>
            ) : null}
            <g opacity={passed} transform={`scale(${passed})`}>
              <circle cy={-40} r={60} fill="url(#g-halo)" />
              <rect x={-10} y={-70} width={20} height={70} rx={4} fill="url(#g-gold)" />
              <path d="M10,-70 L54,-56 L10,-42 Z" fill={C.gold} />
              <ellipse cx={0} cy={0} rx={28} ry={9} fill={C.gold} opacity={0.6} />
            </g>
          </g>
        );
      })}
      {/* team */}
      {[0, 1, 2, 3].map((i) => {
        const t = Math.max(0, walk - i * 0.035);
        const [x, y] = pointAt(t);
        const tones = ['gold', 'turq', 'blue', 'turq'] as const;
        const done = summit > 0.2;
        return <Person key={i} x={x + (done ? (i - 1.5) * 46 : 0)} y={y + 4} s={0.6} tone={tones[i]} pose={done ? 'up' : 'walk'} step={f / 3 + i} o={route} />;
      })}
      <SvgOrb x={560} y={150} r={14 + 10 * summit} o={0.6 + 0.4 * summit} rot={f} />
      {summit > 0
        ? Array.from({length: 16}).map((_, i) => {
            const a = (i / 16) * Math.PI * 2;
            const r = 80 + summit * rnd(`sm${i}`, 120, 260);
            return <Spark key={i} x={560 + Math.cos(a) * r} y={170 + Math.sin(a) * r * 0.7} r={6} o={summit * (1 - summit * 0.4)} rot={f * 3} />;
          })
        : null}
    </svg>
  );
};
