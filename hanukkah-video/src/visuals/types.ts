import {prog, easeOut} from '../lib/anim';
import {OUTRO} from '../timeline';

export type VisualProps = {f: number; d: number};

/** returns helpers mapping normalised story time (0..1) to frames */
export const timeline = (f: number, d: number, start = 18) => {
  const k = d - OUTRO - start;
  const at = (x: number) => start + x * k;
  const P = (a: number, b: number, ease: (t: number) => number = easeOut) => prog(f, at(a), at(b), ease);
  return {at, P, k};
};

export const svgProps = (w: number, h: number) => ({
  viewBox: `0 0 ${w} ${h}`,
  width: '100%',
  height: '100%',
  style: {overflow: 'visible' as const},
});
