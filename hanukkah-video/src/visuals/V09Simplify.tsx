import React from 'react';
import {interpolate} from 'remotion';
import {Person} from '../components/shapes';
import {backOut, clamp, easeInOut, lerp, rnd} from '../lib/anim';
import {C} from '../theme';
import {svgProps, timeline, VisualProps} from './types';

const WINS = Array.from({length: 9}, (_, i) => ({
  x: rnd(`w9x${i}`, 60, 700),
  y: rnd(`w9y${i}`, 40, 520),
  w: rnd(`w9w${i}`, 180, 300),
  h: rnd(`w9h${i}`, 120, 220),
  r: rnd(`w9r${i}`, -14, 14),
}));

const CURVES = Array.from({length: 11}, (_, i) => ({
  a: [rnd(`c9ax${i}`, 40, 1000), rnd(`c9ay${i}`, 40, 640)] as [number, number],
  c1: [rnd(`c9bx${i}`, -100, 1150), rnd(`c9by${i}`, -100, 800)] as [number, number],
  c2: [rnd(`c9cx${i}`, -100, 1150), rnd(`c9cy${i}`, -100, 800)] as [number, number],
  b: [rnd(`c9dx${i}`, 40, 1000), rnd(`c9dy${i}`, 40, 640)] as [number, number],
}));

const UI = {x: 330, y: 150, w: 400, h: 520};

/** tangled system of windows & wires becomes one clear interface and a single path of light */
export const V09Simplify: React.FC<VisualProps> = ({f, d}) => {
  const {P} = timeline(f, d);
  const chaos = P(0, 0.18);
  const calm = P(0.28, 0.55, easeInOut);
  const ui = P(0.45, 0.62, backOut);
  const team = P(0.6, 0.78, backOut);
  const check = P(0.78, 0.88, backOut);
  const jitter = (1 - calm) * chaos;

  return (
    <svg {...svgProps(1060, 940)}>
      {/* tangled wires straighten into parallel rails then into one path */}
      {CURVES.map((c, i) => {
        const yy = 760 + (i - 5) * 6 * (1 - calm * 0.9);
        const ta: [number, number] = [40, yy];
        const tb: [number, number] = [1020, yy];
        const pa = [lerp(c.a[0], ta[0], calm), lerp(c.a[1], ta[1], calm)];
        const pb = [lerp(c.b[0], tb[0], calm), lerp(c.b[1], tb[1], calm)];
        const p1 = [lerp(c.c1[0], 360, calm) + Math.sin(f / 5 + i) * 20 * jitter, lerp(c.c1[1], yy, calm)];
        const p2 = [lerp(c.c2[0], 700, calm) + Math.cos(f / 6 + i) * 20 * jitter, lerp(c.c2[1], yy, calm)];
        return (
          <path
            key={i}
            d={`M${pa[0]},${pa[1]} C${p1[0]},${p1[1]} ${p2[0]},${p2[1]} ${pb[0]},${pb[1]}`}
            fill="none"
            stroke={calm > 0.85 ? C.gold : i % 3 ? '#3AB2E8' : '#FF8A7A'}
            strokeWidth={calm > 0.85 ? 3 : 2.5}
            opacity={0.65 * chaos}
            strokeDasharray={`${chaos * 1800} 1800`}
          />
        );
      })}
      {calm > 0.8 ? (
        <g opacity={interpolate(calm, [0.8, 1], [0, 1], clamp)}>
          <rect x={30} y={742} width={1000} height={36} rx={18} fill="url(#g-gold-h)" opacity={0.25} />
          {Array.from({length: 7}).map((_, i) => {
            const x = ((f * 9 + i * 160) % 1000) + 30;
            return <circle key={i} cx={x} cy={760} r={7} fill={C.white} opacity={0.9} />;
          })}
        </g>
      ) : null}
      {/* chaotic windows merge into the interface */}
      {WINS.map((w, i) => {
        const t = interpolate(calm, [i * 0.04, 0.6 + i * 0.04], [0, 1], {...clamp, easing: easeInOut});
        const appear = interpolate(chaos, [i * 0.06, 0.4 + i * 0.06], [0, 1], clamp);
        const x = lerp(w.x, UI.x, t) + Math.sin(f / 3 + i) * 3 * jitter;
        const y = lerp(w.y, UI.y, t);
        const ww = lerp(w.w, UI.w, t);
        const hh = lerp(w.h, UI.h, t);
        const o = appear * (t < 1 ? 1 : 0) * (1 - t * 0.7);
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${w.r * (1 - t)})`} opacity={o}>
            <rect width={ww} height={hh} rx={12} fill="rgba(10,40,72,0.75)" stroke="rgba(255,255,255,0.35)" strokeWidth={2} />
            <rect width={ww} height={26} rx={12} fill="rgba(255,255,255,0.12)" />
            <circle cx={ww - 18} cy={13} r={5} fill="#FF8A7A" />
            <circle cx={ww - 36} cy={13} r={5} fill={C.gold} />
            {Array.from({length: 4}).map((_, k) => (
              <rect key={k} x={16} y={42 + k * 22} width={(ww - 40) * rnd(`w9l${i}${k}`, 0.3, 1)} height={9} rx={4} fill={C.white} opacity={0.25} />
            ))}
            {i % 3 === 0 ? (
              <g transform={`translate(${ww - 40} ${hh - 34})`}>
                <circle r={16} fill="#FF6B6B" />
                <text y={7} textAnchor="middle" fontFamily="HeeboLat" fontWeight={900} fontSize={20} fill="#fff">
                  !
                </text>
              </g>
            ) : null}
          </g>
        );
      })}
      {/* clean interface */}
      <g transform={`translate(${UI.x + UI.w / 2} ${UI.y + UI.h / 2}) scale(${ui}) translate(${-UI.w / 2} ${-UI.h / 2})`} opacity={Math.min(1, ui * 1.5)}>
        <rect x={14} y={24} width={UI.w} height={UI.h} rx={40} fill="#000814" opacity={0.4} />
        <rect width={UI.w} height={UI.h} rx={40} fill="rgba(10,50,90,0.85)" stroke="url(#g-glass-stroke)" strokeWidth={3} />
        <rect width={UI.w} height={UI.h} rx={40} fill="url(#g-glass)" />
        <rect x={40} y={40} width={160} height={16} rx={8} fill={C.white} opacity={0.85} />
        <rect x={40} y={68} width={100} height={12} rx={6} fill={C.white} opacity={0.35} />
        {[
          {c: C.turq, icon: 'M-14,-4 L-4,8 L16,-12'},
          {c: C.gold, icon: 'M-16,10 L-6,-2 L4,6 L16,-10'},
          {c: '#3AB2E8', icon: 'M-14,-12 H14 V12 H-14 Z M-14,-4 H14'},
        ].map((b, k) => (
          <g key={k} transform={`translate(${UI.w / 2} ${150 + k * 112})`}>
            <rect x={-150} y={-42} width={300} height={84} rx={42} fill={b.c} opacity={0.22} stroke={b.c} strokeWidth={2.5} />
            <circle cx={110} cy={0} r={26} fill={b.c} />
            <path d={b.icon} transform="translate(110 0) scale(0.8)" stroke={C.navy} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <rect x={-120} y={-8} width={170} height={16} rx={8} fill={C.white} opacity={0.75} />
          </g>
        ))}
        <g transform={`translate(${UI.w - 30} 30) scale(${check})`}>
          <circle r={44} fill="url(#g-gold)" style={{filter: 'drop-shadow(0 0 18px rgba(255,196,92,0.8))'}} />
          <path d="M-18,0 L-5,14 L20,-14" stroke={C.navy} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </g>
      {/* medical team using it */}
      <Person x={230} y={920 - (1 - team) * -60} s={1.05} tone="turq" pose="hold" o={Math.min(1, team * 1.4)} />
      <Person x={820} y={920 - (1 - team) * -60} s={1.05} tone="blue" pose="reach-l" o={Math.min(1, team * 1.4)} />
      <Person x={960} y={930 - (1 - team) * -60} s={0.9} tone="gold" pose="wave" o={Math.min(1, team * 1.4)} />
    </svg>
  );
};
