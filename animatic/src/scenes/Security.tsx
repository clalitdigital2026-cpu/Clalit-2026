import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { geoMercator, geoPath } from "d3-geo";
import { C, M, W } from "../lib/brand";
import { ease, inOut } from "../lib/anim";
import content from "../content.json";
import { ChapterHead, Note, Page, Rise, Speaker, T } from "../system/Kit";
import { Cell, Face, Mono } from "../system/Extras";
import { countries, ISO } from "../graphics/geo";

const S = content.security;
const PP = content.people as Record<string, { name: string; role: string; photo: string }>;

/* ---------- Part A: the map explains where the issues are ---------- */

const MW = 960;
const MH = 760;
const proj = geoMercator()
  .center([46, 30.8])
  .scale(1850)
  .translate([MW / 2, MH / 2]);
const path = geoPath(proj);
const HORMUZ: [number, number] = [56.4, 26.4];
const TEHRAN: [number, number] = [51.39, 35.69];
const BEIRUT: [number, number] = [35.5, 33.9];
const JLM: [number, number] = [35.21, 31.77];

const Callout: React.FC<{ at: number; x: number; y: number; ax: number; ay: number; title: string; line: string; red?: boolean; w?: number }> = ({
  at,
  x,
  y,
  ax,
  ay,
  title,
  line,
  red,
  w = 330,
}) => {
  const f = useCurrentFrame();
  const p = ease(f, at, at + 14);
  return (
    <>
      <svg width={MW} height={MH} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <line x1={ax} y1={ay} x2={ax + (x - ax) * p} y2={ay + (y - ay) * p} stroke={C.ink} strokeWidth={2} />
        <circle cx={ax} cy={ay} r={7 * p} fill={red ? C.red : C.ink} />
      </svg>
      <div style={{ position: "absolute", left: x, top: y - 20, width: w, opacity: p, transform: `translateY(${(1 - p) * 16}px)`, background: C.white, border: `2px solid ${C.ink}`, padding: "12px 16px" }}>
        <div style={{ ...T.head, fontSize: 30, color: red ? C.red : C.ink }}>{title}</div>
        <div style={{ ...T.body, fontSize: 21, color: C.ink, marginTop: 4 }}>{line}</div>
      </div>
    </>
  );
};

const RegionMap: React.FC = () => {
  const f = useCurrentFrame();
  const draw = ease(f, 10, 40);
  const ir = ease(f, 70, 82);
  const lb = ease(f, 110, 122);
  const il = ease(f, 50, 62);
  const blk = ease(f, 150, 166);
  const h = proj(HORMUZ)!;
  const zoom = ease(f, 0, 240, 1, 1.05, inOut);
  return (
    <div style={{ position: "absolute", left: W - M - MW, top: 170, width: MW, height: MH, transform: `scale(${zoom})`, transformOrigin: "60% 50%" }}>
      <svg width={MW} height={MH} style={{ position: "absolute", inset: 0 }}>
        <rect width={MW} height={MH} fill={C.g1} />
        {countries.features.map((c) => {
          const id = String(c.id);
          const d = path(c);
          if (!d) return null;
          const isIR = id === ISO.iran;
          const isLB = id === ISO.lebanon;
          const isIL = id === ISO.israel;
          const fill = isIR ? `rgba(237,28,36,${0.9 * ir})` : isLB ? `rgba(17,17,17,${0.85 * lb})` : isIL ? `rgba(17,17,17,${il})` : C.g2;
          return <path key={id + c.properties.name} d={d} fill={fill} stroke={C.white} strokeWidth={1.5} opacity={draw} />;
        })}
        {/* Hormuz blockade marker */}
        <line x1={h[0] - 26} y1={h[1] - 34} x2={h[0] - 26 + 52 * blk} y2={h[1] - 34 + 68 * blk} stroke={C.red} strokeWidth={9} strokeDasharray="12 7" />
      </svg>
      <Mono size={15} color={C.ink} style={{ position: "absolute", left: proj(JLM)![0] - 112, top: proj(JLM)![1] - 10, opacity: il }}>
        Israel
      </Mono>
      <Callout at={78} x={proj(TEHRAN)![0] - 120} y={50} ax={proj(TEHRAN)![0]} ay={proj(TEHRAN)![1]} title={S.iran.title} line={S.iran.line} red />
      <Callout at={116} x={30} y={560} ax={proj(BEIRUT)![0]} ay={proj(BEIRUT)![1]} title={S.lebanon.title} line={S.lebanon.line} w={230} />
      <Callout at={160} x={h[0] - 420} y={MH - 120} ax={h[0]} ay={h[1]} title={S.hormuz.title} line={S.hormuz.line} red w={380} />
    </div>
  );
};

const PartA: React.FC = () => {
  const P = PP.barnea;
  return (
    <AbsoluteFill>
      <ChapterHead n="02" title={content.chapters[1].title} at={2} size={70} />
      <div style={{ position: "absolute", left: M, top: 330, width: 640, display: "flex", flexDirection: "column", gap: 34 }}>
        <Rise at={22}>
          <div style={{ ...T.mega, fontSize: 76, color: C.ink }}>{S.headline}</div>
        </Rise>
        <Speaker at={36} name={P.name} role={P.role} photo={P.photo || undefined} size={150} roleWidth={380} />
      </div>
      <RegionMap />
    </AbsoluteFill>
  );
};

/* ---------- Part B: who discussed what ---------- */

const PartB: React.FC = () => {
  const colW = 240;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: M, top: 150, display: "flex", flexDirection: "column", gap: 10 }}>
        <Rise at={4}>
          <Mono size={20} color={C.red}>{S.panelTitle}</Mono>
        </Rise>
        <Rise at={8}>
          <div style={{ ...T.mega, fontSize: 84, color: C.ink, textTransform: "uppercase" }}>{S.matrixHead}</div>
        </Rise>
      </div>
      <div style={{ position: "absolute", left: M, top: 360, right: M }}>
        <div style={{ display: "flex", borderBottom: `3px solid ${C.ink}`, paddingBottom: 12 }}>
          <div style={{ width: 720 }} />
          {S.topics.map((t, j) => (
            <Rise key={t} at={14 + j * 4} style={{ width: colW }}>
              <Mono size={18} color={C.ink} style={{ textAlign: "center" }}>{t}</Mono>
            </Rise>
          ))}
        </div>
        {S.rows.map((r, i) => {
          const P = PP[r.who];
          const rowAt = 22 + i * 8;
          return (
            <div key={r.who} style={{ display: "flex", alignItems: "center", height: 170, borderBottom: `2px solid ${C.g2}` }}>
              <div style={{ width: 720, display: "flex", alignItems: "center", gap: 24 }}>
                <Face src={P.photo || undefined} initials={P.name === PP.barnea.name ? "DB" : undefined} size={110} at={rowAt} />
                <div>
                  <Rise at={rowAt + 4}>
                    <div style={{ ...T.head, fontSize: 44, textTransform: "uppercase" }}>{P.name}</div>
                  </Rise>
                  <Rise at={rowAt + 7}>
                    <div style={{ ...T.body, fontSize: 21, color: C.g4, maxWidth: 560 }}>{P.role}</div>
                  </Rise>
                </div>
              </div>
              {r.on.map((on, j) => (
                <div key={j} style={{ width: colW, display: "flex", justifyContent: "center" }}>
                  <Cell on={on === 1} at={60 + j * 15 + i * 4} />
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/** Internal push between the two parts, same motion as the scene transitions. */
const Push: React.FC<{ at: number; children: [React.ReactNode, React.ReactNode] }> = ({ at, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, at, at + 15, 0, 1, inOut);
  return (
    <>
      {p < 1 ? <AbsoluteFill style={{ transform: `translateX(${-W * p}px)` }}>{children[0]}</AbsoluteFill> : null}
      {p > 0 ? <AbsoluteFill style={{ transform: `translateX(${W * (1 - p)}px)` }}>{children[1]}</AbsoluteFill> : null}
    </>
  );
};

export const Security: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Page chapter={2}>
      <Push at={235}>
        <PartA />
        <Sequence from={235} layout="none">
          <PartB />
        </Sequence>
      </Push>
      {f < 245 ? <Note text="Map: Natural Earth · Callouts summarise remarks reported by Israel Hayom" at={20} /> : null}
    </Page>
  );
};
