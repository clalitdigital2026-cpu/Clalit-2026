import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { C, M } from "../lib/brand";
import { ease, lin } from "../lib/anim";
import content from "../content.json";
import { ChapterHead, Page, PhotoCard, Rise, T } from "../system/Kit";
import { Mono } from "../system/Extras";

const HU = content.human;
const PP = content.people;
const WARM_BLOCK = "#D9C2A7";

/** Slow cross-fade (this chapter does not push; it breathes). */
const Soft: React.FC<{ children: React.ReactNode; inLen?: number; outLen?: number }> = ({ children, inLen = 18, outLen = 18 }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const o = lin(f, 0, inLen) * lin(f, durationInFrames - outLen, durationInFrames, 1, 0);
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};

const Steps: React.FC<{ steps: string[]; at: number; gap: number }> = ({ steps, at, gap }) => {
  const f = useCurrentFrame();
  const lineH = ease(f, at, at + gap * (steps.length - 1) + 10) * (steps.length - 1) * 86;
  return (
    <div style={{ position: "relative", paddingLeft: 50, display: "flex", flexDirection: "column", gap: 40 }}>
      <div style={{ position: "absolute", left: 13, top: 22, width: 4, height: lineH, background: C.ink }} />
      {steps.map((s, i) => {
        const p = ease(f, at + i * gap, at + i * gap + 14);
        const last = i === steps.length - 1;
        return (
          <div key={s} style={{ position: "relative", height: 46, display: "flex", alignItems: "center" }}>
            <div style={{ position: "absolute", left: -50, top: 9, width: 30, height: 30, borderRadius: "50%", background: last ? C.red : C.warm, border: `4px solid ${last ? C.red : C.ink}`, transform: `scale(${p})` }} />
            <div style={{ ...T.body, fontWeight: 600, fontSize: 34, color: C.ink, opacity: p, transform: `translateX(${(1 - p) * 20}px)` }}>{s}</div>
          </div>
        );
      })}
    </div>
  );
};

const Rozenblit: React.FC = () => {
  const P = PP.rozenblit;
  const R = HU.rozenblit;
  return (
    <AbsoluteFill>
      <ChapterHead n="04" title={content.chapters[3].title} at={2} size={70} />
      <div style={{ position: "absolute", left: M, top: 330 }}>
        <PhotoCard at={14} src={P.photo} w={500} h={560} pos="50% 30%" block={WARM_BLOCK} drift={0.04} />
      </div>
      <div style={{ position: "absolute", left: 720, top: 330, display: "flex", flexDirection: "column", gap: 14 }}>
        <Rise at={24}>
          <Mono size={18} color={C.red}>{R.kicker}</Mono>
        </Rise>
        <Rise at={28}>
          <div style={{ ...T.mega, fontSize: 96, color: C.ink, textTransform: "uppercase" }}>{P.name}</div>
        </Rise>
        <Rise at={32}>
          <div style={{ ...T.body, fontSize: 26, color: C.g4, marginBottom: 26 }}>{P.role}</div>
        </Rise>
        <Steps steps={R.steps} at={50} gap={30} />
        <Rise at={185} style={{ marginTop: 34 }}>
          <div style={{ ...T.body, fontSize: 28, color: C.ink, maxWidth: 980, borderTop: `3px solid ${C.ink}`, paddingTop: 16 }}>{R.line}</div>
        </Rise>
      </div>
    </AbsoluteFill>
  );
};

const Buzaglo: React.FC = () => {
  const P = PP.buzaglo;
  const B = HU.buzaglo;
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: M, top: 230 }}>
        <PhotoCard at={4} src={P.photo} w={500} h={600} pos="50% 30%" block={WARM_BLOCK} drift={0.03} />
      </div>
      <div style={{ position: "absolute", left: 720, top: 330, display: "flex", flexDirection: "column", gap: 34, maxWidth: 1060 }}>
        <Rise at={14}>
          <div style={{ ...T.mega, fontSize: 96, color: C.ink, textTransform: "uppercase" }}>{P.name}</div>
        </Rise>
        <div style={{ ...T.body, fontWeight: 500, fontSize: 44, lineHeight: 1.25, color: C.ink, opacity: lin(f, 30, 50) }}>{B.line1}</div>
        <div style={{ ...T.body, fontWeight: 600, fontSize: 44, lineHeight: 1.25, color: C.ink, opacity: lin(f, 75, 95) }}>{B.line2}</div>
      </div>
    </AbsoluteFill>
  );
};

const Closing: React.FC = () => {
  const f = useCurrentFrame();
  const u = ease(f, 40, 60);
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", gap: 4 }}>
      <div style={{ ...T.mega, fontSize: 110, color: C.ink, opacity: lin(f, 4, 20) }}>{HU.closing1.toUpperCase()}</div>
      <div style={{ ...T.mega, fontSize: 110, color: C.ink, opacity: lin(f, 20, 36), position: "relative" }}>
        {HU.closing2.toUpperCase()}
        <div style={{ position: "absolute", left: 0, right: 0, bottom: -18, height: 10, background: C.red, transform: `scaleX(${u})`, transformOrigin: "left" }} />
      </div>
    </AbsoluteFill>
  );
};

export const Human: React.FC = () => (
  <Page chapter={4} bg={C.warm}>
    <Sequence durationInFrames={250} name="Omri Rozenblit">
      <Soft inLen={1}>
        <Rozenblit />
      </Soft>
    </Sequence>
    <Sequence from={238} durationInFrames={180} name="Adi Buzaglo">
      <Soft>
        <Buzaglo />
      </Soft>
    </Sequence>
    <Sequence from={406} name="Behind every headline">
      <Soft outLen={1}>
        <Closing />
      </Soft>
    </Sequence>
  </Page>
);
