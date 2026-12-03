import React from 'react';
import {interpolate} from 'remotion';
import {Spark} from '../components/shapes';
import {backOut, clamp, easeOut, rnd} from '../lib/anim';
import {C} from '../theme';
import {svgProps, timeline, VisualProps} from './types';

type Seg = {x1: number; y1: number; x2: number; y2: number; depth: number; w: number; tip: boolean};

const buildTree = () => {
  const segs: Seg[] = [];
  const rec = (x: number, y: number, ang: number, len: number, depth: number, id: string) => {
    const x2 = x + Math.cos(ang) * len;
    const y2 = y + Math.sin(ang) * len;
    const tip = depth === 4;
    segs.push({x1: x, y1: y, x2, y2, depth, w: Math.max(3, 26 - depth * 6), tip});
    if (tip) return;
    const spread = 0.42 + rnd(`t${id}`, 0, 0.18);
    rec(x2, y2, ang - spread, len * 0.74, depth + 1, id + 'a');
    rec(x2, y2, ang + spread, len * 0.74, depth + 1, id + 'b');
  };
  rec(530, 820, -Math.PI / 2, 200, 0, 'r');
  return segs;
};
const TREE = buildTree();
const TIPS = TREE.filter((s) => s.tip);

const BADGES = [
  {label: 'people', tip: 1},
  {label: 'book', tip: 4},
  {label: 'tool', tip: 7},
  {label: 'cap', tip: 10},
  {label: 'growth', tip: 13},
];

const BadgeIcon: React.FC<{k: string}> = ({k}) => {
  const st = {stroke: C.white, strokeWidth: 4, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  switch (k) {
    case 'people':
      return (
        <g>
          <circle cx={-9} cy={-10} r={7} fill={C.white} />
          <circle cx={11} cy={-8} r={6} fill={C.white} opacity={0.8} />
          <path d="M-21,16 Q-21,1 -9,1 Q3,1 3,16 Z" fill={C.white} />
          <path d="M5,16 Q5,3 11,3 Q22,3 22,16 Z" fill={C.white} opacity={0.8} />
        </g>
      );
    case 'book':
      return <path d="M0,-12 C-8,-18 -18,-18 -24,-14 V14 C-18,10 -8,10 0,16 C8,10 18,10 24,14 V-14 C18,-18 8,-18 0,-12 Z M0,-12 V16" {...st} />;
    case 'tool':
      return <path d="M-14,14 L6,-6 M2,-18 A12,12 0 1 0 18,-2 L10,-4 L6,-10 Z" {...st} />;
    case 'cap':
      return <path d="M-24,-4 L0,-14 L24,-4 L0,6 Z M-12,2 V12 Q0,18 12,12 V2 M24,-4 V10" {...st} />;
    default:
      return <path d="M-18,14 L-4,0 L4,8 L18,-10 M8,-10 H18 V0" {...st} />;
  }
};

/** a golden seed sprouts into a digital tree whose branches carry people, knowledge and tools */
export const V10Tree: React.FC<VisualProps> = ({f, d}) => {
  const {P} = timeline(f, d);
  const seed = P(0, 0.08, backOut);
  const grow = P(0.06, 0.62, (t) => t);
  const bloom = P(0.55, 0.8);

  return (
    <svg {...svgProps(1060, 940)}>
      <circle cx={530} cy={420} r={150 + 300 * bloom} fill="url(#g-halo)" opacity={0.3 + 0.5 * bloom} />
      {/* ground disc */}
      <ellipse cx={530} cy={830} rx={330} ry={70} fill="url(#g-floor)" />
      <ellipse cx={530} cy={826} rx={240} ry={46} fill="none" stroke={C.turq} strokeOpacity={0.6} strokeWidth={2} strokeDasharray="4 10" />
      {/* roots of light */}
      {[-1, 1].map((s) =>
        [0, 1].map((k) => (
          <path key={`${s}${k}`} d={`M530,825 q${s * (60 + k * 50)},${10 + k * 10} ${s * (150 + k * 70)},${-6 + k * 22}`} stroke={C.gold} strokeWidth={3} fill="none" strokeDasharray={`${grow * 260} 260`} opacity={0.7} />
        )),
      )}
      {/* branches */}
      {TREE.map((s, i) => {
        const t = interpolate(grow, [s.depth / 5, (s.depth + 1) / 5], [0, 1], {...clamp, easing: easeOut});
        if (t <= 0) return null;
        const x2 = s.x1 + (s.x2 - s.x1) * t;
        const y2 = s.y1 + (s.y2 - s.y1) * t;
        return (
          <g key={i}>
            <line x1={s.x1} y1={s.y1} x2={x2} y2={y2} stroke={s.depth < 2 ? '#F0A640' : C.gold} strokeWidth={s.w} strokeLinecap="round" />
            <line x1={s.x1} y1={s.y1} x2={x2} y2={y2} stroke="#FFF4DA" strokeWidth={Math.max(1, s.w * 0.25)} strokeLinecap="round" opacity={0.6} />
            {t >= 1 && !s.tip ? <circle cx={s.x2} cy={s.y2} r={s.w * 0.55 + 3} fill={C.turq} stroke="#FFF4DA" strokeWidth={2} /> : null}
          </g>
        );
      })}
      {/* leaves: glowing hexagons */}
      {TIPS.map((s, i) => {
        const t = interpolate(bloom, [(i % 8) * 0.06, 0.5 + (i % 8) * 0.06], [0, 1], {...clamp, easing: backOut});
        return (
          <g key={i} transform={`translate(${s.x2} ${s.y2}) scale(${t}) rotate(${f + i * 20})`}>
            <polygon points="0,-18 16,-9 16,9 0,18 -16,9 -16,-9" fill={i % 3 ? 'rgba(0,185,155,0.55)' : 'rgba(255,196,92,0.6)'} stroke="#FFF4DA" strokeWidth={2} />
          </g>
        );
      })}
      {/* badges on branches */}
      {BADGES.map((b, i) => {
        const tp = TIPS[b.tip];
        const t = P(0.6 + i * 0.05, 0.7 + i * 0.05, backOut);
        return (
          <g key={b.label} transform={`translate(${tp.x2} ${tp.y2 - 46 + Math.sin(f / 15 + i) * 6}) scale(${t})`}>
            <circle r={42} fill="rgba(10,50,90,0.75)" stroke={C.gold} strokeWidth={3} />
            <circle r={42} fill="url(#g-glass)" />
            <BadgeIcon k={b.label} />
          </g>
        );
      })}
      {/* seed */}
      <g transform={`translate(530 815) rotate(-20) scale(${seed * (1 - grow * 0.6)})`}>
        <circle r={60} fill="url(#g-halo)" />
        <ellipse rx={36} ry={24} fill="url(#g-gold)" />
        <ellipse rx={14} ry={6} cx={-8} cy={-8} fill="#FFFFFF" opacity={0.6} />
      </g>
      {bloom > 0
        ? Array.from({length: 18}).map((_, i) => (
            <Spark key={i} x={rnd(`t10x${i}`, 150, 910)} y={rnd(`t10y${i}`, 100, 600) - ((f * 0.6 + i * 30) % 120)} r={4 + (i % 3) * 2} o={bloom * 0.8} rot={f * 2} />
          ))
        : null}
    </svg>
  );
};
