import React from 'react';
import {C} from '../theme';

export const HEART = 'M0,38 C-30,16 -72,-8 -52,-44 C-38,-68 -8,-62 0,-36 C8,-62 38,-68 52,-44 C72,-8 30,16 0,38 Z';

/** four point star / spark */
export const sparkPath = (r: number, inner = 0.22) => {
  const i = r * inner;
  return `M0,${-r} Q${i},${-i} ${r},0 Q${i},${i} 0,${r} Q${-i},${i} ${-r},0 Q${-i},${-i} 0,${-r} Z`;
};

/** golden point of light, centered at (x,y) */
export const SvgOrb: React.FC<{x: number; y: number; r: number; o?: number; flare?: number; rot?: number; tone?: 'gold' | 'turq'}> = ({
  x,
  y,
  r,
  o = 1,
  flare = 1,
  rot = 0,
  tone = 'gold',
}) => (
  <g transform={`translate(${x} ${y})`} opacity={o}>
    <circle r={r * 5} fill={tone === 'gold' ? 'url(#g-halo)' : 'url(#g-halo-t)'} />
    {flare > 0 ? (
      <g transform={`rotate(${rot})`} opacity={0.85 * flare}>
        <path d={sparkPath(r * 4.2, 0.08)} fill="#FFF4DA" />
      </g>
    ) : null}
    <circle r={r * 1.6} fill="url(#g-core)" />
    <circle r={r * 0.55} fill="#FFFFFF" />
  </g>
);

export const Spark: React.FC<{x: number; y: number; r: number; o?: number; rot?: number; fill?: string}> = ({x, y, r, o = 1, rot = 0, fill = C.white}) => (
  <path d={sparkPath(r)} transform={`translate(${x} ${y}) rotate(${rot})`} fill={fill} opacity={o} />
);

export type Tone = 'turq' | 'blue' | 'gold' | 'white';
const bodyFill: Record<Tone, string> = {turq: 'url(#g-turq)', blue: 'url(#g-blue)', gold: 'url(#g-gold)', white: 'url(#g-white)'};
const armFill: Record<Tone, string> = {turq: '#00A88D', blue: '#0A6C9E', gold: '#F2B24E', white: '#E6DAC0'};
const legFill: Record<Tone, string> = {turq: '#007A6C', blue: '#064A6E', gold: '#B8731F', white: '#A89C82'};

export type Pose = 'stand' | 'up' | 'wave' | 'reach-l' | 'reach-r' | 'hold' | 'walk' | 'bust' | 'present';

/**
 * Stylised human figure. (x,y) = feet position. Height = 200*s.
 */
export const Person: React.FC<{
  x: number;
  y: number;
  s?: number;
  tone?: Tone;
  pose?: Pose;
  o?: number;
  step?: number; // walk cycle phase
  flip?: boolean;
  shadow?: boolean;
  glow?: boolean;
}> = ({x, y, s = 1, tone = 'turq', pose = 'stand', o = 1, step = 0, flip = false, shadow = true, glow = false}) => {
  const sw = Math.sin(step) * 12;
  const arms: Record<Pose, [[number, number], [number, number]]> = {
    stand: [[-40, -70], [40, -70]],
    up: [[-58, -205], [58, -205]],
    wave: [[-40, -70], [62, -200]],
    'reach-l': [[-92, -128], [40, -70]],
    'reach-r': [[-40, -70], [92, -128]],
    hold: [[-30, -92], [30, -92]],
    walk: [[-36 + sw, -72], [36 - sw, -72]],
    bust: [[-38, -70], [38, -70]],
    present: [[-40, -70], [96, -150]],
  };
  const [la, ra] = arms[pose];
  const bust = pose === 'bust';
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} opacity={o}>
      {shadow && !bust ? <ellipse cx={0} cy={2} rx={52} ry={12} fill="url(#g-shadow)" /> : null}
      {glow ? <circle cx={0} cy={-110} r={130} fill="url(#g-halo)" /> : null}
      {!bust ? (
        <>
          <rect x={-25 + (pose === 'walk' ? sw * 0.6 : 0)} y={-66} width={21} height={66} rx={10.5} fill={legFill[tone]} />
          <rect x={4 - (pose === 'walk' ? sw * 0.6 : 0)} y={-66} width={21} height={66} rx={10.5} fill={legFill[tone]} />
        </>
      ) : null}
      <line x1={-30} y1={-126} x2={la[0]} y2={la[1]} stroke={armFill[tone]} strokeWidth={15} strokeLinecap="round" />
      <line x1={30} y1={-126} x2={ra[0]} y2={ra[1]} stroke={armFill[tone]} strokeWidth={15} strokeLinecap="round" />
      <path d="M-38,-118 Q-38,-142 -14,-142 L14,-142 Q38,-142 38,-118 L32,-58 Q32,-50 24,-50 L-24,-50 Q-32,-50 -32,-58 Z" fill={bodyFill[tone]} />
      <path d="M-30,-136 Q-20,-141 0,-141" stroke="#FFFFFF" strokeOpacity={0.45} strokeWidth={4} fill="none" strokeLinecap="round" />
      <circle cx={0} cy={-170} r={25} fill="url(#g-sphere-w)" />
      <circle cx={0} cy={-170} r={25} fill="none" stroke={C.gold} strokeOpacity={0.5} strokeWidth={2} />
    </g>
  );
};

/** rounded glass panel */
export const Glass: React.FC<{x: number; y: number; w: number; h: number; r?: number; o?: number; children?: React.ReactNode; tint?: string}> = ({
  x,
  y,
  w,
  h,
  r = 18,
  o = 1,
  children,
  tint,
}) => (
  <g transform={`translate(${x} ${y})`} opacity={o}>
    <rect x={6} y={14} width={w} height={h} rx={r} fill="#000814" opacity={0.35} />
    <rect width={w} height={h} rx={r} fill={tint ?? 'rgba(10,40,72,0.55)'} />
    <rect width={w} height={h} rx={r} fill="url(#g-glass)" stroke="url(#g-glass-stroke)" strokeWidth={2} />
    {children}
  </g>
);

/** speech bubble with tail, (x,y) = top-left */
export const Bubble: React.FC<{x: number; y: number; w: number; h: number; o?: number; s?: number; tail?: 'l' | 'r'; tone?: 'glass' | 'gold' | 'turq'; dots?: number}> = ({
  x,
  y,
  w,
  h,
  o = 1,
  s = 1,
  tail = 'r',
  tone = 'glass',
  dots = 3,
}) => {
  const fill = tone === 'gold' ? 'url(#g-gold)' : tone === 'turq' ? 'url(#g-turq)' : 'rgba(255,255,255,0.14)';
  const tx = tail === 'r' ? w * 0.72 : w * 0.28;
  return (
    <g transform={`translate(${x + w / 2} ${y + h / 2}) scale(${s}) translate(${-w / 2} ${-h / 2})`} opacity={o}>
      <path
        d={`M${h / 2},0 H${w - h / 2} A${h / 2},${h / 2} 0 0 1 ${w - h / 2},${h} H${tx + 14} L${tx + (tail === 'r' ? 22 : -22)},${h + 22} L${tx - 6},${h} H${h / 2} A${h / 2},${h / 2} 0 0 1 ${h / 2},0 Z`}
        fill={fill}
        stroke="url(#g-glass-stroke)"
        strokeWidth={2}
      />
      {Array.from({length: dots}).map((_, i) => (
        <circle key={i} cx={w / 2 + (i - (dots - 1) / 2) * 22} cy={h / 2} r={6} fill={tone === 'glass' ? C.white : C.navy} opacity={0.85} />
      ))}
    </g>
  );
};

/** isometric box (top/left/right faces) centred at (x,y) of its base */
export const IsoBox: React.FC<{x: number; y: number; w: number; d: number; h: number; top: string; left: string; right: string; o?: number; stroke?: string}> = ({
  x,
  y,
  w,
  d,
  h,
  top,
  left,
  right,
  o = 1,
  stroke,
}) => {
  const c = 0.866;
  const A: [number, number] = [0, 0];
  const B: [number, number] = [w * c, w * 0.5];
  const D: [number, number] = [-d * c, d * 0.5];
  const E: [number, number] = [w * c - d * c, w * 0.5 + d * 0.5];
  const up = (p: [number, number]): [number, number] => [p[0], p[1] - h];
  const P = (arr: [number, number][]) => arr.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
  const off = (w * 0.5 + d * 0.5) / 2;
  return (
    <g transform={`translate(${x - (w * c - d * c) / 2} ${y - off})`} opacity={o}>
      <polygon points={P([D, E, up(E), up(D)])} fill={left} stroke={stroke} strokeWidth={stroke ? 1.5 : 0} />
      <polygon points={P([E, B, up(B), up(E)])} fill={right} stroke={stroke} strokeWidth={stroke ? 1.5 : 0} />
      <polygon points={P([up(A), up(B), up(E), up(D)])} fill={top} stroke={stroke} strokeWidth={stroke ? 1.5 : 0} />
    </g>
  );
};

/** generic geometric dreidel (front view, 3D-ish) */
export const Dreidel: React.FC<{x: number; y: number; s?: number; rot?: number; spin?: number; o?: number}> = ({x, y, s = 1, rot = 0, spin = 0, o = 1}) => {
  // spin: 0..1 -> which face is lit
  const k = Math.cos(spin * Math.PI * 2);
  const wl = 50 * (0.55 + 0.45 * Math.abs(k));
  const wr = 100 - wl;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o}>
      <rect x={-8} y={-130} width={16} height={46} rx={6} fill="url(#g-gold)" />
      <polygon points={`-50,-86 ${-50 + wl},-86 ${-50 + wl},20 -50,20`} fill="url(#g-gold)" />
      <polygon points={`${-50 + wl},-86 50,-86 50,20 ${-50 + wl},20`} fill="#B8731F" opacity={0.95} />
      <polygon points={`-50,20 ${-50 + wl},20 0,96`} fill="#D9862A" />
      <polygon points={`${-50 + wl},20 50,20 0,96`} fill="#8C5414" />
      <rect x={-50} y={-86} width={100} height={106} fill="none" stroke="#FFF4DA" strokeOpacity={0.5} strokeWidth={2} />
      <line x1={-50 + wl} y1={-86} x2={-50 + wl} y2={20} stroke="#FFF4DA" strokeOpacity={0.6} strokeWidth={2} />
      <circle cx={-50 + wl / 2} cy={-33} r={14 * Math.min(1, wl / 50)} fill="#FFF4DA" opacity={0.75} />
      {wr > 0 ? null : null}
    </g>
  );
};

/** candle flame shape centred at base (x,y) */
export const Flame: React.FC<{x: number; y: number; s?: number; f: number; o?: number; seed?: number}> = ({x, y, s = 1, f, o = 1, seed = 0}) => {
  const wob = Math.sin(f / 5 + seed) * 3 + Math.sin(f / 3.1 + seed * 2) * 1.5;
  const h = 62 + Math.sin(f / 4 + seed) * 4;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
      <circle cx={0} cy={-26} r={70} fill="url(#g-halo)" />
      <path d={`M0,0 C-20,-6 -22,-30 ${wob * 0.4},${-h} C22,-30 20,-6 0,0 Z`} fill="url(#g-gold)" />
      <path d={`M0,-4 C-10,-8 -10,-24 ${wob * 0.3},${-h * 0.62} C10,-24 10,-8 0,-4 Z`} fill="#FFFFFF" opacity={0.9} />
    </g>
  );
};
