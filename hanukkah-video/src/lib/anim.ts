import {Easing, interpolate, random} from 'remotion';

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
export const easeInOut = Easing.bezier(0.65, 0, 0.35, 1);
export const easeIn = Easing.bezier(0.55, 0, 1, 0.45);
export const backOut = Easing.bezier(0.34, 1.56, 0.64, 1);

/** 0..1 progress between two frames, eased */
export const prog = (f: number, a: number, b: number, ease: (t: number) => number = easeOut) =>
  interpolate(f, [a, b], [0, 1], {...clamp, easing: ease});

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const mix2 = (a: [number, number], b: [number, number], t: number): [number, number] => [
  lerp(a[0], b[0], t),
  lerp(a[1], b[1], t),
];

/** deterministic random in range */
export const rnd = (seed: string | number, min = 0, max = 1) => min + random(seed) * (max - min);

/** quadratic bezier point */
export const qbez = (p0: [number, number], c: [number, number], p1: [number, number], t: number): [number, number] => {
  const u = 1 - t;
  return [u * u * p0[0] + 2 * u * t * c[0] + t * t * p1[0], u * u * p0[1] + 2 * u * t * c[1] + t * t * p1[1]];
};

/** smooth pulsing 0..1 */
export const pulse = (f: number, period = 40, phase = 0) => 0.5 + 0.5 * Math.sin(((f + phase) / period) * Math.PI * 2);

/** isometric projection */
export const iso = (x: number, y: number, z = 0): [number, number] => [
  (x - y) * 0.866,
  (x + y) * 0.5 - z,
];

export const pts = (arr: [number, number][]) => arr.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
