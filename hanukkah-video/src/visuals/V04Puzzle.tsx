import React from 'react';
import {interpolate} from 'remotion';
import {Person, Spark} from '../components/shapes';
import {backOut, clamp, easeInOut, rnd} from '../lib/anim';
import {C} from '../theme';
import {svgProps, timeline, VisualProps} from './types';

const S = 190;
type Edge = 0 | 1 | -1; // flat, out, in

/** builds a jigsaw piece outline in local 2D coordinates */
const piecePath = (top: Edge, right: Edge, bottom: Edge, left: Edge) => {
  const edge = (x0: number, y0: number, x1: number, y1: number, nx: number, ny: number, e: Edge) => {
    if (e === 0) return `L${x1},${y1}`;
    const vx = x1 - x0;
    const vy = y1 - y0;
    const ax = x0 + vx * 0.36;
    const ay = y0 + vy * 0.36;
    const bx = x0 + vx * 0.64;
    const by = y0 + vy * 0.64;
    const h = S * 0.3 * e;
    return `L${ax},${ay} C${ax + nx * h - vx * 0.12},${ay + ny * h - vy * 0.12} ${bx + nx * h + vx * 0.12},${by + ny * h + vy * 0.12} ${bx},${by} L${x1},${y1}`;
  };
  return `M0,0 ${edge(0, 0, S, 0, 0, -1, top)} ${edge(S, 0, S, S, 1, 0, right)} ${edge(S, S, 0, S, 0, 1, bottom)} ${edge(0, S, 0, 0, -1, 0, left)} Z`;
};

const PIECES = [
  {i: 0, j: 0, path: piecePath(0, 1, -1, 0), tone: 'turq' as const, top: '#00B99B', side: '#00685A'},
  {i: 1, j: 0, path: piecePath(0, 0, 1, -1), tone: 'blue' as const, top: '#1580B5', side: '#06395A'},
  {i: 0, j: 1, path: piecePath(1, -1, 0, 0), tone: 'gold' as const, top: '#F2B24E', side: '#9A5F17'},
  {i: 1, j: 1, path: piecePath(-1, 0, 0, 1), tone: 'white' as const, top: '#D8E6EE', side: '#7C8C97'},
];

const isoM = 'matrix(0.866 0.5 -0.866 0.5 0 0)';
const proj = (x: number, y: number): [number, number] => [(x - y) * 0.866, (x + y) * 0.5];

export const V04Puzzle: React.FC<VisualProps> = ({f, d}) => {
  const {P} = timeline(f, d);
  const appear = P(0, 0.2, backOut);
  const join = P(0.25, 0.55, easeInOut);
  const glow = P(0.55, 0.7);
  const rise = P(0.62, 0.85);
  const ox = 530;
  const oy = 470;

  const scatter = (k: number) => ({
    dx: [-210, 230, -240, 200][k] + Math.sin(f / 20 + k) * 10,
    dy: [-190, -150, 180, 200][k],
    lift: 60 + 30 * Math.sin(f / 16 + k * 1.7),
    rot: [-24, 18, 14, -20][k],
  });

  const pieces = PIECES.map((p, k) => {
    const sc = scatter(k);
    const t = interpolate(join, [k * 0.08, 0.7 + k * 0.08], [0, 1], {...clamp, easing: easeInOut});
    const lx = p.i * S - S + sc.dx * (1 - t);
    const ly = p.j * S - S + sc.dy * (1 - t);
    const lift = sc.lift * (1 - t) - rise * 30;
    const rot = sc.rot * (1 - t);
    const [cx, cy] = proj(lx + S / 2, ly + S / 2);
    return {...p, k, lx, ly, lift, rot, cx, cy, t};
  });
  // draw back-to-front
  const order = [...pieces].sort((a, b) => a.lx + a.ly - (b.lx + b.ly));

  return (
    <svg {...svgProps(1060, 940)}>
      {/* light pillar */}
      <rect x={ox - 120} y={-60} width={240} height={oy + 60} fill="url(#g-beam-up)" opacity={rise * 0.9} />
      <ellipse cx={ox} cy={oy + 40} rx={420} ry={210} fill="url(#g-floor)" />
      <ellipse cx={ox} cy={oy} rx={300 * glow} ry={160 * glow} fill="url(#g-halo)" opacity={glow} />
      <g transform={`translate(${ox} ${oy})`}>
        {order.map((p) => (
          <g key={p.k} opacity={appear}>
            {/* extrusion */}
            {Array.from({length: 10}).map((_, z) => (
              <g key={z} transform={`translate(0 ${-p.lift + (10 - z) * 3})`}>
                <g transform={isoM}>
                  <path d={p.path} transform={`translate(${p.lx} ${p.ly}) rotate(${p.rot} ${S / 2} ${S / 2})`} fill={p.side} />
                </g>
              </g>
            ))}
            <g transform={`translate(0 ${-p.lift})`}>
              <g transform={isoM}>
                <path
                  d={p.path}
                  transform={`translate(${p.lx} ${p.ly}) rotate(${p.rot} ${S / 2} ${S / 2})`}
                  fill={p.top}
                  stroke={glow > 0 ? C.gold : 'rgba(255,255,255,0.5)'}
                  strokeWidth={glow > 0 ? 2 + 4 * glow : 2}
                />
                <path d={p.path} transform={`translate(${p.lx} ${p.ly}) rotate(${p.rot} ${S / 2} ${S / 2})`} fill="url(#g-glass)" />
              </g>
            </g>
            <Person x={p.cx} y={p.cy - p.lift - 6} s={0.62 * Math.min(1, appear)} tone={p.tone === 'white' ? 'turq' : p.tone === 'turq' ? 'blue' : p.tone === 'blue' ? 'gold' : 'blue'} pose={rise > 0.3 ? 'up' : 'stand'} />
          </g>
        ))}
      </g>
      {glow > 0
        ? Array.from({length: 16}).map((_, i) => (
            <Spark key={i} x={ox + rnd(`p4x${i}`, -260, 260)} y={oy - 60 - rise * rnd(`p4y${i}`, 60, 420)} r={5 + (i % 4) * 2} o={glow * (1 - rise * 0.4)} rot={f * 3} />
          ))
        : null}
    </svg>
  );
};
