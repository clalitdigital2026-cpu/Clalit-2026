import { useMemo, useState } from 'react';
import { GlowDefs, VizProps, seeded, useSvgId } from './common';

interface Node {
  i: number;
  x: number;
  y: number;
  r: number;
  kind: 'ok' | 'aging' | 'dup';
}

function buildMap() {
  const rnd = seeded(27);
  const nodes: Node[] = [];
  const cols = 9;
  const rows = 5;
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      if (rnd() < 0.18) continue;
      nodes.push({
        i: nodes.length,
        x: 50 + c * 68 + (rnd() - 0.5) * 34,
        y: 55 + r * 78 + (rnd() - 0.5) * 34,
        r: 6 + rnd() * 8,
        kind: 'ok',
      });
    }
  }
  [4, 13, 22, 31].forEach((k) => nodes[k] && (nodes[k].kind = 'aging'));
  [8, 27].forEach((k) => nodes[k] && (nodes[k].kind = 'dup'));
  // directed edges: each system depends on 1-2 neighbours to its "upstream" (left)
  const edges: [number, number][] = [];
  for (const n of nodes) {
    const near = nodes
      .filter((m) => m.x < n.x - 20 && Math.abs(m.y - n.y) < 130)
      .sort((a, b) => Math.hypot(a.x - n.x, a.y - n.y) - Math.hypot(b.x - n.x, b.y - n.y))
      .slice(0, rnd() < 0.5 ? 1 : 2);
    near.forEach((m) => edges.push([m.i, n.i]));
  }
  return { nodes, edges };
}

const COLORS = { ok: '#7fe6ff', aging: '#ffb547', dup: '#c58bff' };

/** Live dependency map with an x-ray scan; interactive mode shows chain failures. */
export function XrayViz({ mode, interactive = false }: VizProps & { interactive?: boolean }) {
  const id = useSvgId();
  const hero = mode === 'hero';
  const { nodes, edges } = useMemo(buildMap, []);
  const [failed, setFailed] = useState<number | null>(interactive ? 12 : null);

  // breadth-first walk downstream from the failed system
  const depth = useMemo(() => {
    const d = new Map<number, number>();
    if (failed == null) return d;
    d.set(failed, 0);
    const q = [failed];
    while (q.length) {
      const cur = q.shift()!;
      for (const [a, b] of edges) {
        if (a === cur && !d.has(b)) {
          d.set(b, d.get(cur)! + 1);
          q.push(b);
        }
      }
    }
    return d;
  }, [failed, edges]);

  const dupA = nodes.find((n) => n.kind === 'dup');
  const dupB = nodes.filter((n) => n.kind === 'dup')[1];

  return (
    <svg viewBox="0 0 640 420" className={`viz ${interactive ? 'viz-interactive' : ''}`} preserveAspectRatio="xMidYMid meet">
      <defs>
        <GlowDefs id={id} std={3} />
        <linearGradient id={`${id}-scan`} x1="0" x2="1">
          <stop offset="0" stopColor="#9be7ff" stopOpacity="0" />
          <stop offset="0.85" stopColor="#9be7ff" stopOpacity="0.25" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0.9" />
        </linearGradient>
        <pattern id={`${id}-grid`} width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M20 0 H0 V20" fill="none" stroke="#9be7ff" strokeOpacity="0.06" />
        </pattern>
      </defs>
      <rect width={640} height={420} fill={`url(#${id}-grid)`} />

      {edges.map(([a, b], k) => {
        const A = nodes[a];
        const B = nodes[b];
        const hit = depth.has(a) && depth.has(b);
        return (
          <line
            key={k}
            x1={A.x}
            y1={A.y}
            x2={B.x}
            y2={B.y}
            stroke={hit ? '#ff5a6a' : '#7fe6ff'}
            strokeOpacity={hit ? 0.9 : 0.22}
            strokeWidth={hit ? 2.4 : 1.2}
            className={hit ? 'chain-edge' : undefined}
            style={hit ? { animationDelay: `${depth.get(b)! * 0.25}s` } : undefined}
          />
        );
      })}
      {dupA && dupB && <line x1={dupA.x} y1={dupA.y} x2={dupB.x} y2={dupB.y} stroke="#c58bff" strokeDasharray="5 6" strokeOpacity={0.8} strokeWidth={1.6} />}

      {nodes.map((n) => {
        const d = depth.get(n.i);
        const col = d != null ? '#ff5a6a' : COLORS[n.kind];
        return (
          <g
            key={n.i}
            onClick={interactive ? () => setFailed(n.i) : undefined}
            style={interactive ? { cursor: 'pointer' } : undefined}
          >
            {interactive && <circle cx={n.x} cy={n.y} r={n.r + 10} fill="transparent" />}
            <circle
              cx={n.x}
              cy={n.y}
              r={n.r}
              fill="#061a44"
              stroke={col}
              strokeWidth={d === 0 ? 3.5 : 2}
              filter={n.kind !== 'ok' || d != null ? `url(#${id}-glow)` : undefined}
              className={d != null ? 'chain-node' : undefined}
              style={d != null ? { animationDelay: `${d * 0.25}s` } : undefined}
            />
            <circle cx={n.x} cy={n.y} r={n.r * 0.35} fill={col} />
            {d === 0 && (
              <circle cx={n.x} cy={n.y} r={n.r} fill="none" stroke="#ff5a6a" strokeWidth={2}>
                <animate attributeName="r" values={`${n.r};${n.r + 22}`} dur="1.4s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="1;0" dur="1.4s" repeatCount="indefinite" />
              </circle>
            )}
          </g>
        );
      })}

      {!interactive && (
        <rect y={0} width={90} height={420} fill={`url(#${id}-scan)`} style={{ pointerEvents: 'none' }}>
          <animate attributeName="x" values="-90;640" dur="4.5s" repeatCount="indefinite" />
        </rect>
      )}

      {hero && (
        <g fontSize={14} fill="#dceeff" transform="translate(620 400)">
          {(
            [
              ['ok', 'מערכת'],
              ['aging', 'מתיישנת'],
              ['dup', 'כפילות'],
              ...(interactive ? [['fail', 'מושפעת מהתקלה']] : []),
            ] as [string, string][]
          ).map(([k, label], i) => (
            <g key={k} transform={`translate(${-i * 120} 0)`}>
              <circle cx={-8} cy={-5} r={6} fill="#061a44" stroke={k === 'fail' ? '#ff5a6a' : COLORS[k as Node['kind']]} strokeWidth={2.5} />
              <text x={-20} textAnchor="end">
                {label}
              </text>
            </g>
          ))}
        </g>
      )}
    </svg>
  );
}
