import { useEffect, useRef } from 'react';

interface P { x: number; y: number; vx: number; vy: number; life: number; max: number; color: string; size: number; rot: number; vr: number; kind: 0 | 1 | 2 }

const listeners = new Set<(fn: (spawn: (p: P) => void, w: number, h: number) => void) => void>();
let enabled = true;
const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** Imperative celebration effects: digital confetti, gold rain and fireworks. */
export const celebrate = {
  setEnabled(v: boolean) { enabled = v; },
  confetti(amount = 1, colors = ['#3DFFA2', '#1BA6E0', '#FFFFFF', '#7AE7FF', '#00A14B'], origin = { x: 0.5, y: 0.55 }) {
    if (!enabled) return;
    const n = Math.round((reduced ? 30 : 110) * amount);
    emit((spawn, w, h) => {
      for (let i = 0; i < n; i++) {
        const a = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.1;
        const v = 6 + Math.random() * 12 * Math.sqrt(amount);
        spawn({
          x: origin.x * w, y: origin.y * h, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0, max: 1.6 + Math.random() * 1.4,
          color: colors[i % colors.length], size: 4 + Math.random() * 6, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4, kind: Math.random() < 0.3 ? 1 : 0,
        });
      }
    });
  },
  rain(seconds = 4, colors = ['#FFD36B', '#FFB020', '#FFF3C4', '#FFFFFF']) {
    if (!enabled) return;
    let t = 0;
    const id = setInterval(() => {
      t += 0.1;
      if (t > seconds) return clearInterval(id);
      emit((spawn, w) => {
        for (let i = 0; i < (reduced ? 2 : 9); i++) spawn({
          x: Math.random() * w, y: -20, vx: (Math.random() - 0.5) * 2, vy: 2 + Math.random() * 4, life: 0, max: 4 + Math.random() * 2,
          color: colors[i % colors.length], size: 5 + Math.random() * 7, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3, kind: Math.random() < 0.4 ? 1 : 0,
        });
      });
    }, 100);
  },
  fireworks(seconds = 4, colors = ['#FFD36B', '#3DFFA2', '#7AE7FF', '#FFFFFF', '#FF9AD5']) {
    if (!enabled || reduced) return;
    let t = 0;
    const id = setInterval(() => {
      t += 0.45;
      if (t > seconds) return clearInterval(id);
      emit((spawn, w, h) => {
        const cx = w * (0.15 + Math.random() * 0.7), cy = h * (0.12 + Math.random() * 0.35);
        const color = colors[Math.floor(Math.random() * colors.length)];
        const n = 70;
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2;
          const v = 3 + Math.random() * 5;
          spawn({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0, max: 1.2 + Math.random() * 0.8, color, size: 2.2, rot: 0, vr: 0, kind: 2 });
        }
      });
    }, 450);
  },
};

function emit(fn: (spawn: (p: P) => void, w: number, h: number) => void) {
  listeners.forEach((l) => l(fn));
}

export function CelebrationLayer() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d')!;
    let parts: P[] = [];
    let raf = 0, running = false, last = 0;
    let dpr = 1;
    const resize = () => {
      dpr = Math.min(devicePixelRatio || 1, 1.5);
      canvas.width = canvas.clientWidth * dpr; canvas.height = canvas.clientHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    addEventListener('resize', resize);
    const loop = (now: number) => {
      const dt = Math.min(0.04, (now - last) / 1000); last = now;
      const w = canvas.clientWidth, h = canvas.clientHeight;
      // Clear in device pixels with a fresh identity transform. Safari skips clearRect while the current
      // transform is non-invertible, which left confetti trails smeared over the questions.
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      parts = parts.filter((p) => p.life < p.max && p.y < h + 40);
      for (const p of parts) {
        p.life += dt;
        if (p.kind === 2) { p.vx *= 0.97; p.vy = p.vy * 0.97 + 0.06; } else { p.vx *= 0.985; p.vy = p.vy * 0.985 + 0.32; }
        p.x += p.vx; p.y += p.vy; p.rot += p.vr;
        const a = Math.max(0, 1 - p.life / p.max);
        ctx.globalAlpha = a;
        ctx.fillStyle = p.color;
        if (p.kind === 2) {
          ctx.globalCompositeOperation = 'lighter';
          ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
          ctx.globalCompositeOperation = 'source-over';
        } else {
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
          if (p.kind === 1) { ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size); }
          else { const flip = Math.cos(p.life * 8 + p.rot); ctx.scale(1, Math.abs(flip) < 0.08 ? (flip < 0 ? -0.08 : 0.08) : flip); ctx.fillRect(-p.size, -p.size / 3, p.size * 2, p.size * 0.66); }
          ctx.restore();
        }
      }
      ctx.globalAlpha = 1;
      if (parts.length) raf = requestAnimationFrame(loop);
      else { running = false; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    };
    const l = (fn: (spawn: (p: P) => void, w: number, h: number) => void) => {
      fn((p) => parts.push(p), canvas.clientWidth, canvas.clientHeight);
      if (parts.length > 1400) parts = parts.slice(-1400);
      if (!running) { running = true; last = performance.now(); raf = requestAnimationFrame(loop); }
    };
    listeners.add(l);
    return () => { listeners.delete(l); cancelAnimationFrame(raf); removeEventListener('resize', resize); };
  }, []);
  return <canvas ref={ref} className="celebration-canvas" aria-hidden="true" />;
}
