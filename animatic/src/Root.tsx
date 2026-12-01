import { Composition } from "remotion";
import { Sample, SAMPLE_DURATION } from "./Sample";
import { FPS, H, W } from "./lib/brand";

export const RemotionRoot: React.FC = () => (
  <Composition id="Direction-Sample" component={Sample} durationInFrames={SAMPLE_DURATION} fps={FPS} width={W} height={H} defaultProps={{ withMusic: true }} />
);
