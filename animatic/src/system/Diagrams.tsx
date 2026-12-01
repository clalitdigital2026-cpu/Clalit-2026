import React from "react";
import { useCurrentFrame } from "remotion";
import { C, F } from "../lib/brand";
import { ease, inOut, lin } from "../lib/anim";

/* Simple line icons (stroke draws on from `at`). */
const draw = (f: number, at: number, len = 16) => ({ pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - ease(f, at, at + len) });

export const IconCalendar: React.FC<{ at: number; size?: number; color?: string }> = ({ at, size = 30, color = C.red }) => {
  const f = useCurrentFrame();
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" stroke={color} strokeWidth={3}>
      <rect x="3" y="6" width="26" height="23" {...draw(f, at)} />
      <path d="M3 13H29M10 2V9M22 2V9" {...draw(f, at + 4)} />
    </svg>
  );
};
export const IconPin: React.FC<{ at: number; size?: number; color?: string }> = ({ at, size = 30, color = C.red }) => {
  const f = useCurrentFrame();
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" stroke={color} strokeWidth={3}>
      <path d="M16 30C16 30 5 19 5 12A11 11 0 0 1 27 12C27 19 16 30 16 30Z" {...draw(f, at)} />
      <circle cx="16" cy="12" r="4" {...draw(f, at + 6)} />
    </svg>
  );
};

/* ---- tile diagrams: 400 x 230 viewBox, animated from local frame `t0` ---- */

const VB = "0 0 400 230";
const Label: React.FC<{ x: number; y: number; text: string; o: number; color?: string; anchor?: "start" | "end" | "middle" }> = ({
  x,
  y,
  text,
  o,
  color = C.g4,
  anchor = "start",
}) => (
  <text x={x} y={y} fill={color} opacity={o} fontFamily={F.mono} fontSize={13} letterSpacing="0.12em" textAnchor={anchor}>
    {text}
  </text>
);

const quad = (a: number[], c: number[], b: number[], t: number) => [
  (1 - t) ** 2 * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0],
  (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1],
];
const quadPath = (a: number[], c: number[], b: number[], t: number, n = 40) =>
  Array.from({ length: n + 1 }, (_, i) => quad(a, c, b, (i / n) * t))
    .map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`)
    .join(" ");

/** Missile defense: a threat arc from the left, an interceptor rising from the right; they meet. */
export const DiagArrow: React.FC<{ t0: number }> = ({ t0 }) => {
  const f = useCurrentFrame() - t0;
  const loop = f < 0 ? 0 : f % 90;
  const th = ease(loop, 0, 50, 0, 1, inOut);
  const ic = ease(loop, 22, 50, 0, 1, inOut);
  const meet = [262, 70];
  const hit = lin(loop, 50, 70);
  return (
    <svg viewBox={VB} width="100%" height="100%">
      <line x1="20" y1="200" x2="380" y2="200" stroke={C.ink} strokeWidth="3" />
      <path d={quadPath([20, 150], [120, -20], meet, th)} fill="none" stroke={C.g3} strokeWidth="4" strokeDasharray="10 8" />
      <path d={quadPath([340, 196], [330, 80], meet, ic)} fill="none" stroke={C.red} strokeWidth="5" />
      <rect x="326" y="186" width="28" height="14" fill={C.ink} />
      {hit > 0 && hit < 1 ? <circle cx={meet[0]} cy={meet[1]} r={6 + hit * 34} fill="none" stroke={C.red} strokeWidth={4} opacity={1 - hit} /> : null}
      <Label x={24} y={222} text="THREAT" o={1} />
      <Label x={376} y={222} text="INTERCEPTOR" o={1} color={C.red} anchor="end" />
    </svg>
  );
};

/** Space: a satellite on an orbit around the Earth, sending a signal down. */
export const DiagSpace: React.FC<{ t0: number }> = ({ t0 }) => {
  const f = useCurrentFrame() - t0;
  const a = (f / 70) * Math.PI * 2 - Math.PI / 2;
  const sx = 200 + Math.cos(a) * 165;
  const sy = 140 + Math.sin(a) * 62;
  const behind = Math.sin(a) < -0.2 && Math.abs(Math.cos(a)) < 0.55;
  const sig = (f % 30) / 30;
  return (
    <svg viewBox={VB} width="100%" height="100%">
      <ellipse cx="200" cy="140" rx="165" ry="62" fill="none" stroke={C.g3} strokeWidth="2.5" strokeDasharray="6 7" />
      <circle cx="200" cy="170" r="70" fill={C.g2} stroke={C.ink} strokeWidth="3" />
      <path d="M140 150 Q200 135 260 150 M134 180 Q200 196 266 180" stroke={C.white} strokeWidth="3" fill="none" />
      {!behind ? (
        <g transform={`translate(${sx} ${sy})`}>
          <rect x="-10" y="-8" width="20" height="16" fill={C.red} />
          <rect x="-34" y="-5" width="20" height="10" fill={C.ink} />
          <rect x="14" y="-5" width="20" height="10" fill={C.ink} />
          {Math.sin(a) > 0 ? <circle r={10 + sig * 30} fill="none" stroke={C.red} strokeWidth="2.5" opacity={1 - sig} /> : null}
        </g>
      ) : null}
      <Label x={24} y={222} text="ORBIT" o={1} />
    </svg>
  );
};

/** UAV: a fixed-wing unmanned aircraft flying a dashed route through waypoints. */
export const DiagUAV: React.FC<{ t0: number }> = ({ t0 }) => {
  const f = useCurrentFrame() - t0;
  const pts = [
    [30, 180],
    [130, 70],
    [250, 150],
    [370, 50],
  ];
  const t = ((f < 0 ? 0 : f) % 100) / 100;
  const seg = Math.min(2, Math.floor(t * 3));
  const u = t * 3 - seg;
  const a = pts[seg];
  const b = pts[seg + 1];
  const x = a[0] + (b[0] - a[0]) * u;
  const y = a[1] + (b[1] - a[1]) * u;
  const ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
  return (
    <svg viewBox={VB} width="100%" height="100%">
      <polyline points={pts.map((p) => p.join(",")).join(" ")} fill="none" stroke={C.g3} strokeWidth="2.5" strokeDasharray="6 7" />
      {pts.map((p, i) => (
        <g key={i}>
          <circle cx={p[0]} cy={p[1]} r="7" fill={C.white} stroke={i <= seg ? C.red : C.ink} strokeWidth="3" />
        </g>
      ))}
      <g transform={`translate(${x} ${y}) rotate(${ang})`}>
        <path d="M22 0 L-12 -5 L-16 0 L-12 5 Z" fill={C.ink} />
        <path d="M4 -1 L-4 -30 L-10 -30 L-6 -1 Z M4 1 L-4 30 L-10 30 L-6 1 Z" fill={C.ink} />
        <path d="M-12 -2 L-20 -11 L-23 -11 L-19 0 L-23 11 L-20 11 L-12 2 Z" fill={C.red} />
      </g>
      <Label x={24} y={222} text="ROUTE · WAYPOINTS" o={1} />
    </svg>
  );
};

/** AI: three layers of nodes; connections light up layer by layer. */
export const DiagAI: React.FC<{ t0: number }> = ({ t0 }) => {
  const f = useCurrentFrame() - t0;
  const layers = [
    [50, 105, 160],
    [35, 80, 125, 170],
    [70, 140],
  ];
  const xs = [80, 200, 320];
  const loop = f < 0 ? 0 : f % 60;
  const edges: React.ReactNode[] = [];
  for (let l = 0; l < 2; l++) {
    layers[l].forEach((y1, i) =>
      layers[l + 1].forEach((y2, j) => {
        const on = ease(loop, l * 15 + (i + j) * 2, l * 15 + (i + j) * 2 + 12);
        edges.push(
          <line key={`${l}-${i}-${j}`} x1={xs[l]} y1={y1} x2={xs[l] + (xs[l + 1] - xs[l]) * on} y2={y1 + (y2 - y1) * on} stroke={(i + j) % 3 === 0 ? C.red : C.g3} strokeWidth="2.5" />,
        );
      }),
    );
  }
  return (
    <svg viewBox={VB} width="100%" height="100%">
      {edges}
      {layers.map((ys, l) =>
        ys.map((y, i) => <circle key={`${l}${i}`} cx={xs[l]} cy={y} r={l === 2 ? 13 : 10} fill={l === 2 ? C.red : C.white} stroke={C.ink} strokeWidth="3" />),
      )}
      <Label x={24} y={222} text="INPUT → MODEL → OUTPUT" o={1} />
    </svg>
  );
};

export const DIAGRAMS: Record<string, React.FC<{ t0: number }>> = { arrow: DiagArrow, space: DiagSpace, uav: DiagUAV, ai: DiagAI };
