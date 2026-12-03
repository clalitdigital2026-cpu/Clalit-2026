import React from 'react';
import {interpolate} from 'remotion';
import {Person} from '../components/shapes';
import {backOut, clamp, easeInOut, rnd} from '../lib/anim';
import {C} from '../theme';
import {svgProps, timeline, VisualProps} from './types';

const GX = 500;
const GY = 330;

const DINERS = [
  {x: 170, tone: 'turq' as const},
  {x: 335, tone: 'gold' as const},
  {x: 500, tone: 'blue' as const},
  {x: 665, tone: 'turq' as const},
  {x: 830, tone: 'gold' as const},
];

/** five tiny unique planets */
const World: React.FC<{k: number; f: number}> = ({k, f}) => {
  const fills = ['url(#g-sphere-t)', 'url(#g-sphere-g)', 'url(#g-sphere-b)', 'url(#g-sphere-w)', 'url(#g-sphere-t)'];
  return (
    <g>
      <circle r={90} fill={k % 2 ? 'url(#g-halo)' : 'url(#g-halo-t)'} />
      {k === 1 ? <ellipse rx={78} ry={18} fill="none" stroke={C.gold} strokeWidth={6} transform="rotate(-18)" strokeDasharray="120 40 400" /> : null}
      <circle r={48} fill={fills[k]} />
      {k === 0 ? (
        <path d="M-40,10 Q-20,-6 0,8 T40,4 M-36,24 Q-14,12 6,24 T38,20" stroke="#FFF4DA" strokeOpacity={0.7} strokeWidth={4} fill="none" />
      ) : null}
      {k === 2 ? (
        <>
          <polygon points="-34,18 -14,-14 2,10 14,-4 34,20" fill="#FFF4DA" opacity={0.6} />
          <circle cx={70 * Math.cos(f / 15)} cy={22 * Math.sin(f / 15)} r={9} fill={C.white} />
        </>
      ) : null}
      {k === 3 ? (
        <g>
          {[0, 1, 2, 3, 4].map((i) => (
            <ellipse key={i} rx={8} ry={20} fill={i % 2 ? '#FF8A7A' : C.gold} transform={`rotate(${i * 72 + f}) translate(0 -18)`} opacity={0.85} />
          ))}
          <circle r={9} fill={C.gold} />
        </g>
      ) : null}
      {k === 4 ? (
        <g>
          {[0, 1, 2].map((i) => (
            <circle key={i} cx={-18 + i * 18} cy={-6 + (i % 2) * 18} r={6} fill="#FFF4DA" opacity={0.8} />
          ))}
          <ellipse rx={66} ry={14} fill="none" stroke={C.turq} strokeWidth={3} transform="rotate(20)" />
        </g>
      ) : null}
      {k === 1 ? <ellipse rx={78} ry={18} fill="none" stroke={C.gold} strokeWidth={6} transform="rotate(-18)" strokeDasharray="0 160 220 400" /> : null}
      <ellipse cx={-16} cy={-20} rx={16} ry={9} fill="#FFFFFF" opacity={0.45} transform="rotate(-30)" />
    </g>
  );
};

/** lunch table conversations; above everyone a small world appears and they join into one human galaxy */
export const V15Worlds: React.FC<VisualProps> = ({f, d}) => {
  const {P} = timeline(f, d);
  const table = P(0, 0.12);
  const worlds = P(0.18, 0.4);
  const join = P(0.48, 0.75, easeInOut);
  const galaxy = P(0.6, 0.9);
  const spin = (f / 120) * galaxy;

  return (
    <svg {...svgProps(1160, 1000)}>
      {/* galaxy spiral dust */}
      <g opacity={galaxy}>
        <circle cx={GX} cy={GY} r={330} fill="url(#g-halo-b)" />
        {Array.from({length: 180}).map((_, i) => {
          const arm = i % 3;
          const t = (i / 180) * 1;
          const a = t * Math.PI * 3.4 + (arm * Math.PI * 2) / 3 + f / 90;
          const r = 30 + t * 330 + rnd(`gx${i}`, -16, 16);
          return <circle key={i} cx={GX + Math.cos(a) * r} cy={GY + Math.sin(a) * r * 0.55} r={rnd(`gr${i}`, 1, 3.5)} fill={i % 4 ? C.gold : C.turq} opacity={0.4 + 0.5 * rnd(`go${i}`)} />;
        })}
        <circle cx={GX} cy={GY} r={70} fill="url(#g-halo)" />
        <circle cx={GX} cy={GY} r={18} fill="url(#g-core)" />
      </g>
      {/* connections between worlds */}
      {join > 0.5
        ? DINERS.map((_, i) => {
            const a = (i / 5) * Math.PI * 2 + spin;
            const b = ((i + 1) / 5) * Math.PI * 2 + spin;
            return (
              <line key={i} x1={GX + Math.cos(a) * 260} y1={GY + Math.sin(a) * 150} x2={GX + Math.cos(b) * 260} y2={GY + Math.sin(b) * 150} stroke={C.gold} strokeOpacity={0.5 * (join - 0.5) * 2} strokeWidth={2.5} />
            );
          })
        : null}
      {/* table */}
      <g opacity={table} transform={`translate(0 ${(1 - table) * 40})`}>
        <ellipse cx={500} cy={880} rx={520} ry={70} fill="url(#g-floor)" />
      </g>
      {DINERS.map((p, i) => {
        const t = P(0.04 + i * 0.03, 0.14 + i * 0.03, backOut);
        return <Person key={i} x={p.x} y={830 - (1 - t) * 40} s={0.95} tone={p.tone} pose="bust" o={Math.min(1, t * 1.6)} />;
      })}
      <g opacity={table} transform={`translate(0 ${(1 - table) * 40})`}>
        <polygon points="60,790 940,790 990,850 10,850" fill="url(#g-blue)" />
        <polygon points="60,790 940,790 990,850 10,850" fill="url(#g-glass)" stroke="url(#g-glass-stroke)" strokeWidth={2} />
        <polygon points="10,850 990,850 990,872 10,872" fill="#062744" />
        {DINERS.map((p, i) => (
          <g key={i} transform={`translate(${p.x} 818)`}>
            <ellipse rx={44} ry={11} fill={C.white} opacity={0.85} />
            <ellipse rx={28} ry={6} fill={i % 2 ? C.turq : C.gold} opacity={0.6} />
            <rect x={52} y={-26} width={16} height={24} rx={4} fill="rgba(255,255,255,0.35)" stroke="rgba(255,255,255,0.6)" />
          </g>
        ))}
      </g>
      {/* worlds */}
      {DINERS.map((p, i) => {
        const t = interpolate(worlds, [i * 0.1, 0.6 + i * 0.1], [0, 1], {...clamp, easing: backOut});
        const a = (i / 5) * Math.PI * 2 + spin;
        const tx = GX + Math.cos(a) * 260;
        const ty = GY + Math.sin(a) * 150;
        const x = p.x + (tx - p.x) * join;
        const y = 560 + Math.sin(f / 16 + i) * 10 * (1 - join) + (ty - 560) * join;
        const sc = t * (0.85 - 0.15 * join + 0.15 * Math.sin(a) * join);
        return (
          <g key={i}>
            {join < 1 ? <line x1={p.x} y1={650} x2={x} y2={y + 50} stroke={C.gold} strokeOpacity={0.4 * t * (1 - join)} strokeWidth={2} strokeDasharray="4 8" /> : null}
            <g transform={`translate(${x} ${y}) scale(${sc})`}>
              <World k={i} f={f} />
            </g>
          </g>
        );
      })}
    </svg>
  );
};
