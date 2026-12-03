import React from 'react';
import {interpolate} from 'remotion';
import {HEART, IsoBox, SvgOrb} from '../components/shapes';
import {clamp, easeInOut, easeOut} from '../lib/anim';
import {C} from '../theme';
import {svgProps, timeline, VisualProps} from './types';

const CX = 520;
const CY = 560;

const NODES = [
  {kind: 'laptop', x: 230, y: 250},
  {kind: 'heart', x: 800, y: 250},
  {kind: 'b1', x: 160, y: 640, label: 'בילינסון'},
  {kind: 'b2', x: 520, y: 880, label: 'רעות'},
  {kind: 'b3', x: 880, y: 640, label: 'בית לוינשטיין'},
];

const PEOPLE = Array.from({length: 14}, (_, i) => {
  const a = (i / 14) * Math.PI * 2 + 0.2;
  return {x: CX + Math.cos(a) * 430, y: CY - 20 + Math.sin(a) * 360};
});

const Building: React.FC<{x: number; y: number; h: number; label: string; o: number}> = ({x, y, h, label, o}) => (
  <g opacity={o}>
    <ellipse cx={x} cy={y + 8} rx={90} ry={28} fill="url(#g-shadow)" />
    <IsoBox x={x} y={y} w={90} d={70} h={h} top="#4FC3E8" left="#0A73A6" right="#064A6E" />
    {/* windows */}
    {Array.from({length: Math.floor(h / 26)}).map((_, k) => (
      <line key={k} x1={x + 8} y1={y - 22 - k * 26} x2={x + 62} y2={y - 22 - k * 26 + 28} stroke={C.gold} strokeOpacity={0.55} strokeWidth={5} strokeDasharray="10 8" />
    ))}
    {/* soft care symbol */}
    <g transform={`translate(${x - 10} ${y - h - 46})`}>
      <circle r={20} fill="rgba(0,185,155,0.25)" stroke={C.turq} strokeWidth={2} />
      <path d="M-8,0 H8 M0,-8 V8" stroke={C.white} strokeWidth={4} strokeLinecap="round" />
    </g>
    <text x={x} y={y + 64} textAnchor="middle" direction="rtl" fontFamily="HeeboHe" fontWeight={600} fontSize={30} fill={C.white} opacity={0.9}>
      {label}
    </text>
  </g>
);

/** gentle scene: a network of human support protecting the central light */
export const V05SupportNet: React.FC<VisualProps> = ({f, d}) => {
  const {P, at} = timeline(f, d);
  const nodes = (i: number) => P(0.04 + i * 0.06, 0.18 + i * 0.06);
  const lines = P(0.3, 0.6, easeInOut);
  const people = P(0.42, 0.65);
  const hands = P(0.55, 0.78, easeInOut);
  const breathe = 1 + 0.04 * Math.sin(f / 22);

  return (
    <svg {...svgProps(1160, 1000)}>
      <ellipse cx={CX} cy={CY} rx={520} ry={420} fill="url(#g-floor)" opacity={0.8} />
      {/* support web */}
      {PEOPLE.map((p, i) => {
        const q = PEOPLE[(i + 3) % PEOPLE.length];
        const t = interpolate(lines, [i * 0.03, 0.6 + i * 0.03], [0, 1], clamp);
        return <line key={`w${i}`} x1={p.x} y1={p.y} x2={p.x + (q.x - p.x) * t} y2={p.y + (q.y - p.y) * t} stroke={C.turq} strokeOpacity={0.3} strokeWidth={2} />;
      })}
      {[...NODES, ...PEOPLE.map((p) => ({...p, kind: 'p'}))].map((n, i) => {
        const t = interpolate(lines, [(i % 10) * 0.04, 0.6 + (i % 10) * 0.04], [0, 1], {...clamp, easing: easeOut});
        const pulseT = ((f - at(0.4)) / 70 + i * 0.13) % 1;
        const px = n.x + (CX - n.x) * pulseT;
        const py = n.y + (CY - n.y) * pulseT;
        return (
          <g key={`l${i}`}>
            <line x1={n.x} y1={n.y} x2={n.x + (CX - n.x) * t} y2={n.y + (CY - n.y) * t} stroke={C.gold} strokeOpacity={n.kind === 'p' ? 0.3 : 0.55} strokeWidth={n.kind === 'p' ? 2 : 3} />
            {t >= 1 ? <circle cx={px} cy={py} r={n.kind === 'p' ? 3 : 5} fill={C.white} opacity={0.8 * Math.sin(pulseT * Math.PI)} /> : null}
          </g>
        );
      })}
      {/* ring of people */}
      {PEOPLE.map((p, i) => {
        const t = interpolate(people, [i * 0.04, 0.5 + i * 0.04], [0, 1], clamp);
        return (
          <g key={`p${i}`} transform={`translate(${p.x} ${p.y}) scale(${t})`}>
            <circle r={34} fill="url(#g-halo-t)" />
            <circle cy={-10} r={10} fill="url(#g-sphere-w)" />
            <path d="M-15,16 Q-15,0 0,0 Q15,0 15,16 Z" fill={i % 3 ? 'url(#g-turq)' : 'url(#g-blue)'} />
          </g>
        );
      })}
      {/* laptop */}
      <g transform={`translate(${NODES[0].x} ${NODES[0].y}) scale(${nodes(0)})`}>
        <circle r={110} fill="url(#g-halo-b)" />
        <path d="M-90,30 L90,30 L120,60 L-60,60 Z" fill="#0A3B5C" stroke="url(#g-glass-stroke)" strokeWidth={2} />
        <path d="M-80,-80 L80,-80 L90,30 L-90,30 Z" fill="url(#g-screen)" stroke="url(#g-glass-stroke)" strokeWidth={3} />
        <polyline points="-60,0 -30,0 -15,-35 5,20 20,-10 60,-10" fill="none" stroke={C.turq} strokeWidth={5} strokeLinejoin="round" />
      </g>
      {/* heart */}
      <g transform={`translate(${NODES[1].x} ${NODES[1].y}) scale(${nodes(1) * 1.2 * breathe})`}>
        <circle r={120} fill="url(#g-halo)" />
        <path d={HEART} fill="url(#g-gold)" />
      </g>
      <Building x={NODES[2].x} y={NODES[2].y} h={130} label={NODES[2].label!} o={nodes(2)} />
      <Building x={NODES[3].x} y={NODES[3].y} h={100} label={NODES[3].label!} o={nodes(3)} />
      <Building x={NODES[4].x} y={NODES[4].y} h={150} label={NODES[4].label!} o={nodes(4)} />

      {/* the central light, held by two hands */}
      <SvgOrb x={CX} y={CY - 10} r={16 * breathe} rot={f * 0.8} />
      <g opacity={hands}>
        {[-1, 1].map((s) => (
          <g key={s} transform={`translate(${CX} ${CY + 10}) scale(${s} 1) rotate(${(1 - hands) * 30})`}>
            <path
              d="M-12,92 C-70,88 -120,50 -126,4 C-128,-16 -118,-30 -104,-28 C-92,-26 -88,-12 -86,0 C-82,-30 -76,-62 -60,-64 C-48,-66 -42,-54 -44,-40 L-48,-6 C-30,10 -16,40 -12,92 Z"
              fill="rgba(255,196,92,0.18)"
              stroke="url(#g-gold)"
              strokeWidth={5}
              strokeLinejoin="round"
              filter="url(#f-glow)"
            />
          </g>
        ))}
      </g>
    </svg>
  );
};
