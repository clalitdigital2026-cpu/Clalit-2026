import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, Sequence, staticFile, useCurrentFrame } from "remotion";
import "@fontsource-variable/archivo/wdth.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import { C } from "./lib/brand";
import { copy } from "./lib/copy";
import { AnimaticBug, Grain } from "./components/Pieces";
import { S1, S2, S3, S4, S5, S6, S7, S8 } from "./scenes/Scenes";

const SCENES: Record<string, React.FC> = { s1: S1, s2: S2, s3: S3, s4: S4, s5: S5, s6: S6, s7: S7, s8: S8 };

export const FILM_DURATION = copy.scenes.reduce((m, s) => Math.max(m, s.start + s.dur), 0);

const Bug: React.FC = () => {
  const f = useCurrentFrame();
  const s = [...copy.scenes].reverse().find((x) => f >= x.start) ?? copy.scenes[0];
  return <AnimaticBug label={`SC${s.id.slice(1)} ${s.title.toUpperCase()}`} />;
};

export const Film: React.FC<{ showBug: boolean; withScore: boolean }> = ({ showBug, withScore }) => {
  const [handle] = useState(() => delayRender("Loading fonts"));
  useEffect(() => {
    Promise.all([
      document.fonts.load('900 100px "Archivo Variable"'),
      document.fonts.load('400 20px "IBM Plex Mono"'),
      document.fonts.load('500 20px "IBM Plex Mono"'),
    ])
      .then(() => document.fonts.ready)
      .then(() => continueRender(handle));
  }, [handle]);

  return (
    <AbsoluteFill style={{ background: C.void }}>
      {copy.scenes.map((s) => {
        const Comp = SCENES[s.id];
        return (
          <Sequence key={s.id} from={s.start} durationInFrames={s.dur} name={`${s.id.toUpperCase()} · ${s.title}`}>
            <Comp />
          </Sequence>
        );
      })}
      <Grain />
      {showBug ? <Bug /> : null}
      {withScore ? <Audio src={staticFile("temp_score.wav")} /> : null}
    </AbsoluteFill>
  );
};
