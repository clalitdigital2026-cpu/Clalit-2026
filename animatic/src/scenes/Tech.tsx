import React from "react";
import { useCurrentFrame } from "remotion";
import { C, M } from "../lib/brand";
import { ease, lin } from "../lib/anim";
import content from "../content.json";
import { Bar, ChapterHead, Note, Page, Pop, Rise, Speaker, T, fullW } from "../system/Kit";
import { DIAGRAMS } from "../system/Diagrams";

const X = content.tech;
const ch = content.chapters[2];
const P = content.people.levy;

const Tile: React.FC<{ i: number; at: number; activeFrom: number; statAt: number }> = ({ i, at, activeFrom, statAt }) => {
  const f = useCurrentFrame();
  const tile = X.tiles[i];
  const D = DIAGRAMS[tile.id];
  const active = f >= activeFrom && f < activeFrom + 30;
  const a = active ? ease(f, activeFrom, activeFrom + 8) : 0;
  const w = (fullW - 3 * 28) / 4;
  return (
    <Pop at={at}>
      <div style={{ width: w, height: 420, background: C.white, border: `2px solid ${C.ink}`, position: "relative", display: "flex", flexDirection: "column" }}>
        <div style={{ height: 8 + 6 * a, background: a > 0 ? C.red : C.ink }} />
        <div style={{ height: 240, padding: "12px 18px 0", background: a > 0 ? C.redTint : C.g1 }}>
          <D t0={at + 8} />
        </div>
        {i === 0 ? <StatCard at={statAt} /> : null}
        <div style={{ padding: "20px 24px", display: "flex", flexDirection: "column", gap: 6 }}>
          <Rise at={at + 8}>
            <div style={{ ...T.mega, fontSize: 72, color: a > 0 ? C.red : C.ink }}>{tile.title}</div>
          </Rise>
          <Rise at={at + 11}>
            <div style={{ ...T.body, fontSize: 28, color: C.g4 }}>{tile.line}</div>
          </Rise>
        </div>
      </div>
    </Pop>
  );
};

/** Levy's own figure, shown as a stat over the Arrow tile and attributed on screen. */
const StatCard: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const s = X.stat;
  const p = ease(f, at, at + 12);
  const n = Math.round(ease(f, at + 4, at + 34, 0, s.value));
  if (p <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 8, height: 252, background: C.red, color: C.white, padding: "16px 22px", clipPath: `inset(${(1 - p) * 100}% 0 0 0)`, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
      <div style={{ ...T.mega, fontSize: 120, fontVariantNumeric: "tabular-nums" }}>
        {n}
        {s.suffix}
      </div>
      <div style={{ ...T.body, fontWeight: 600, fontSize: 24, lineHeight: 1.15 }}>{s.line}</div>
      <div style={{ ...T.label, fontSize: 12, opacity: lin(f, at + 20, at + 30, 0, 0.9) }}>{s.source}</div>
    </div>
  );
};

export const Tech: React.FC = () => (
  <Page chapter={3}>
    <ChapterHead n={ch.n} title={ch.title} at={2} size={84} />
    <div style={{ position: "absolute", right: M, top: 140 }}>
      <Speaker at={20} name={P.name} role={P.role} photo={P.photo || undefined} size={170} />
    </div>
    <div style={{ position: "absolute", left: M, top: 380, display: "flex", alignItems: "flex-end", gap: 30 }}>
      <Rise at={36}>
        <div style={{ ...T.mega, fontSize: 92, color: C.ink }}>{X.headline}</div>
      </Rise>
      <Rise at={42}>
        <div style={{ ...T.label, fontSize: 20, color: C.red, paddingBottom: 12 }}>{X.kicker} ↓</div>
      </Rise>
    </div>
    <div style={{ position: "absolute", left: M, top: 500, display: "flex", gap: 28 }}>
      {X.tiles.map((t, i) => (
        <Tile key={t.id} i={i} at={58 + i * 6} activeFrom={135 + i * 30} statAt={142} />
      ))}
    </div>
    <div style={{ position: "absolute", left: M, top: 958, display: "flex", alignItems: "center", gap: 20 }}>
      <Bar at={268} w={60} />
      <Rise at={270}>
        <div style={{ ...T.head, fontSize: 44, color: C.ink, textTransform: "uppercase" }}>{X.footer}</div>
      </Rise>
    </div>
    <Note text={X.note} at={70} />
  </Page>
);
