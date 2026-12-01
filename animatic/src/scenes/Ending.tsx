import React from "react";
import { AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C, M, W } from "../lib/brand";
import { ease, inOut, lin } from "../lib/anim";
import content from "../content.json";
import { Bar, Page, Pop, Rise, T, fullW } from "../system/Kit";
import { Face, Mono } from "../system/Extras";

const PP = content.people as Record<string, { name: string; photo: string }>;
const FACES: string[][] = [["adelson"], ["barnea", "greenblatt", "ortagus"], ["levy"], ["rozenblit", "buzaglo"], ["strauss", "kaploun", "mark", "holtz"]];
const initials = (n: string) => (n.includes("Barnea") ? "DB" : n.includes("Levy") ? "BL" : "");

const Recap: React.FC = () => {
  const tw = (fullW - 4 * 20) / 5;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: M, top: 150 }}>
        <Rise at={2}>
          <Mono size={20} color={C.red}>Recap</Mono>
        </Rise>
        <Rise at={6}>
          <div style={{ ...T.mega, fontSize: 96, color: C.ink, marginTop: 8 }}>ONE DAY IN NEW YORK</div>
        </Rise>
      </div>
      <div style={{ position: "absolute", left: M, top: 400, display: "flex", gap: 20 }}>
        {content.chapters.map((c, i) => (
          <Pop key={c.n} at={18 + i * 15}>
            <div style={{ width: tw, height: 520, border: `3px solid ${C.ink}`, background: i === 3 ? C.warm : C.white, display: "flex", flexDirection: "column" }}>
              <div style={{ height: 10, background: C.red }} />
              <div style={{ padding: "22px 22px", display: "flex", flexDirection: "column", gap: 14, flex: 1 }}>
                <div style={{ ...T.mega, fontSize: 84, color: C.red }}>{c.n}</div>
                <div style={{ ...T.head, fontSize: 34, textTransform: "uppercase" }}>{c.title}</div>
                <div style={{ ...T.body, fontSize: 22, color: C.g4 }}>{c.recap}</div>
                <div style={{ flex: 1 }} />
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {FACES[i].map((k, j) => (
                    <Face key={k} src={PP[k].photo || undefined} initials={initials(PP[k].name)} size={62} at={26 + i * 15 + j * 3} ring={C.ink} />
                  ))}
                </div>
              </div>
            </div>
          </Pop>
        ))}
      </div>
    </AbsoluteFill>
  );
};

const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  const block = ease(f, 0, 18, 0, 1, inOut);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", gap: 50 }}>
      <div style={{ width: 760, height: 470, background: C.ink, clipPath: `inset(0 ${(1 - block) * 100}% 0 0)`, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Img src={staticFile("summit2026_logo_white.svg")} style={{ width: 560, opacity: lin(f, 10, 22), transform: `scale(${0.96 + 0.04 * ease(f, 10, 30)})` }} />
      </div>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
        <Rise at={24}>
          <div style={{ ...T.mega, fontSize: 104, color: C.ink }}>{content.ending.statement}</div>
        </Rise>
        <Bar at={34} w={180} />
        <Rise at={38}>
          <Mono size={24} color={C.ink}>{content.ending.dateline}</Mono>
        </Rise>
      </div>
    </AbsoluteFill>
  );
};

export const Ending: React.FC = () => {
  const f = useCurrentFrame();
  const p = ease(f, 150, 165, 0, 1, inOut);
  return (
    <Page chapter={6}>
      {p < 1 ? (
        <AbsoluteFill style={{ transform: `translateX(${-W * p}px)` }}>
          <Recap />
        </AbsoluteFill>
      ) : null}
      {p > 0 ? (
        <AbsoluteFill style={{ transform: `translateX(${W * (1 - p)}px)` }}>
          <Sequence from={150} layout="none">
            <EndCard />
          </Sequence>
        </AbsoluteFill>
      ) : null}
    </Page>
  );
};
