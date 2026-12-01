import { Composition } from "remotion";
import { Film, FILM_DURATION } from "./Film";
import { copy } from "./lib/copy";
import { W, H } from "./lib/brand";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="Aftermovie-Animatic"
      component={Film}
      durationInFrames={FILM_DURATION}
      fps={copy.fps}
      width={W}
      height={H}
      defaultProps={{ showBug: true, withScore: true }}
    />
  </>
);
