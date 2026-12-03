import React from 'react';
import {interpolate} from 'remotion';
import {IsoBox, Person, SvgOrb} from '../components/shapes';
import {backOut, clamp, easeInOut} from '../lib/anim';
import {C} from '../theme';
import {svgProps, timeline, VisualProps} from './types';

const N = 5;
const step = (i: number) => ({x: 860 - i * 132, y: 860 - i * 30, h: 70 + i * 92});

const Icon: React.FC<{k: number}> = ({k}) => {
  const st = {fill: 'none', stroke: C.white, strokeWidth: 5, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  switch (k) {
    case 0: // book
      return (
        <g>
          <path d="M0,-22 C-14,-30 -30,-30 -40,-24 V22 C-30,16 -14,16 0,24 C14,16 30,16 40,22 V-24 C30,-30 14,-30 0,-22 Z" fill="rgba(0,185,155,0.35)" stroke={C.white} strokeWidth={4} />
          <line x1={0} y1={-22} x2={0} y2={24} {...st} strokeWidth={3} />
        </g>
      );
    case 1: // screen
      return (
        <g>
          <rect x={-40} y={-30} width={80} height={52} rx={8} fill="rgba(7,93,135,0.6)" stroke={C.white} strokeWidth={4} />
          <path d="M-14,34 H14 M0,22 V34" {...st} />
          <path d="M-6,-12 L8,-4 L-6,4 Z" fill={C.gold} />
        </g>
      );
    case 2: // idea / thought
      return (
        <g>
          <path d="M-30,10 C-46,8 -46,-16 -28,-18 C-26,-34 -4,-38 4,-26 C16,-38 38,-28 32,-12 C46,-6 40,14 26,12 Z" fill="rgba(255,255,255,0.15)" stroke={C.white} strokeWidth={4} />
          <circle cx={-26} cy={26} r={6} fill={C.white} />
          <circle cx={-36} cy={40} r={4} fill={C.white} />
          <path d="M0,-14 L4,-4 L14,-2 L4,2 L0,12 L-4,2 L-14,-2 L-4,-4 Z" fill={C.gold} />
        </g>
      );
    case 3: // bulb
      return (
        <g>
          <circle r={46} fill="url(#g-halo)" />
          <path d="M-14,16 C-14,4 -26,-2 -26,-16 C-26,-32 -14,-40 0,-40 C14,-40 26,-32 26,-16 C26,-2 14,4 14,16 Z" fill="url(#g-gold)" />
          <path d="M-12,22 H12 M-9,30 H9" {...st} />
        </g>
      );
    default: // digital tool: gear
      return (
        <g>
          {Array.from({length: 8}).map((_, i) => (
            <rect key={i} x={-7} y={-40} width={14} height={16} rx={3} fill={C.turq} transform={`rotate(${i * 45})`} />
          ))}
          <circle r={28} fill={C.turq} />
          <circle r={12} fill={C.navy} />
        </g>
      );
  }
};

/** staircase of learning, each step adds a new tool; a figure climbs toward the light */
export const V08Stairs: React.FC<VisualProps> = ({f, d}) => {
  const {P} = timeline(f, d);
  const light = P(0.5, 0.95);
  // climb: one step every slice
  const climb = interpolate(f, [timeline(f, d).at(0.2), timeline(f, d).at(0.9)], [0, N - 1], clamp);
  const k = Math.floor(climb);
  const frac = climb - k;
  const a = step(k);
  const b = step(Math.min(N - 1, k + 1));
  const hop = easeInOut(Math.min(1, frac * 1.6));
  const fx = a.x + (b.x - a.x) * hop - 6;
  const fy = a.y - a.h + (b.y - b.h - (a.y - a.h)) * hop - Math.sin(Math.min(1, frac * 1.6) * Math.PI) * 50 + 14;

  return (
    <svg {...svgProps(1060, 940)}>
      {/* the light at the top */}
      <circle cx={180} cy={150} r={200 + 160 * light} fill="url(#g-halo)" opacity={0.6 + 0.4 * light} />
      <SvgOrb x={180} y={150} r={18 + 8 * light} rot={f} />
      {Array.from({length: 6}).map((_, i) => (
        <rect key={i} x={170} y={150} width={10} height={480 + i * 40} fill="url(#g-beam)" opacity={0.25 * light} transform={`rotate(${-70 + i * 12} 180 150)`} />
      ))}
      <ellipse cx={560} cy={860} rx={460} ry={120} fill="url(#g-floor)" />
      {Array.from({length: N})
        .map((_, i) => i)
        .reverse()
        .map((i) => {
          const s = step(i);
          const t = P(0.02 + i * 0.07, 0.12 + i * 0.07, backOut);
          const iconT = P(0.08 + i * 0.08, 0.18 + i * 0.08, backOut);
          return (
            <g key={i}>
              <g transform={`translate(0 ${(1 - t) * -200})`} opacity={Math.min(1, t * 2)}>
                <IsoBox x={s.x} y={s.y} w={120} d={150} h={s.h} top={i === N - 1 ? '#FFE3A3' : '#3AB2E8'} left="#0A5E8A" right="#053A57" stroke="rgba(255,244,218,0.25)" />
              </g>
              <g transform={`translate(${s.x + 96} ${s.y - s.h - 120 + Math.sin(f / 14 + i) * 8}) scale(${iconT})`}>
                <circle r={56} fill="rgba(10,50,90,0.55)" stroke="url(#g-glass-stroke)" strokeWidth={2} />
                <circle r={56} fill="url(#g-glass)" />
                <Icon k={i} />
              </g>
            </g>
          );
        })}
      <Person x={fx} y={fy} s={0.9} tone="gold" pose={climb >= N - 1 ? 'up' : 'walk'} step={f / 3} glow={climb >= N - 1} o={P(0.12, 0.2)} />
    </svg>
  );
};
