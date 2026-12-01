import React from "react";
import { Img, staticFile, useCurrentFrame } from "remotion";
import { geoAlbersUsa, geoMercator, geoPath } from "d3-geo";
import { C, F } from "../lib/brand";
import { ease, lin } from "../lib/anim";
import { countries } from "../graphics/geo";
import { T } from "./Kit";

const byId = (id: string) => countries.features.find((c) => String(c.id) === id)!;

/** A single country outline, fitted into a box, drawing on from `at`. */
export const CountryShape: React.FC<{ id: string; w: number; h: number; at: number; fill?: string; usa?: boolean }> = ({
  id,
  w,
  h,
  at,
  fill = C.ink,
  usa,
}) => {
  const f = useCurrentFrame();
  const feat = byId(id);
  const proj = (usa ? geoAlbersUsa() : geoMercator()).fitSize([w, h], feat);
  const d = geoPath(proj)(feat) ?? "";
  const draw = ease(f, at, at + 22);
  const fillO = ease(f, at + 10, at + 26);
  return (
    <svg width={w} height={h} style={{ overflow: "visible" }}>
      <path d={d} fill={fill} fillOpacity={fillO} stroke={fill} strokeWidth={3} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
    </svg>
  );
};

/** Small round headshot. */
export const Face: React.FC<{ src?: string; size: number; at: number; ring?: string; initials?: string }> = ({ src, size, at, ring = C.red, initials }) => {
  const f = useCurrentFrame();
  const p = ease(f, at, at + 14);
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        overflow: "hidden",
        border: `4px solid ${ring}`,
        background: C.g1,
        transform: `scale(${0.85 + 0.15 * p})`,
        opacity: p,
        flexShrink: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {src ? <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <span style={{ ...T.mega, fontSize: size * 0.36 }}>{initials}</span>}
    </div>
  );
};

/** Animated check / empty cell for the topic matrix. */
export const Cell: React.FC<{ on: boolean; at: number; size?: number }> = ({ on, at, size = 64 }) => {
  const f = useCurrentFrame();
  const p = ease(f, at, at + 12);
  const tick = ease(f, at + 4, at + 16);
  if (!on) return <div style={{ width: 34, height: 5, background: C.g2, opacity: lin(f, at, at + 8) }} />;
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" style={{ transform: `scale(${0.6 + 0.4 * p})`, opacity: p }}>
      <circle cx="32" cy="32" r="30" fill={C.red} />
      <path d="M18 33 L28 43 L47 22" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="square" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - tick} />
    </svg>
  );
};

/* ---------- topic icons (line style, 64px viewBox) ---------- */

const ic = (f: number, at: number) => ({ pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - ease(f, at, at + 18) });

export const Icon: React.FC<{ name: string; at: number; size?: number; color?: string }> = ({ name, at, size = 72, color = C.ink }) => {
  const f = useCurrentFrame();
  const common = { fill: "none", stroke: color, strokeWidth: 4 };
  return (
    <svg width={size} height={size} viewBox="0 0 64 64">
      {name === "globe" ? (
        <g {...common}>
          <circle cx="32" cy="32" r="24" {...ic(f, at)} />
          <path d="M8 32 H56 M32 8 C22 18 22 46 32 56 M32 8 C42 18 42 46 32 56" {...ic(f, at + 6)} />
          <path d="M44 6 L58 6 L58 20" stroke={C.red} {...ic(f, at + 12)} />
        </g>
      ) : null}
      {name === "invest" ? (
        <g {...common}>
          <path d="M6 56 H58" {...ic(f, at)} />
          <path d="M12 50 V40 M24 50 V32 M36 50 V24 M48 50 V14" strokeWidth={7} {...ic(f, at + 4)} />
          <path d="M10 30 L26 18 L36 22 L54 8 M44 8 H54 V18" stroke={C.red} {...ic(f, at + 10)} />
        </g>
      ) : null}
      {name === "ai" ? (
        <g {...common}>
          <rect x="16" y="16" width="32" height="32" {...ic(f, at)} />
          <path d="M24 16 V8 M32 16 V8 M40 16 V8 M24 56 V48 M32 56 V48 M40 56 V48 M8 24 H16 M8 32 H16 M8 40 H16 M48 24 H56 M48 32 H56 M48 40 H56" {...ic(f, at + 6)} />
          <path d="M25 40 L32 24 L39 40 M27 35 H37" stroke={C.red} {...ic(f, at + 12)} />
        </g>
      ) : null}
      {name === "shield" ? (
        <g {...common}>
          <path d="M32 6 L54 14 V30 C54 44 44 54 32 58 C20 54 10 44 10 30 V14 Z" {...ic(f, at)} />
          <path d="M22 32 L30 40 L44 24" stroke={C.red} {...ic(f, at + 10)} />
        </g>
      ) : null}
      {name === "people" ? (
        <g {...common}>
          <circle cx="22" cy="20" r="8" {...ic(f, at)} />
          <circle cx="44" cy="20" r="8" {...ic(f, at + 3)} />
          <path d="M8 52 C8 38 36 38 36 52 M30 52 C30 38 58 38 58 52" {...ic(f, at + 6)} />
        </g>
      ) : null}
    </svg>
  );
};

/** Arrow that draws from left to right, for flow diagrams. */
export const FlowArrow: React.FC<{ w: number; at: number; color?: string }> = ({ w, at, color = C.ink }) => {
  const f = useCurrentFrame();
  const p = ease(f, at, at + 14);
  return (
    <svg width={w} height={30} style={{ overflow: "visible" }}>
      <line x1={0} y1={15} x2={(w - 14) * p} y2={15} stroke={color} strokeWidth={4} />
      {p > 0.95 ? <path d={`M${w - 16} 4 L${w} 15 L${w - 16} 26`} fill="none" stroke={color} strokeWidth={4} /> : null}
    </svg>
  );
};

/** A label in the mono style, used in diagrams. */
export const Mono: React.FC<{ children: React.ReactNode; size?: number; color?: string; style?: React.CSSProperties }> = ({ children, size = 18, color = C.g4, style }) => (
  <div style={{ fontFamily: F.mono, fontWeight: 500, letterSpacing: "0.14em", textTransform: "uppercase", fontSize: size, color, ...style }}>{children}</div>
);
