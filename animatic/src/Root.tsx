import { Composition } from "remotion";
import { Film } from "./Film";
import { Sample, SAMPLE_DURATION } from "./Sample";
import { FILM_DURATION } from "./timeline";
import { FPS, H, W } from "./lib/brand";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Summit-Recap" component={Film} durationInFrames={FILM_DURATION} fps={FPS} width={W} height={H} defaultProps={{ withMusic: true }} />
    <Composition id="Direction-Sample" component={Sample} durationInFrames={SAMPLE_DURATION} fps={FPS} width={W} height={H} defaultProps={{ withMusic: true }} />
  </>
);
