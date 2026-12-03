import React from 'react';
import {interpolate} from 'remotion';
import {HEART, Person, SvgOrb, Spark} from '../components/shapes';
import {backOut, clamp, easeInOut, lerp, rnd} from '../lib/anim';
import {C} from '../theme';
import {svgProps, timeline, VisualProps} from './types';

type R = {x: number; y: number; w: number; h: number};
const PANELS: {from: R; to: R; kind: 'bars' | 'line' | 'donut'}[] = [
  {from: {x: 120, y: 120, w: 270, h: 190}, to: {x: 170, y: 360, w: 190, h: 86}, kind: 'bars'},
  {from: {x: 410, y: 40, w: 250, h: 210}, to: {x: 435, y: 290, w: 190, h: 86}, kind: 'donut'},
  {from: {x: 680, y: 130, w: 270, h: 180}, to: {x: 700, y: 360, w: 190, h: 86}, kind: 'line'},
];

const lerpR = (a: R, b: R, t: number): R => ({x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), w: lerp(a.w, b.w, t), h: lerp(a.h, b.h, t)});

export const V01BiListen: React.FC<VisualProps> = ({f, d}) => {
  const {P} = timeline(f, d);
  const panelsIn = P(0, 0.18);
  const tableIn = P(0.18, 0.36);
  const morph = P(0.4, 0.6, easeInOut);
  const heart = P(0.62, 0.8, backOut);
  const beat = 1 + 0.06 * Math.max(0, Math.sin(f / 4.5)) * heart;
  const tx = 530;
  const ty = 700;

  const busts = [
    {x: 390, y: ty - 18, tone: 'blue' as const, back: true, i: 0},
    {x: 670, y: ty - 18, tone: 'turq' as const, back: true, i: 1},
    {x: 290, y: ty + 110, tone: 'turq' as const, back: false, i: 2},
    {x: 770, y: ty + 110, tone: 'gold' as const, back: false, i: 3},
  ];
  const bust = (b: (typeof busts)[number]) => {
    const t = P(0.22 + b.i * 0.04, 0.36 + b.i * 0.04, backOut);
    return <Person key={b.i} x={b.x} y={b.y + 40 * (1 - t) + 50} s={1.05} tone={b.tone} pose="bust" o={Math.min(1, t * 1.5)} />;
  };

  return (
    <svg {...svgProps(1060, 940)}>
      {/* floating data bits */}
      {Array.from({length: 26}).map((_, i) => {
        const x = rnd(`v1x${i}`, 40, 1020);
        const y = (rnd(`v1y${i}`, 0, 900) - f * rnd(`v1s${i}`, 0.4, 1.2) + 2000) % 900;
        return (
          <text key={i} x={x} y={y} fill={i % 3 ? C.turq : C.gold} opacity={0.25 * panelsIn * (1 - morph * 0.6)} fontSize={18} fontFamily="HeeboLat" fontWeight={500}>
            {i % 2 ? '01' : '%'}
          </text>
        );
      })}
      {/* table glow */}
      <ellipse cx={tx} cy={ty + 30} rx={420} ry={150} fill="url(#g-floor)" opacity={tableIn} />
      {busts.filter((b) => b.back).map(bust)}
      {/* round table */}
      <g opacity={tableIn} transform={`translate(0 ${(1 - tableIn) * 30})`}>
        <path d={`M${tx - 270},${ty} L${tx - 270},${ty + 34} A270,92 0 0 0 ${tx + 270},${ty + 34} L${tx + 270},${ty} Z`} fill="#06304F" />
        <ellipse cx={tx} cy={ty} rx={270} ry={92} fill="url(#g-blue)" />
        <ellipse cx={tx} cy={ty} rx={270} ry={92} fill="url(#g-glass)" stroke="url(#g-glass-stroke)" strokeWidth={2} />
        <ellipse cx={tx} cy={ty} rx={190} ry={62} fill="none" stroke={C.turq} strokeOpacity={0.5} strokeWidth={2} strokeDasharray="6 10" />
        <ellipse cx={tx} cy={ty} rx={80} ry={26} fill="url(#g-halo)" opacity={0.6 + heart * 0.4} />
      </g>
      {busts.filter((b) => !b.back).map(bust)}

      {/* BI panels morphing into speech bubbles */}
      {PANELS.map((p, i) => {
        const t = interpolate(morph, [i * 0.12, 0.76 + i * 0.12], [0, 1], {...clamp, easing: easeInOut});
        const r = lerpR(p.from, p.to, t);
        const bob = Math.sin(f / 18 + i * 2) * 8 * (1 - t);
        const appear = interpolate(panelsIn, [i * 0.2, 0.6 + i * 0.2], [0, 1], clamp);
        const rx = lerp(18, r.h / 2, t);
        const chartO = 1 - Math.min(1, t * 2.2);
        return (
          <g key={i} transform={`translate(${r.x} ${r.y + bob + (1 - appear) * 50})`} opacity={appear}>
            <rect x={8} y={16} width={r.w} height={r.h} rx={rx} fill="#000814" opacity={0.3} />
            <rect width={r.w} height={r.h} rx={rx} fill={t > 0.5 ? 'rgba(255,196,92,0.16)' : 'rgba(10,50,90,0.6)'} />
            <rect width={r.w} height={r.h} rx={rx} fill="url(#g-glass)" stroke="url(#g-glass-stroke)" strokeWidth={2} />
            <g opacity={chartO}>
              <rect x={20} y={18} width={80} height={9} rx={4} fill={C.white} opacity={0.6} />
              <rect x={20} y={34} width={50} height={7} rx={3} fill={C.white} opacity={0.3} />
              {p.kind === 'bars' &&
                [0.45, 0.7, 0.55, 0.9, 0.75].map((v, k) => {
                  const g = interpolate(panelsIn, [0.2 + k * 0.08, 0.7 + k * 0.08], [0, 1], clamp);
                  const bh = (r.h - 80) * v * g;
                  return <rect key={k} x={24 + k * ((r.w - 48) / 5)} y={r.h - 20 - bh} width={(r.w - 48) / 5 - 12} height={bh} rx={5} fill={k === 3 ? 'url(#g-gold)' : 'url(#g-turq)'} />;
                })}
              {p.kind === 'donut' && (
                <g transform={`translate(${r.w / 2} ${r.h / 2 + 22})`}>
                  <circle r={58} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth={22} />
                  <circle r={58} fill="none" stroke={C.turq} strokeWidth={22} strokeDasharray={`${364 * 0.62 * panelsIn} 400`} transform="rotate(-90)" />
                  <circle r={58} fill="none" stroke={C.gold} strokeWidth={22} strokeDasharray={`0 ${364 * 0.62} ${364 * 0.25 * panelsIn} 400`} transform="rotate(-90)" />
                </g>
              )}
              {p.kind === 'line' && (
                <polyline
                  points={[0.2, 0.5, 0.35, 0.65, 0.45, 0.8, 0.9].map((v, k) => `${24 + k * ((r.w - 48) / 6)},${r.h - 24 - v * (r.h - 80)}`).join(' ')}
                  fill="none"
                  stroke={C.gold}
                  strokeWidth={5}
                  strokeLinejoin="round"
                  strokeDasharray={`${600 * panelsIn} 600`}
                />
              )}
            </g>
            {t > 0.4 ? (
              <g opacity={interpolate(t, [0.6, 1], [0, 1], clamp)}>
                <path d={`M${r.w * 0.55},${r.h - 1} L${r.w * 0.5},${r.h + 26} L${r.w * 0.7},${r.h - 1} Z`} fill="rgba(255,196,92,0.35)" />
                {[0, 1, 2].map((k) => (
                  <circle key={k} cx={r.w / 2 + (k - 1) * 28} cy={r.h / 2} r={8} fill={C.white} opacity={0.5 + 0.5 * Math.sin(f / 4 - k)} />
                ))}
              </g>
            ) : null}
          </g>
        );
      })}

      {/* light threads from bubbles into the heart */}
      {heart > 0
        ? PANELS.map((p, i) => {
            const sx = p.to.x + p.to.w / 2;
            const sy = p.to.y;
            return (
              <path
                key={i}
                d={`M${sx},${sy} Q${(sx + tx) / 2},${sy - 120} ${tx},${190}`}
                fill="none"
                stroke={C.gold}
                strokeWidth={3}
                strokeDasharray={`${heart * 400} 400`}
                opacity={0.7}
              />
            );
          })
        : null}
      <g transform={`translate(${tx} 180) scale(${heart * 1.7 * beat})`} opacity={Math.min(1, heart * 2)}>
        <circle r={150} fill="url(#g-halo)" />
        <path d={HEART} fill="url(#g-gold)" filter="url(#f-glow)" />
        <path d="M-34,-40 C-46,-30 -44,-12 -30,-4" stroke="#FFFFFF" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.75} />
      </g>
      {heart > 0.3
        ? Array.from({length: 10}).map((_, i) => {
            const a = (i / 10) * Math.PI * 2 + f / 30;
            const r = 160 + 20 * Math.sin(f / 6 + i);
            return <Spark key={i} x={tx + Math.cos(a) * r} y={180 + Math.sin(a) * r * 0.7} r={8 + (i % 3) * 3} o={heart * 0.8} rot={f * 2} />;
          })
        : null}
      {panelsIn < 1 ? <SvgOrb x={tx} y={470} r={6} o={1 - panelsIn} /> : null}
    </svg>
  );
};
