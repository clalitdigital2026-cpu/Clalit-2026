import confetti from 'canvas-confetti';

const COLORS = ['#FFD54A', '#F5B700', '#00A651', '#1BB7E6', '#FFFFFF', '#7CF7FF'];
let timers: number[] = [];

export function stopCelebration() {
  timers.forEach((t) => window.clearTimeout(t));
  timers = [];
  confetti.reset();
}

/** Confetti cannons + virtual fireworks. */
export function celebrate(reduced: boolean, seconds = 5) {
  stopCelebration();
  const opts = { colors: COLORS, disableForReducedMotion: false, zIndex: 60 };
  if (reduced) {
    confetti({ ...opts, particleCount: 80, spread: 100, origin: { y: 0.6 } });
    return;
  }
  confetti({ ...opts, particleCount: 160, angle: 60, spread: 70, startVelocity: 75, origin: { x: 0, y: 0.85 } });
  confetti({ ...opts, particleCount: 160, angle: 120, spread: 70, startVelocity: 75, origin: { x: 1, y: 0.85 } });
  const end = Date.now() + seconds * 1000;
  const firework = () => {
    if (Date.now() > end) return;
    const x = 0.15 + Math.random() * 0.7;
    const y = 0.15 + Math.random() * 0.35;
    confetti({ ...opts, particleCount: 70, spread: 360, startVelocity: 32, ticks: 90, gravity: 0.7, scalar: 0.9, origin: { x, y }, shapes: ['circle'] });
    timers.push(window.setTimeout(firework, 380 + Math.random() * 300));
  };
  const rain = () => {
    if (Date.now() > end) return;
    confetti({ ...opts, particleCount: 6, angle: 270, spread: 120, startVelocity: 10, gravity: 0.6, origin: { x: Math.random(), y: -0.05 }, scalar: 1.2 });
    timers.push(window.setTimeout(rain, 60));
  };
  timers.push(window.setTimeout(firework, 300));
  rain();
}
