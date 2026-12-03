import React from 'react';
import {interpolate, random} from 'remotion';
import {Person, SvgOrb} from '../components/shapes';
import {clamp, easeInOut, iso, pts} from '../lib/anim';
import {C} from '../theme';
import {svgProps, timeline, VisualProps} from './types';

const N = 8;
const CELL = 70;

/** deterministic maze (DFS) + its solution (BFS) */
const buildMaze = () => {
  const open = new Set<string>();
  const key = (a: number, b: number, c: number, e: number) => (a < c || (a === c && b < e) ? `${a},${b}-${c},${e}` : `${c},${e}-${a},${b}`);
  const seen = new Set<string>(['0,0']);
  const stack: [number, number][] = [[0, 0]];
  let s = 7;
  while (stack.length) {
    const [x, y] = stack[stack.length - 1];
    const nb = (
      [
        [x + 1, y],
        [x - 1, y],
        [x, y + 1],
        [x, y - 1],
      ] as [number, number][]
    ).filter(([a, b]) => a >= 0 && b >= 0 && a < N && b < N && !seen.has(`${a},${b}`));
    if (!nb.length) {
      stack.pop();
      continue;
    }
    const [a, b] = nb[Math.floor(random(`maze${s++}`) * nb.length)];
    open.add(key(x, y, a, b));
    seen.add(`${a},${b}`);
    stack.push([a, b]);
  }
  // BFS
  const prev = new Map<string, string>();
  const q: [number, number][] = [[0, 0]];
  const vis = new Set<string>(['0,0']);
  while (q.length) {
    const [x, y] = q.shift()!;
    if (x === N - 1 && y === N - 1) break;
    for (const [a, b] of [
      [x + 1, y],
      [x - 1, y],
      [x, y + 1],
      [x, y - 1],
    ] as [number, number][]) {
      if (a < 0 || b < 0 || a >= N || b >= N || vis.has(`${a},${b}`) || !open.has(key(x, y, a, b))) continue;
      vis.add(`${a},${b}`);
      prev.set(`${a},${b}`, `${x},${y}`);
      q.push([a, b]);
    }
  }
  const path: [number, number][] = [];
  let cur: string | undefined = `${N - 1},${N - 1}`;
  while (cur) {
    const [x, y] = cur.split(',').map(Number);
    path.unshift([x, y]);
    cur = prev.get(cur);
  }
  const onPath = new Set(path.map((p) => p.join(',')));
  // walls as segments in floor units
  const walls: {x1: number; y1: number; x2: number; y2: number; near: boolean}[] = [];
  for (let x = 0; x < N; x++) {
    for (let y = 0; y < N; y++) {
      const near = onPath.has(`${x},${y}`);
      if ((y === 0 && x !== 0) || (y > 0 && !open.has(key(x, y - 1, x, y)))) walls.push({x1: x, y1: y, x2: x + 1, y2: y, near});
      if (x === 0 || !open.has(key(x - 1, y, x, y))) walls.push({x1: x, y1: y, x2: x, y2: y + 1, near});
      if (x === N - 1) walls.push({x1: x + 1, y1: y, x2: x + 1, y2: y + 1, near});
      if (y === N - 1 && x !== N - 1) walls.push({x1: x, y1: y + 1, x2: x + 1, y2: y + 1, near});
    }
  }
  walls.sort((a, b) => a.x1 + a.y1 + a.x2 + a.y2 - (b.x1 + b.y1 + b.x2 + b.y2));
  return {walls, path};
};
const MAZE = buildMaze();
const PATH_PTS: [number, number][] = [[0.5, -0.8], ...MAZE.path.map(([x, y]) => [x + 0.5, y + 0.5] as [number, number]), [N - 0.5, N + 0.9]];

const along = (t: number): [number, number] => {
  const n = PATH_PTS.length - 1;
  const k = Math.max(0, Math.min(n - 0.0001, t * n));
  const i = Math.floor(k);
  const fr = k - i;
  return [PATH_PTS[i][0] + (PATH_PTS[i + 1][0] - PATH_PTS[i][0]) * fr, PATH_PTS[i][1] + (PATH_PTS[i + 1][1] - PATH_PTS[i][1]) * fr];
};

const OX = 530;
const OY = 150;
const scr = (x: number, y: number, z = 0): [number, number] => {
  const [a, b] = iso(x * CELL, y * CELL, z);
  return [OX + a, OY + b];
};

/** a complex maze seen from above; walls dissolve into one clear lit route; a guide leads the team out */
export const V13Maze: React.FC<VisualProps> = ({f, d}) => {
  const {P, at} = timeline(f, d);
  const build = P(0, 0.15);
  const orbT = interpolate(f, [at(0.12), at(0.5)], [0, 1], {...clamp, easing: easeInOut});
  const fadeFar = P(0.4, 0.56);
  const fadeNear = P(0.55, 0.68);
  const team = interpolate(f, [at(0.62), at(0.95)], [0, 1], {...clamp, easing: easeInOut});
  const exitGlow = P(0.6, 0.85);

  const floor = [scr(0, 0), scr(N, 0), scr(N, N), scr(0, N)];
  const routeScreen = PATH_PTS.map((p) => scr(p[0], p[1]));
  const routeLen = PATH_PTS.length - 1;

  return (
    <svg {...svgProps(1060, 940)}>
      <polygon points={pts(floor)} fill="rgba(7,93,135,0.35)" stroke={C.turq} strokeOpacity={0.4} strokeWidth={2} opacity={build} />
      {/* grid */}
      {Array.from({length: N + 1}).map((_, i) => (
        <g key={i} opacity={0.15 * build}>
          <line x1={scr(i, 0)[0]} y1={scr(i, 0)[1]} x2={scr(i, N)[0]} y2={scr(i, N)[1]} stroke={C.white} />
          <line x1={scr(0, i)[0]} y1={scr(0, i)[1]} x2={scr(N, i)[0]} y2={scr(N, i)[1]} stroke={C.white} />
        </g>
      ))}
      {/* exit portal */}
      <g transform={`translate(${scr(N - 0.5, N + 0.9)[0]} ${scr(N - 0.5, N + 0.9)[1]})`}>
        <circle r={60 + 120 * exitGlow} fill="url(#g-halo)" opacity={0.5 + 0.5 * exitGlow} />
        <ellipse rx={50} ry={20} fill={C.gold} opacity={0.4 + 0.5 * exitGlow} />
      </g>
      {/* lit route traced by the orb */}
      <polyline
        points={pts(routeScreen)}
        fill="none"
        stroke={C.gold}
        strokeWidth={10}
        strokeLinejoin="round"
        strokeLinecap="round"
        opacity={0.85}
        strokeDasharray={`${orbT * 4000} 4000`}
        pathLength={4000 * (routeLen / routeLen)}
        style={{filter: 'drop-shadow(0 0 10px rgba(255,196,92,0.9))'}}
      />
      {/* walls */}
      {MAZE.walls.map((w, i) => {
        const fade = w.near ? fadeNear : fadeFar;
        const h = 34 * build * (1 - fade);
        if (h <= 0.5) return null;
        const a = scr(w.x1, w.y1);
        const b = scr(w.x2, w.y2);
        const at2 = scr(w.x2, w.y2, h);
        const aT = scr(w.x1, w.y1, h);
        const vertical = w.x1 === w.x2;
        return (
          <g key={i} opacity={1 - fade * 0.5}>
            <polygon points={pts([a, b, at2, aT])} fill={vertical ? '#0A5E8A' : '#0E7AB0'} />
            <line x1={aT[0]} y1={aT[1]} x2={at2[0]} y2={at2[1]} stroke="#7FD8F5" strokeWidth={3} strokeLinecap="round" />
          </g>
        );
      })}
      {/* travelling orb */}
      {orbT > 0 && orbT < 1 ? (() => {
        const [x, y] = scr(...along(orbT), 30);
        return <SvgOrb x={x} y={y} r={9} rot={f * 3} />;
      })() : null}
      {/* guide + team */}
      {team > 0
        ? [0, 1, 2, 3].map((i) => {
            const t = Math.max(0, team - i * 0.045);
            const [x, y] = scr(...along(t));
            return <Person key={i} x={x} y={y} s={0.42} tone={i === 0 ? 'gold' : i % 2 ? 'turq' : 'blue'} pose={i === 0 ? 'present' : 'walk'} step={f / 3 + i} glow={i === 0} />;
          })
        : null}
    </svg>
  );
};
