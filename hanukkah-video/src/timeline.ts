import {stories, Story, TransitionKey} from './data/stories';
import {FPS} from './theme';

/** content length of the opening (without the outgoing transition) */
export const INTRO_FRAMES = 225; // 7.5s
/** content length of the finale */
export const FINALE_FRAMES = 615; // 20.5s

/** frames at the start of every story where the light orb travels to the illustration */
export const ORB_IN = 24;
/** frames at the end of every story used to gather the illustration into a single orb */
export const OUTRO = 26;

/** transition lengths (0.5–1.2s). During a transition only the light orb is on screen,
 * the transition itself carries it into the next world. */
export const TRANSITION_FRAMES: Record<TransitionKey, number> = {
  'morph-spark': 30,
  'spot-drop': 26,
  dreidel: 32,
  'light-wave': 24,
  tunnel: 32,
  'zoom-through': 22,
  whip: 18,
  cube: 26,
  word: 36,
  burst: 20,
};

export const INTRO_TRANSITION: TransitionKey = 'burst';

const charCount = (s: Story) => s.text.join(' ').length + (s.extra?.length ?? 0) * 0.6 + s.title.length * 0.5;

/** on-screen time of a story (excluding transitions) */
export const storySeconds = (s: Story) => {
  if (s.seconds) return s.seconds;
  const base = 3.0 + charCount(s) / 15 + (s.gentle ? 1.2 : 0);
  return Math.min(13.5, Math.max(9, base));
};

export const storyFrames = (s: Story) => Math.round(storySeconds(s) * FPS);

export type Block = {
  kind: 'intro' | 'story' | 'finale';
  story?: Story;
  index: number;
  /** frames before content (incoming transition zone) */
  lead: number;
  /** content frames */
  body: number;
  /** frames after content (outgoing transition zone) */
  tail: number;
  transitionOut?: TransitionKey;
  /** absolute start of the sequence */
  start: number;
};

export const blocks = (): Block[] => {
  const out: Block[] = [];
  let prevT = 0;
  let cursor = 0;
  const push = (b: Omit<Block, 'start'>) => {
    out.push({...b, start: cursor});
    cursor += b.lead + b.body + b.tail - b.tail; // next starts where this tail starts (overlap = tail)
  };
  const tI = TRANSITION_FRAMES[INTRO_TRANSITION];
  push({kind: 'intro', index: -1, lead: 0, body: INTRO_FRAMES, tail: tI, transitionOut: INTRO_TRANSITION});
  prevT = tI;
  stories.forEach((s, i) => {
    const t = TRANSITION_FRAMES[s.transition];
    push({kind: 'story', story: s, index: i, lead: prevT, body: storyFrames(s), tail: t, transitionOut: s.transition});
    prevT = t;
  });
  push({kind: 'finale', index: 99, lead: prevT, body: FINALE_FRAMES, tail: 0});
  return out;
};

export const totalFrames = () => {
  const b = blocks();
  const last = b[b.length - 1];
  return last.start + last.lead + last.body;
};
