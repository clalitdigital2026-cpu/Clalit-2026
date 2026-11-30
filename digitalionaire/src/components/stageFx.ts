// Shared state for the animated studio background. Screens call these to change the atmosphere.
export type StageMood = 'attract' | 'intro' | 'easy' | 'medium' | 'hard' | 'million' | 'win' | 'fail' | 'admin';

export interface Palette {
  a: [number, number, number];
  b: [number, number, number];
  c: [number, number, number];
  bgTop: [number, number, number];
  bgBottom: [number, number, number];
  speed: number;
  beams: number;
  rings: number;
}

export const PALETTES: Record<StageMood, Palette> = {
  attract: { a: [27, 166, 224], b: [0, 200, 120], c: [140, 236, 255], bgTop: [3, 14, 38], bgBottom: [4, 34, 64], speed: 1, beams: 1, rings: 1 },
  intro: { a: [60, 200, 255], b: [0, 220, 140], c: [255, 255, 255], bgTop: [2, 10, 30], bgBottom: [3, 30, 60], speed: 1.6, beams: 1.2, rings: 1.3 },
  easy: { a: [27, 166, 224], b: [0, 190, 110], c: [150, 240, 255], bgTop: [3, 16, 42], bgBottom: [4, 38, 70], speed: 0.8, beams: 0.75, rings: 0.85 },
  medium: { a: [40, 140, 255], b: [110, 90, 255], c: [150, 220, 255], bgTop: [3, 10, 36], bgBottom: [10, 24, 72], speed: 1, beams: 0.85, rings: 0.95 },
  hard: { a: [70, 100, 255], b: [200, 60, 200], c: [180, 200, 255], bgTop: [4, 6, 28], bgBottom: [24, 12, 60], speed: 1.25, beams: 0.95, rings: 1.1 },
  million: { a: [255, 196, 70], b: [255, 140, 30], c: [255, 240, 200], bgTop: [20, 10, 2], bgBottom: [60, 34, 6], speed: 0.9, beams: 1.4, rings: 1.4 },
  win: { a: [255, 205, 80], b: [255, 150, 40], c: [255, 255, 230], bgTop: [26, 14, 2], bgBottom: [70, 40, 8], speed: 1.5, beams: 1.6, rings: 1.6 },
  fail: { a: [255, 80, 90], b: [140, 60, 160], c: [255, 190, 190], bgTop: [16, 4, 14], bgBottom: [40, 10, 30], speed: 0.5, beams: 0.5, rings: 0.6 },
  admin: { a: [27, 166, 224], b: [0, 160, 90], c: [140, 236, 255], bgTop: [3, 14, 38], bgBottom: [4, 34, 64], speed: 0.3, beams: 0, rings: 0.4 },
};

export interface Pulse { born: number; color: [number, number, number]; x: number; y: number; strength: number }

export const stageFx = {
  mood: 'attract' as StageMood,
  danger: 0, // 0..1 – the last 5 seconds of the timer
  converge: 0, // timestamp of last converge animation
  pulses: [] as Pulse[],
  effects: { particles: true, beams: true, rings: true },
  setMood(m: StageMood) { this.mood = m; },
  pulse(color: [number, number, number], x = 0.5, y = 0.5, strength = 1) {
    this.pulses.push({ born: performance.now(), color, x, y, strength });
    if (this.pulses.length > 8) this.pulses.shift();
  },
  doConverge() { this.converge = performance.now(); },
};

export const GREEN: [number, number, number] = [61, 255, 160];
export const RED: [number, number, number] = [255, 70, 90];
export const GOLD: [number, number, number] = [255, 200, 80];
export const CYAN: [number, number, number] = [90, 220, 255];
