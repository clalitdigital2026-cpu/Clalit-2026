import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { slide } from "@remotion/transitions/slide";
import { fade } from "@remotion/transitions/fade";
import { FontGate } from "./Fonts";
import { inOut } from "./lib/anim";
import { SCENES, PUSH, starts } from "./timeline";
import { Opening } from "./scenes/Opening";
import { Alliance } from "./scenes/Alliance";
import { Security } from "./scenes/Security";
import { Tech } from "./scenes/Tech";
import { Human } from "./scenes/Human";
import { Business } from "./scenes/Business";
import { Ending } from "./scenes/Ending";

/** Soundtrack: news-style track; the synthesized temp track stays as film_music.wav. */
export const MUSIC_FILE: string = "news_theme.mp3";

const COMP: Record<string, React.FC> = { opening: Opening, alliance: Alliance, security: Security, tech: Tech, human: Human, business: Business, ending: Ending };
// Into and out of the human-stories chapter the film fades instead of pushing.
const SOFT = new Set(["human", "business"]);

/** Music sits under the graphics and drops further during the human-stories chapter. */
const musicVolume = (f: number) => {
  const a = starts.human;
  const b = starts.business;
  return interpolate(f, [a - 10, a + 20, b - 20, b + 10], [0.62, 0.36, 0.36, 0.62], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
};

export const Film: React.FC<{ withMusic: boolean }> = ({ withMusic }) => (
  <FontGate>
    <AbsoluteFill style={{ background: "#fff" }}>
      <TransitionSeries>
        {SCENES.flatMap((s, i) => {
          const Comp = COMP[s.id];
          const seq = (
            <TransitionSeries.Sequence key={s.id} durationInFrames={s.dur} name={s.id}>
              <Comp />
            </TransitionSeries.Sequence>
          );
          if (i === 0) return [seq];
          const soft = SOFT.has(s.id);
          return [
            <TransitionSeries.Transition
              key={`t-${s.id}`}
              presentation={soft ? fade() : slide({ direction: "from-right" })}
              timing={linearTiming({ durationInFrames: PUSH, easing: inOut })}
            />,
            seq,
          ];
        })}
      </TransitionSeries>
      {withMusic ? <Audio src={staticFile(MUSIC_FILE)} volume={musicVolume} /> : null}
      {withMusic && MUSIC_FILE !== "film_music.wav" ? <Audio src={staticFile("film_sfx.wav")} volume={0.7} /> : null}
    </AbsoluteFill>
  </FontGate>
);
