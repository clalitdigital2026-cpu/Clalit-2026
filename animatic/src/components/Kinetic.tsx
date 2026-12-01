import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { C, F } from "../lib/brand";
import { ease, inExpo, lin } from "../lib/anim";
import type { WordCue } from "../lib/copy";

/** A word that slams in: scale + blur settle, red bar wipe reveal, slow drift, quick exit. */
export const SlamWord: React.FC<{ cue: WordCue }> = ({ cue }) => {
  const f = useCurrentFrame();
  const { dur, size, red, pos = "center" } = cue;
  const scale = ease(f, 0, 9, 1.42, 1) * (1 + 0.05 * (f / dur));
  const blur = ease(f, 0, 7, 14, 0);
  const opacity = lin(f, 0, 2, 0, 1) * lin(f, dur - 5, dur, 1, 0);
  const exitY = ease(f, dur - 6, dur, 0, -40, inExpo);
  // red wipe bar: grows from left (0-5), retreats to the right (5-11)
  const barIn = ease(f, 0, 5, 0, 1);
  const barOut = ease(f, 5, 12, 0, 1);
  // text revealed behind the wipe
  const reveal = ease(f, 3, 10, 0, 100);
  const tracking = lin(f, 0, dur, 0.0, 0.025);

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: pos === "left" ? "flex-start" : "center",
        paddingLeft: pos === "left" ? 120 : 0,
        pointerEvents: "none",
      }}
    >
      <div style={{ position: "relative", transform: `translateY(${exitY}px)`, opacity }}>
        <div
          style={{
            fontFamily: F.display,
            fontWeight: 900,
            fontStretch: "64%",
            fontSize: size,
            lineHeight: 0.86,
            letterSpacing: `${tracking}em`,
            color: red ? C.red : C.white,
            transform: `scale(${scale})`,
            transformOrigin: pos === "left" ? "left center" : "center",
            filter: `blur(${blur}px)`,
            clipPath: `inset(0 ${100 - reveal}% 0 0)`,
            whiteSpace: "nowrap",
            textShadow: "0 12px 60px rgba(0,0,0,0.55)",
          }}
        >
          {cue.text}
        </div>
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: "8%",
            bottom: "8%",
            background: red ? C.white : C.red,
            transformOrigin: barOut > 0 ? "right" : "left",
            transform: `scaleX(${barOut > 0 ? 1 - barOut : barIn})`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

/** Quiet word for the human-story scene: fade, slow letter-spacing breath, no colour. */
export const SoftWord: React.FC<{ cue: WordCue }> = ({ cue }) => {
  const f = useCurrentFrame();
  const o = lin(f, 0, 14, 0, 1) * lin(f, cue.dur - 14, cue.dur, 1, 0);
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 150 }}>
      <div
        style={{
          fontFamily: F.display,
          fontWeight: 600,
          fontStretch: "90%",
          fontSize: cue.size * 0.7,
          letterSpacing: `${lin(f, 0, cue.dur, 0.28, 0.36)}em`,
          color: C.paper,
          opacity: o,
        }}
      >
        {cue.text}
      </div>
    </AbsoluteFill>
  );
};

export const Words: React.FC<{ list: WordCue[] }> = ({ list }) => (
  <>
    {list.map((w) => (
      <Sequence key={w.text + w.at} from={w.at} durationInFrames={w.dur} name={`Word: ${w.text}`} layout="none">
        {w.mode === "soft" ? <SoftWord cue={w} /> : <SlamWord cue={w} />}
      </Sequence>
    ))}
  </>
);

/** Extruded 3D type flying from deep space through the camera. */
export const FlyThroughWord: React.FC<{ text: string; dur: number }> = ({ text, dur }) => {
  const f = useCurrentFrame();
  const z = ease(f, 0, dur * 0.72, -2600, 0) + ease(f, dur * 0.8, dur, 0, 1100, inExpo);
  const rotY = ease(f, 0, dur * 0.72, -28, 0);
  const layers = 22;
  const o = lin(f, 0, 6, 0, 1) * lin(f, dur - 3, dur, 1, 0);
  return (
    <AbsoluteFill style={{ perspective: 1400, justifyContent: "center", alignItems: "center", opacity: o }}>
      <div style={{ transformStyle: "preserve-3d", transform: `translateZ(${z}px) rotateY(${rotY}deg)` }}>
        {Array.from({ length: layers }).map((_, i) => (
          <div
            key={i}
            style={{
              position: i === 0 ? "relative" : "absolute",
              inset: 0,
              fontFamily: F.display,
              fontWeight: 900,
              fontStretch: "64%",
              fontSize: 300,
              lineHeight: 0.86,
              whiteSpace: "nowrap",
              color: i === 0 ? C.white : i < 3 ? C.red : C.redDeep,
              opacity: i === 0 ? 1 : 1 - i / (layers * 1.15),
              transform: `translateZ(${-i * 4}px)`,
            }}
          >
            {text}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
