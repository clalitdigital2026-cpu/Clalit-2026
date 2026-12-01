import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { C, F, M, W } from "../lib/brand";
import { ease, lin } from "../lib/anim";
import content from "../content.json";

/* =========================================================================
   THE MOTION RULE (one language for the whole film)
   - Everything ENTERS by rising 36px through a mask, 14 frames, ease-out-expo.
   - Groups stagger by 4 frames, left-to-right / top-to-bottom (reading order).
   - Lines and icons DRAW ON; numbers and labels follow them.
   - Scenes change by a horizontal PUSH (new layout slides in from the right).
   ========================================================================= */

export const Rise: React.FC<{
  at: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
  dist?: number;
  dur?: number;
}> = ({ at, children, style, dist = 36, dur = 14 }) => {
  const f = useCurrentFrame();
  const p = ease(f, at, at + dur);
  return (
    <div style={{ overflow: "hidden", ...style }}>
      <div style={{ transform: `translateY(${(1 - p) * dist}px)`, opacity: lin(f, at, at + 4) }}>{children}</div>
    </div>
  );
};

/** Pop-in for tiles and cards: scale from 0.92 + fade, no bounce theatrics. */
export const Pop: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ at, children, style }) => {
  const f = useCurrentFrame();
  const p = ease(f, at, at + 14);
  return <div style={{ transform: `scale(${0.92 + 0.08 * p}) translateY(${(1 - p) * 24}px)`, opacity: p, ...style }}>{children}</div>;
};

/** Red bar that wipes in from the left. */
export const Bar: React.FC<{ at: number; w: number; h?: number; color?: string; style?: React.CSSProperties }> = ({
  at,
  w,
  h = 10,
  color = C.red,
  style,
}) => {
  const f = useCurrentFrame();
  return <div style={{ width: w, height: h, background: color, transform: `scaleX(${ease(f, at, at + 14)})`, transformOrigin: "left", ...style }} />;
};

/* ---------- typography ---------- */

export const T = {
  mega: { fontFamily: F.display, fontWeight: 900, fontStretch: "72%", lineHeight: 0.88, letterSpacing: "-0.005em" } as React.CSSProperties,
  head: { fontFamily: F.display, fontWeight: 850, fontStretch: "78%", lineHeight: 0.95 } as React.CSSProperties,
  body: { fontFamily: F.body, fontWeight: 500, lineHeight: 1.3 } as React.CSSProperties,
  label: { fontFamily: F.mono, fontWeight: 500, letterSpacing: "0.14em", textTransform: "uppercase" } as React.CSSProperties,
};

/* ---------- page frame: header strip with chapter progress ---------- */

export const Page: React.FC<{ chapter?: number; bg?: string; children: React.ReactNode }> = ({ chapter = 0, bg = C.paper, children }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: bg }}>
      <AbsoluteFill
        style={{
          backgroundImage: `radial-gradient(${C.g2} 1.6px, transparent 1.6px)`,
          backgroundSize: "40px 40px",
          backgroundPosition: `${-f * 0.5}px 0`,
          opacity: 0.7,
        }}
      />
      {children}
      <Header chapter={chapter} />
    </AbsoluteFill>
  );
};

const Header: React.FC<{ chapter: number }> = ({ chapter }) => (
  <div style={{ position: "absolute", left: M, right: M, top: 44, display: "flex", alignItems: "center", gap: 28 }}>
    <div style={{ ...T.label, fontSize: 18, color: C.ink, whiteSpace: "nowrap" }}>
      Israel Hayom Summit 2026 <span style={{ color: C.red }}>·</span> New York
    </div>
    <div style={{ flex: 1, display: "flex", gap: 8 }}>
      {content.chapters.map((c, i) => (
        <div key={c.n} style={{ flex: i + 1 === chapter ? 3 : 1, display: "flex", flexDirection: "column", gap: 6, minWidth: 0 }}>
          <div style={{ height: 5, background: i + 1 === chapter ? C.red : i + 1 < chapter ? C.ink : C.g2 }} />
          <div style={{ ...T.label, fontSize: 15, color: i + 1 === chapter ? C.red : C.g3, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            {i + 1 === chapter ? `${c.n} ${c.title}` : c.n}
          </div>
        </div>
      ))}
    </div>
  </div>
);

/** Big chapter opener used at the top-left of every chapter. */
export const ChapterHead: React.FC<{ n: string; title: string; at?: number; x?: number; y?: number; size?: number }> = ({
  n,
  title,
  at = 0,
  x = M,
  y = 150,
  size = 96,
}) => (
  <div style={{ position: "absolute", left: x, top: y, display: "flex", alignItems: "flex-start", gap: 26 }}>
    <Rise at={at}>
      <div style={{ ...T.mega, fontSize: size * 1.25, color: C.red }}>{n}</div>
    </Rise>
    <div style={{ display: "flex", flexDirection: "column", gap: 10, paddingTop: 8 }}>
      <Rise at={at + 4}>
        <div style={{ ...T.label, fontSize: 20, color: C.g4 }}>Chapter {n}</div>
      </Rise>
      <Rise at={at + 6}>
        <div style={{ ...T.head, fontSize: size * 0.62, color: C.ink, textTransform: "uppercase", maxWidth: 1100 }}>{title}</div>
      </Rise>
    </div>
  </div>
);

/* ---------- speaker card (photo slot shows a designed placeholder until footage arrives) ---------- */

export const Speaker: React.FC<{
  at: number;
  name: string;
  role?: string;
  photo?: string;
  verify?: boolean;
  size?: number;
  tint?: string;
}> = ({ at, name, role, photo, verify, size = 220, tint = C.g1 }) => {
  const f = useCurrentFrame();
  const ring = ease(f, at + 4, at + 24);
  const r = size / 2 - 6;
  const circ = 2 * Math.PI * r;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
      <Pop at={at}>
        <div style={{ position: "relative", width: size, height: size }}>
          <div style={{ position: "absolute", inset: 12, borderRadius: "50%", overflow: "hidden", background: tint }}>
            {photo ? (
              <Img src={staticFile(photo)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            ) : (
              <svg viewBox="0 0 100 100" width="100%" height="100%">
                <circle cx="50" cy="40" r="17" fill={C.g2} />
                <path d="M18 92 C22 66 38 60 50 60 C62 60 78 66 82 92 Z" fill={C.g2} />
              </svg>
            )}
          </div>
          <svg width={size} height={size} style={{ position: "absolute", inset: 0, transform: "rotate(-90deg)" }}>
            <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={C.red} strokeWidth={6} strokeDasharray={circ} strokeDashoffset={circ * (1 - ring)} />
          </svg>
          {!photo ? (
            <div style={{ position: "absolute", left: "50%", bottom: -6, transform: "translateX(-50%)", ...T.label, fontSize: 11, background: C.ink, color: C.white, padding: "4px 8px", whiteSpace: "nowrap" }}>
              Photo to come
            </div>
          ) : null}
        </div>
      </Pop>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <Rise at={at + 6}>
          <div style={{ ...T.head, fontSize: size * 0.24, color: C.ink, textTransform: "uppercase" }}>{name}</div>
        </Rise>
        {role ? (
          <Rise at={at + 9}>
            <div style={{ ...T.body, fontSize: size * 0.12, color: C.g4 }}>
              {role}
              {verify ? <span style={{ color: C.red }}> ·verify</span> : null}
            </div>
          </Rise>
        ) : null}
      </div>
    </div>
  );
};

/* ---------- photo card: hard-edged editorial frame with red offset block ---------- */

export const PhotoCard: React.FC<{
  at: number;
  src: string;
  w: number;
  h: number;
  pos?: string;
  caption?: string;
  offset?: "br" | "tl" | "none";
  drift?: number;
}> = ({ at, src, w, h, pos = "50% 50%", caption, offset = "br", drift = 0.06 }) => {
  const f = useCurrentFrame();
  const p = ease(f, at, at + 18);
  const block = ease(f, at + 6, at + 22);
  const zoom = 1.04 + drift * lin(f, at, at + 300);
  return (
    <div style={{ position: "relative", width: w, height: h + (caption ? 44 : 0) }}>
      {offset !== "none" ? (
        <div
          style={{
            position: "absolute",
            width: w,
            height: h,
            background: C.red,
            left: offset === "br" ? 18 * block : -18 * block,
            top: offset === "br" ? 18 * block : -18 * block,
            opacity: block,
          }}
        />
      ) : null}
      <div style={{ position: "absolute", width: w, height: h, overflow: "hidden", clipPath: `inset(0 ${(1 - p) * 100}% 0 0)`, background: C.g1 }}>
        <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, transform: `scale(${zoom})` }} />
      </div>
      {caption ? (
        <div style={{ position: "absolute", top: h + 14, left: 0, ...T.label, fontSize: 14, color: C.g4, opacity: lin(f, at + 14, at + 22) }}>{caption}</div>
      ) : null}
    </div>
  );
};

/** Small info chip: icon + text. */
export const Chip: React.FC<{ at: number; icon?: React.ReactNode; text: string; dark?: boolean; size?: number }> = ({ at, icon, text, dark, size = 26 }) => (
  <Pop at={at}>
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 14,
        padding: "14px 22px",
        background: dark ? C.ink : C.white,
        border: dark ? "none" : `2px solid ${C.ink}`,
        color: dark ? C.white : C.ink,
        ...T.body,
        fontWeight: 600,
        fontSize: size,
        whiteSpace: "nowrap",
      }}
    >
      {icon}
      {text}
    </div>
  </Pop>
);

export const Note: React.FC<{ text: string; at?: number }> = ({ text, at = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", right: M, bottom: 44, ...T.label, fontSize: 14, color: C.g3, opacity: lin(f, at, at + 10) }}>{text}</div>
  );
};

export const fullW = W - M * 2;
