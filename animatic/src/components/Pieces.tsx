import React from "react";
import { AbsoluteFill, Img, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { C, F, H, W } from "../lib/brand";
import { ease, lin } from "../lib/anim";

/* ---------- photos ---------- */

type Move = { s: number; x: number; y: number };

/** Still photo with a continuous camera move (push / pull / lateral). */
export const Photo: React.FC<{
  src: string;
  from: Move;
  to: Move;
  fit?: "cover" | "contain";
  grade?: string;
  style?: React.CSSProperties;
}> = ({ src, from, to, fit = "cover", grade, style }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const t = ease(f, 0, durationInFrames, 0, 1, (x) => x * (2 - x));
  const s = from.s + (to.s - from.s) * t;
  const x = from.x + (to.x - from.x) * t;
  const y = from.y + (to.y - from.y) * t;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: C.void, ...style }}>
      <Img
        src={staticFile(src)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: fit,
          transform: `translate(${x}px, ${y}px) scale(${s})`,
          filter: grade ?? "contrast(1.08) saturate(0.9) brightness(0.92)",
        }}
      />
    </AbsoluteFill>
  );
};

/** Portrait photo inside 16:9: blurred, darkened fill behind a sharp centred plate. */
export const PortraitPlate: React.FC<{ src: string; push?: number }> = ({ src, push = 0.08 }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const s = 1 + push * (f / durationInFrames);
  return (
    <AbsoluteFill style={{ background: C.void, overflow: "hidden" }}>
      <Img
        src={staticFile(src)}
        style={{
          position: "absolute",
          inset: -80,
          width: W + 160,
          height: H + 160,
          objectFit: "cover",
          filter: "blur(38px) brightness(0.35) saturate(0.8)",
          transform: `scale(${1.1 + push * 0.5 * (f / durationInFrames)}) translateX(${-f * 0.4}px)`,
        }}
      />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
        <Img
          src={staticFile(src)}
          style={{
            height: H * 0.94,
            transform: `scale(${s})`,
            boxShadow: "0 40px 120px rgba(0,0,0,0.7)",
            filter: "contrast(1.08) saturate(0.95)",
          }}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/**
 * 2.5D parallax on a single still: a back layer (top of frame) and a front layer
 * (bottom of frame, feathered) move at different rates.
 */
export const ParallaxStill: React.FC<{ src: string; split?: number; strength?: number }> = ({
  src,
  split = 0.58,
  strength = 1,
}) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const t = f / durationInFrames;
  const back = { s: 1.06 + 0.05 * t * strength, x: -30 * t * strength };
  const front = { s: 1.1 + 0.14 * t * strength, x: -90 * t * strength };
  const img = (m: { s: number; x: number }, extra: React.CSSProperties) => (
    <Img
      src={staticFile(src)}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        objectFit: "cover",
        transform: `translateX(${m.x}px) scale(${m.s})`,
        transformOrigin: "50% 100%",
        filter: "contrast(1.08) saturate(0.92)",
        ...extra,
      }}
    />
  );
  const pct = split * 100;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: C.void }}>
      {img(back, { filter: "contrast(1.05) saturate(0.85) brightness(0.85) blur(0.6px)" })}
      {img(front, {
        WebkitMaskImage: `linear-gradient(to bottom, transparent ${pct - 6}%, black ${pct + 4}%)`,
        maskImage: `linear-gradient(to bottom, transparent ${pct - 6}%, black ${pct + 4}%)`,
      })}
    </AbsoluteFill>
  );
};

/* ---------- placeholder slate for footage that has not been supplied ---------- */

export const Slate: React.FC<{
  name: string;
  need: string;
  scene: string;
  calm?: boolean;
  inset?: boolean;
}> = ({ name, need, scene, calm, inset }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const accent = calm ? C.g4 : C.red;
  const o = lin(f, 0, calm ? 12 : 3, 0, 1) * lin(f, durationInFrames - (calm ? 12 : 2), durationInFrames, 1, 0);
  const push = 1 + (calm ? 0.02 : 0.05) * (f / durationInFrames);
  const bracket = (pos: React.CSSProperties, rot: number) => (
    <div
      style={{
        position: "absolute",
        width: 54,
        height: 54,
        borderTop: `3px solid ${accent}`,
        borderLeft: `3px solid ${accent}`,
        transform: `rotate(${rot}deg)`,
        ...pos,
      }}
    />
  );
  const box: React.CSSProperties = inset
    ? { position: "absolute", right: 90, bottom: 90, width: 760, height: 428 }
    : { position: "absolute", inset: 0 };
  return (
    <div style={{ ...box, opacity: o, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `scale(${push})`,
          background: `repeating-linear-gradient(135deg, ${C.g1} 0 22px, #141417 22px 44px)`,
          backgroundPosition: `${f * (calm ? 0.3 : 1.2)}px 0`,
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 0%, rgba(0,0,0,0.75) 100%)`,
        }}
      />
      <div style={{ position: "absolute", inset: inset ? 20 : 48 }}>
        {bracket({ left: 0, top: 0 }, 0)}
        {bracket({ right: 0, top: 0 }, 90)}
        {bracket({ right: 0, bottom: 0 }, 180)}
        {bracket({ left: 0, bottom: 0 }, 270)}
      </div>
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", gap: inset ? 10 : 22, textAlign: "center" }}>
        <div style={{ fontFamily: F.mono, fontSize: inset ? 16 : 24, letterSpacing: "0.3em", color: accent }}>
          FOOTAGE PENDING
        </div>
        <div
          style={{
            fontFamily: F.display,
            fontWeight: calm ? 600 : 900,
            fontStretch: calm ? "90%" : "70%",
            fontSize: inset ? 58 : 110,
            lineHeight: 0.95,
            color: C.paper,
            textTransform: "uppercase",
            maxWidth: inset ? 680 : 1500,
          }}
        >
          {name}
        </div>
        <div style={{ fontFamily: F.mono, fontSize: inset ? 15 : 22, color: C.g4, maxWidth: inset ? 640 : 1200 }}>
          {need}
        </div>
      </AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: inset ? 34 : 80,
          bottom: inset ? 30 : 76,
          fontFamily: F.mono,
          fontSize: inset ? 12 : 16,
          color: C.g3,
          letterSpacing: "0.12em",
        }}
      >
        {scene}
      </div>
      {inset ? <div style={{ position: "absolute", inset: 0, border: `1px solid ${C.g2}` }} /> : null}
    </div>
  );
};

/* ---------- lower third ---------- */

export const LowerThird: React.FC<{ name: string; role?: string; verify?: boolean; calm?: boolean }> = ({
  name,
  role,
  verify,
  calm,
}) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const bar = ease(f, 0, 12);
  const txt = ease(f, 6, 20);
  const out = lin(f, durationInFrames - 8, durationInFrames, 1, 0);
  return (
    <div style={{ position: "absolute", left: 120, bottom: 130, opacity: out }}>
      <div style={{ width: 8, height: 112, background: calm ? C.paper : C.red, position: "absolute", left: -28, top: 0, transform: `scaleY(${bar})`, transformOrigin: "top" }} />
      <div style={{ overflow: "hidden" }}>
        <div
          style={{
            fontFamily: F.display,
            fontWeight: 800,
            fontStretch: "75%",
            fontSize: 64,
            color: C.white,
            textTransform: "uppercase",
            transform: `translateY(${(1 - txt) * 100}%)`,
            lineHeight: 1.05,
          }}
        >
          {name}
        </div>
      </div>
      {role ? (
        <div style={{ overflow: "hidden" }}>
          <div style={{ fontFamily: F.mono, fontSize: 24, color: C.paper, opacity: 0.85, transform: `translateY(${(1 - ease(f, 10, 24)) * 100}%)`, marginTop: 6 }}>
            {role}
            {verify ? <span style={{ color: C.g4 }}>{"  "}[verify title]</span> : null}
          </div>
        </div>
      ) : null}
    </div>
  );
};

/* ---------- small utilities ---------- */

export const Tag: React.FC<{ text: string; corner?: "tr" | "tl" }> = ({ text, corner = "tr" }) => (
  <div
    style={{
      position: "absolute",
      top: 60,
      [corner === "tr" ? "right" : "left"]: 70,
      fontFamily: F.mono,
      fontSize: 18,
      letterSpacing: "0.25em",
      color: C.paper,
      opacity: 0.7,
      border: `1px solid ${C.g3}`,
      padding: "6px 12px",
    }}
  >
    {text}
  </div>
);

export const RedLine: React.FC<{ y: number; from: number; to: number; thickness?: number; glow?: boolean }> = ({
  y,
  from,
  to,
  thickness = 3,
  glow = true,
}) => {
  const f = useCurrentFrame();
  const p = ease(f, from, to);
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: y - thickness / 2,
        height: thickness,
        width: W,
        background: C.red,
        transform: `scaleX(${p})`,
        transformOrigin: "left",
        boxShadow: glow ? `0 0 24px ${C.red}, 0 0 80px rgba(237,28,36,0.5)` : undefined,
      }}
    />
  );
};

export const Flash: React.FC<{ at: number; len?: number; color?: string }> = ({ at, len = 6, color = "#fff" }) => {
  const f = useCurrentFrame();
  const o = lin(f, at, at + 1, 0, 1) * lin(f, at + 1, at + len, 1, 0);
  return o > 0 ? <AbsoluteFill style={{ background: color, opacity: o, mixBlendMode: "screen" }} /> : null;
};

export const Fade: React.FC<{ inLen?: number; outLen?: number; children: React.ReactNode }> = ({ inLen = 0, outLen = 0, children }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const o = (inLen ? lin(f, 0, inLen, 0, 1) : 1) * (outLen ? lin(f, durationInFrames - outLen, durationInFrames, 1, 0) : 1);
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};

/** Film grain + vignette applied over the whole film. */
export const Grain: React.FC = () => {
  const f = useCurrentFrame();
  const seed = Math.floor(random(`g${f}`) * 1000);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={W} height={H} style={{ position: "absolute", opacity: 0.07, mixBlendMode: "overlay" }}>
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={seed} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain)" />
      </svg>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)" }} />
    </AbsoluteFill>
  );
};

/** Burned-in animatic marker: scene name + timecode, bottom-right. */
export const AnimaticBug: React.FC<{ label: string }> = ({ label }) => {
  const f = useCurrentFrame();
  const s = Math.floor(f / 25);
  const fr = f % 25;
  const tc = `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}:${String(fr).padStart(2, "0")}`;
  return (
    <div style={{ position: "absolute", right: 28, bottom: 22, fontFamily: F.mono, fontSize: 16, color: "rgba(255,255,255,0.45)", letterSpacing: "0.08em" }}>
      ANIMATIC v1 · {label} · {tc}
    </div>
  );
};
