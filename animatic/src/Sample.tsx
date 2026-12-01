import React from "react";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { slide } from "@remotion/transitions/slide";
import { FontGate } from "./Fonts";
import { Opening } from "./scenes/Opening";
import { Tech } from "./scenes/Tech";
import { inOut } from "./lib/anim";

export const SAMPLE = { opening: 210, tech: 330, push: 15 };
export const SAMPLE_DURATION = SAMPLE.opening + SAMPLE.tech - SAMPLE.push;

/** Direction sample: Opening + Chapter 03. */
export const Sample: React.FC<{ withMusic: boolean }> = ({ withMusic }) => (
  <FontGate>
    <AbsoluteFill style={{ background: "#fff" }}>
      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={SAMPLE.opening} name="Opening">
          <Opening />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={slide({ direction: "from-right" })} timing={linearTiming({ durationInFrames: SAMPLE.push, easing: inOut })} />
        <TransitionSeries.Sequence durationInFrames={SAMPLE.tech} name="03 Technology & defense">
          <Tech />
        </TransitionSeries.Sequence>
      </TransitionSeries>
      {withMusic ? <Audio src={staticFile("sample_music.wav")} /> : null}
    </AbsoluteFill>
  </FontGate>
);
