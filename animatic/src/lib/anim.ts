import { Easing, interpolate } from "remotion";

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const outExpo = Easing.bezier(0.16, 1, 0.3, 1);
export const inOut = Easing.bezier(0.65, 0, 0.35, 1);
export const outBack = Easing.bezier(0.34, 1.56, 0.64, 1);

export const ease = (f: number, a: number, b: number, from = 0, to = 1, e: (t: number) => number = outExpo) =>
  interpolate(f, [a, b], [from, to], { ...clamp, easing: e });
export const lin = (f: number, a: number, b: number, from = 0, to = 1) => interpolate(f, [a, b], [from, to], clamp);
