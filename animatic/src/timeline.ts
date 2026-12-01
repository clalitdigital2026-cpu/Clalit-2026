/** Scene order and lengths (30 fps). Transitions are 15-frame pushes (one beat). */
export const SCENES = [
  { id: "opening", dur: 240 },
  { id: "alliance", dur: 330 },
  { id: "security", dur: 450 },
  { id: "tech", dur: 360 },
  { id: "human", dur: 510 },
  { id: "business", dur: 450 },
  { id: "ending", dur: 300 },
] as const;
export const PUSH = 15;

export const starts = (() => {
  const out: Record<string, number> = {};
  let t = 0;
  SCENES.forEach((s, i) => {
    out[s.id] = t;
    t += s.dur - (i < SCENES.length - 1 ? PUSH : 0);
  });
  out.end = t;
  return out;
})();
export const FILM_DURATION = starts.end;
