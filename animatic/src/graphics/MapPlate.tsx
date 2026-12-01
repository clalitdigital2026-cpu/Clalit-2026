import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { geoMercator, geoPath } from "d3-geo";
import { C, F, H, W } from "../lib/brand";
import { ease, inOut, lin } from "../lib/anim";
import { countries } from "./geo";

export type Highlight = { id: string; at: number };
export type Label = { ll: [number, number]; text: string; at: number; red?: boolean };

/**
 * Editorial map plate. Real geography only (Natural Earth 1:50m): coastlines draw on,
 * highlighted countries fill red at their cue, the plate tilts into perspective.
 */
export const MapPlate: React.FC<{
  centre: [number, number];
  scaleFrom: number;
  scaleTo: number;
  dur: number;
  highlights?: Highlight[];
  labels?: Label[];
  drawOn?: [number, number];
  tilt?: [number, number];
  dim?: boolean;
}> = ({ centre, scaleFrom, scaleTo, dur, highlights = [], labels = [], drawOn = [0, 24], tilt = [0, 0], dim }) => {
  const f = useCurrentFrame();
  const s = ease(f, 0, dur, scaleFrom, scaleTo, inOut);
  const proj = geoMercator().center(centre).scale(s).translate([W / 2, H / 2]);
  const path = geoPath(proj);
  const draw = ease(f, drawOn[0], drawOn[1]);
  const rx = ease(f, 0, dur, tilt[0], tilt[1], inOut);
  const hl = new Map(highlights.map((h) => [h.id, h.at]));

  return (
    <AbsoluteFill style={{ background: C.void, perspective: 1600 }}>
      <AbsoluteFill style={{ transform: `rotateX(${rx}deg) scale(${1 + rx / 120})`, transformOrigin: "50% 60%" }}>
        <svg width={W} height={H}>
          <defs>
            <pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse">
              <path d="M60 0H0V60" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
            </pattern>
            <filter id="mglow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="8" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <rect width={W} height={H} fill="url(#grid)" />
          {countries.features.map((c) => {
            const id = String(c.id);
            const at = hl.get(id);
            const on = at === undefined ? 0 : ease(f, at, at + 10);
            const d = path(c);
            if (!d) return null;
            return (
              <path
                key={id + c.properties.name}
                d={d}
                pathLength={1}
                fill={on > 0 ? `rgba(237,28,36,${0.85 * on})` : dim ? "#141417" : "#1b1b20"}
                fillOpacity={on > 0 ? 1 : draw}
                stroke={on > 0 ? C.red : "rgba(255,255,255,0.45)"}
                strokeWidth={on > 0 ? 2 : 0.9}
                strokeDasharray={1}
                strokeDashoffset={1 - draw}
                filter={on > 0.5 ? "url(#mglow)" : undefined}
              />
            );
          })}
          {labels.map((l) => {
            const p = proj(l.ll);
            if (!p) return null;
            const o = lin(f, l.at, l.at + 8, 0, 1);
            const pulse = ((f - l.at) % 30) / 30;
            return (
              <g key={l.text} opacity={o}>
                {f > l.at ? (
                  <circle cx={p[0]} cy={p[1]} r={5 + pulse * 30} fill="none" stroke={l.red ? C.red : "#fff"} strokeWidth={2} opacity={1 - pulse} />
                ) : null}
                <circle cx={p[0]} cy={p[1]} r={6} fill={l.red ? C.red : "#fff"} />
                <line x1={p[0]} y1={p[1]} x2={p[0] + 40} y2={p[1] - 40} stroke="#fff" strokeWidth={1.5} />
                <text x={p[0] + 48} y={p[1] - 46} fill="#fff" fontFamily={F.mono} fontSize={22} letterSpacing="0.22em">
                  {l.text}
                </text>
              </g>
            );
          })}
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** A red route drawn across a map between two places, with a travelling light. */
export const RouteMap: React.FC<{ a: [number, number]; b: [number, number]; dur: number; labels: [string, string] }> = ({
  a,
  b,
  dur,
  labels,
}) => {
  const f = useCurrentFrame();
  const s = ease(f, 0, dur, 330, 380, inOut);
  const proj = geoMercator().center([-15, 42]).scale(s).translate([W / 2, H / 2]);
  const path = geoPath(proj);
  const pa = proj(a)!;
  const pb = proj(b)!;
  const mid: [number, number] = [(pa[0] + pb[0]) / 2, Math.min(pa[1], pb[1]) - 260];
  const t = ease(f, 10, dur - 30, 0, 1, inOut);
  const q = (u: number) => [
    (1 - u) * (1 - u) * pa[0] + 2 * (1 - u) * u * mid[0] + u * u * pb[0],
    (1 - u) * (1 - u) * pa[1] + 2 * (1 - u) * u * mid[1] + u * u * pb[1],
  ];
  const pts = Array.from({ length: 80 }, (_, i) => q((i / 79) * t));
  const d = pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join("");
  const h = pts[pts.length - 1];
  return (
    <AbsoluteFill style={{ background: C.void }}>
      <svg width={W} height={H}>
        {countries.features.map((c) => {
          const dd = path(c);
          return dd ? (
            <path
              key={String(c.id) + c.properties.name}
              d={dd}
              fill={String(c.id) === "376" ? C.red : "#18181c"}
              stroke="rgba(255,255,255,0.25)"
              strokeWidth={0.6}
            />
          ) : null;
        })}
        <path d={d} fill="none" stroke={C.red} strokeWidth={14} opacity={0.3} style={{ filter: "blur(6px)" }} />
        <path d={d} fill="none" stroke={C.red} strokeWidth={4} />
        <circle cx={h[0]} cy={h[1]} r={9} fill="#fff" />
        {[pa, pb].map((p, i) => (
          <g key={i} opacity={i === 0 ? 1 : lin(f, dur - 34, dur - 24, 0, 1)}>
            <circle cx={p[0]} cy={p[1]} r={7} fill="#fff" />
            <text x={p[0] + (i === 0 ? -20 : 20)} y={p[1] + 46} textAnchor={i === 0 ? "end" : "start"} fill="#fff" fontFamily={F.mono} fontSize={24} letterSpacing="0.22em">
              {labels[i]}
            </text>
          </g>
        ))}
      </svg>
    </AbsoluteFill>
  );
};
