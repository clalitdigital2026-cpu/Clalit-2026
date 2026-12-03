import React from 'react';
import {interpolate} from 'remotion';
import {Person, Spark} from '../components/shapes';
import {backOut, clamp, rnd} from '../lib/anim';
import {C} from '../theme';
import {svgProps, timeline, VisualProps} from './types';

const OBJ = [
  {k: 'palette', a: -2.6},
  {k: 'bulb', a: -2.0},
  {k: 'gear', a: -1.15},
  {k: 'folder', a: -0.55},
  {k: 'star', a: -3.3},
  {k: 'chart', a: 0.15},
];

const ObjIcon: React.FC<{k: string}> = ({k}) => {
  switch (k) {
    case 'palette':
      return (
        <g>
          <path d="M0,-30 C-24,-30 -34,-10 -32,6 C-30,24 -12,32 2,30 C12,28 8,16 16,14 C30,12 34,0 30,-10 C26,-24 14,-30 0,-30 Z" fill="url(#g-white)" />
          <circle cx={-14} cy={-8} r={6} fill={C.turq} />
          <circle cx={2} cy={-16} r={6} fill={C.gold} />
          <circle cx={16} cy={-6} r={6} fill="#FF8A7A" />
          <circle cx={-14} cy={12} r={6} fill="#3AB2E8" />
        </g>
      );
    case 'bulb':
      return (
        <g>
          <path d="M-12,14 C-12,4 -22,-2 -22,-14 C-22,-28 -12,-34 0,-34 C12,-34 22,-28 22,-14 C22,-2 12,4 12,14 Z" fill="url(#g-gold)" />
          <rect x={-10} y={18} width={20} height={8} rx={3} fill={C.white} />
        </g>
      );
    case 'gear':
      return (
        <g>
          {Array.from({length: 8}).map((_, i) => (
            <rect key={i} x={-6} y={-32} width={12} height={14} rx={3} fill={C.turq} transform={`rotate(${i * 45})`} />
          ))}
          <circle r={22} fill={C.turq} />
          <circle r={9} fill={C.navy} />
        </g>
      );
    case 'folder':
      return (
        <g>
          <path d="M-30,-18 H-8 L-2,-10 H30 V22 H-30 Z" fill="#3AB2E8" />
          <rect x={-30} y={-4} width={60} height={26} rx={3} fill="url(#g-blue)" />
        </g>
      );
    case 'chart':
      return (
        <g>
          {[14, 26, 38].map((h, i) => (
            <rect key={i} x={-26 + i * 20} y={20 - h} width={14} height={h} rx={3} fill={i === 2 ? C.gold : C.turq} />
          ))}
        </g>
      );
    default:
      return <path d="M0,-30 L9,-9 L31,-9 L13,5 L20,27 L0,14 L-20,27 L-13,5 L-31,-9 L-9,-9 Z" fill="url(#g-gold)" />;
  }
};

/** dark stage, a spotlight switches on and the figure's strengths orbit around them */
export const V11Spotlight: React.FC<VisualProps> = ({f, d}) => {
  const {P, at} = timeline(f, d);
  const stage = P(0, 0.12);
  const spot = P(0.14, 0.24);
  const lit = P(0.2, 0.3);
  const orbit = P(0.32, 0.6, backOut);
  const shine = P(0.7, 0.9);
  const cx = 750;
  const cy = 520;

  return (
    <svg {...svgProps(1500, 640)}>
      {/* spot cone */}
      <polygon points={`${cx - 40},-40 ${cx + 40},-40 ${cx + 250},${cy + 20} ${cx - 250},${cy + 20}`} fill="url(#g-beam)" opacity={spot} />
      {/* stage */}
      <g opacity={stage}>
        <ellipse cx={cx} cy={cy + 40} rx={430} ry={78} fill="#04182C" />
        <ellipse cx={cx} cy={cy + 24} rx={430} ry={78} fill="url(#g-blue)" />
        <ellipse cx={cx} cy={cy + 24} rx={430} ry={78} fill="url(#g-glass)" stroke="url(#g-glass-stroke)" strokeWidth={2} />
        <ellipse cx={cx} cy={cy + 24} rx={250} ry={44} fill="url(#g-halo)" opacity={spot} />
      </g>
      {/* orbit ring */}
      <ellipse cx={cx} cy={cy - 140} rx={520 * orbit} ry={190 * orbit} fill="none" stroke={C.gold} strokeOpacity={0.35} strokeWidth={2} strokeDasharray="6 12" />
      {OBJ.map((o, i) => {
        const a = o.a + (f - at(0.32)) / 160;
        const t = interpolate(orbit, [i * 0.06, 0.6 + i * 0.06], [0, 1], clamp);
        const x = cx + Math.cos(a) * 520 * t;
        const y = cy - 140 + Math.sin(a) * 190 * t;
        const front = Math.sin(a) > 0;
        const sc = (0.8 + 0.25 * Math.sin(a)) * t;
        return (
          <g key={o.k} transform={`translate(${x} ${y}) scale(${sc})`} opacity={front ? 1 : 0.75}>
            <line x1={0} y1={0} x2={(cx - x) / sc} y2={(cy - 200 - y) / sc} stroke={C.gold} strokeOpacity={0.25 * shine} strokeWidth={2} />
            <circle r={56} fill="rgba(10,50,90,0.65)" stroke="url(#g-glass-stroke)" strokeWidth={2.5} />
            <circle r={56} fill="url(#g-glass)" />
            <ObjIcon k={o.k} />
          </g>
        );
      })}
      {/* figure: silhouette first, then lit */}
      <Person x={cx} y={cy + 30} s={1.5} tone="blue" pose="stand" o={stage * (1 - lit)} />
      <Person x={cx} y={cy + 30} s={1.5} tone="gold" pose={shine > 0.2 ? 'up' : 'stand'} o={lit} glow={shine > 0} />
      {shine > 0
        ? Array.from({length: 22}).map((_, i) => (
            <Spark key={i} x={cx + rnd(`s11x${i}`, -320, 320)} y={cy - 40 - ((f * 1.2 + rnd(`s11y${i}`, 0, 400)) % 420)} r={rnd(`s11r${i}`, 3, 9)} o={shine * 0.85} rot={f * 3} />
          ))
        : null}
    </svg>
  );
};
