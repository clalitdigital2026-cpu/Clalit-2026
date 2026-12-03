import React from 'react';
import {interpolate} from 'remotion';
import {HEART, Person} from '../components/shapes';
import {backOut, clamp, easeInOut, easeOut, rnd} from '../lib/anim';
import {C} from '../theme';
import {svgProps, timeline, VisualProps} from './types';

const CX = 530;
const CY = 380;

const NEURONS = [
  ...[0, 1, 2, 3].map((k) => ({x: 120, y: 200 + k * 110, l: 0})),
  ...[0, 1, 2].map((k) => ({x: 230, y: 250 + k * 120, l: 1})),
  ...[0, 1, 2].map((k) => ({x: 830, y: 250 + k * 120, l: 2})),
  ...[0, 1, 2, 3].map((k) => ({x: 940, y: 200 + k * 110, l: 3})),
];

const ecg = (x: number) => {
  const m = ((x % 260) + 260) % 260;
  if (m < 100) return 0;
  if (m < 115) return -(m - 100) * 1.4;
  if (m < 130) return -21 + (m - 115) * 6.5;
  if (m < 145) return 76 - (m - 130) * 8.5;
  if (m < 160) return -51 + (m - 145) * 3.4;
  return 0;
};

/** AI chip assembled from data particles, surrounded by teams & medical data, morphing into a glowing heart */
export const V06AiHeart: React.FC<VisualProps> = ({f, d}) => {
  const {P} = timeline(f, d);
  const gather = P(0, 0.22, easeInOut);
  const chip = P(0.16, 0.3, backOut);
  const net = P(0.28, 0.5);
  const team = P(0.4, 0.58, backOut);
  const flip = P(0.62, 0.78, easeInOut);
  const beat = 1 + 0.07 * Math.pow(Math.max(0, Math.sin(f / 5)), 6);
  const chipScaleX = Math.cos(Math.min(flip, 0.5) * Math.PI);
  const heartScaleX = flip > 0.5 ? Math.sin((flip - 0.5) * Math.PI) : 0;

  return (
    <svg {...svgProps(1060, 940)}>
      <circle cx={CX} cy={CY} r={300} fill={flip > 0.5 ? 'url(#g-halo)' : 'url(#g-halo-t)'} opacity={0.5 + 0.5 * chip} />
      {/* neural network */}
      {NEURONS.map((a, i) =>
        NEURONS.filter((b) => b.l === a.l + 1 && a.l !== 1).map((b, j) => (
          <line key={`${i}-${j}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={C.turq} strokeOpacity={0.35 * net} strokeWidth={2} />
        )),
      )}
      {NEURONS.filter((n) => n.l === 1 || n.l === 2).map((n, i) => (
        <path key={`c${i}`} d={`M${n.x},${n.y} C${(n.x + CX) / 2},${n.y} ${(n.x + CX) / 2},${CY} ${n.x < CX ? CX - 120 : CX + 120},${CY}`} stroke={C.gold} strokeOpacity={0.45} strokeWidth={2.5} fill="none" strokeDasharray={`${net * 500} 500`} />
      ))}
      {NEURONS.map((n, i) => {
        const fire = 0.5 + 0.5 * Math.sin(f / 6 + i * 1.3);
        return (
          <g key={`n${i}`} opacity={net}>
            <circle cx={n.x} cy={n.y} r={20} fill="url(#g-halo-t)" opacity={fire} />
            <circle cx={n.x} cy={n.y} r={10} fill={fire > 0.7 ? C.white : C.turq} />
          </g>
        );
      })}
      {/* medical data cards */}
      {[
        {x: 70, y: 40, k: 'chart'},
        {x: 800, y: 40, k: 'plus'},
      ].map((c, i) => (
        <g key={c.k} transform={`translate(${c.x} ${c.y + Math.sin(f / 20 + i) * 8})`} opacity={net}>
          <rect width={190} height={110} rx={18} fill="rgba(10,50,90,0.6)" stroke="url(#g-glass-stroke)" strokeWidth={2} />
          <rect width={190} height={110} rx={18} fill="url(#g-glass)" />
          {c.k === 'chart' ? (
            <polyline points="20,80 55,60 90,70 125,35 165,45" fill="none" stroke={C.gold} strokeWidth={5} strokeLinejoin="round" />
          ) : (
            <g transform="translate(95 55)">
              <circle r={32} fill="rgba(0,185,155,0.3)" />
              <path d="M-14,0 H14 M0,-14 V14" stroke={C.white} strokeWidth={7} strokeLinecap="round" />
            </g>
          )}
        </g>
      ))}
      {/* data particles forming the chip */}
      {gather < 1
        ? Array.from({length: 64}).map((_, i) => {
            const gx = CX - 105 + (i % 8) * 30;
            const gy = CY - 105 + Math.floor(i / 8) * 30;
            const sx = rnd(`a6x${i}`, 0, 1060);
            const sy = rnd(`a6y${i}`, 0, 900);
            const t = interpolate(gather, [rnd(`a6t${i}`, 0, 0.4), 1], [0, 1], {...clamp, easing: easeOut});
            return <rect key={i} x={sx + (gx - sx) * t - 4} y={sy + (gy - sy) * t - 4} width={8} height={8} rx={2} fill={i % 3 ? C.turq : C.gold} opacity={1 - chip * 0.9} />;
          })
        : null}
      {/* chip */}
      {chipScaleX > 0.01 ? (
        <g transform={`translate(${CX} ${CY}) scale(${chip * chipScaleX} ${chip})`}>
          {[-1, 1].map((s) =>
            [-60, -20, 20, 60].map((k) => (
              <g key={`${s}${k}`}>
                <rect x={s * 150 - 15} y={k - 6} width={30} height={12} rx={4} fill="url(#g-gold)" />
                <rect x={k - 6} y={s * 150 - 15} width={12} height={30} rx={4} fill="url(#g-gold)" />
              </g>
            )),
          )}
          <rect x={-135} y={-135} width={270} height={270} rx={34} fill="#0B2A48" stroke="url(#g-gold)" strokeWidth={5} />
          <rect x={-135} y={-135} width={270} height={270} rx={34} fill="url(#g-glass)" />
          <rect x={-90} y={-90} width={180} height={180} rx={22} fill="none" stroke={C.turq} strokeWidth={3} strokeDasharray="12 8" />
          <text x={0} y={30} textAnchor="middle" fontFamily="HeeboLat" fontWeight={900} fontSize={96} fill="url(#g-gold)" style={{filter: 'drop-shadow(0 0 14px rgba(255,196,92,0.7))'}}>
            AI
          </text>
        </g>
      ) : null}
      {/* heart */}
      {heartScaleX > 0 ? (
        <g transform={`translate(${CX} ${CY}) scale(${3 * heartScaleX * beat} ${3 * beat})`}>
          <path d={HEART} fill="url(#g-sphere-g)" filter="url(#f-glow)" />
          <path d="M-36,-42 C-48,-30 -46,-14 -34,-6" stroke="#FFFFFF" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.7} />
        </g>
      ) : null}
      {/* ECG */}
      <g opacity={net}>
        <polyline
          points={Array.from({length: 107}, (_, i) => {
            const x = i * 10;
            return `${x},${650 + ecg(x + f * 7)}`;
          }).join(' ')}
          fill="none"
          stroke={flip > 0.5 ? C.gold : C.turq}
          strokeWidth={4}
          strokeLinejoin="round"
          opacity={0.85}
        />
      </g>
      {/* team */}
      {[
        {x: 330, tone: 'turq' as const},
        {x: 450, tone: 'blue' as const},
        {x: 610, tone: 'gold' as const},
        {x: 730, tone: 'turq' as const},
      ].map((p, i) => (
        <Person key={i} x={p.x} y={900 + (1 - team) * 60} s={0.82} tone={p.tone} pose={i === 2 ? 'present' : i === 1 ? 'hold' : 'stand'} o={Math.min(1, team * 1.4)} flip={i > 1} />
      ))}
    </svg>
  );
};
