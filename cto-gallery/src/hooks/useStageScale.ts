import { useEffect, useState } from 'react';
import { pageSize, watchSize } from './device';

export const STAGE_W = 1920;
export const STAGE_H = 1080;

const calc = () => {
  const { w, h } = pageSize();
  return Math.min(w / STAGE_W, h / STAGE_H);
};

/** Fit the fixed 1920x1080 design canvas into any viewport, without scrolling. */
export function useStageScale() {
  const [scale, setScale] = useState(calc);
  useEffect(() => watchSize(() => setScale((old) => (Math.abs(calc() - old) < 0.0005 ? old : calc()))), []);
  return scale;
}
