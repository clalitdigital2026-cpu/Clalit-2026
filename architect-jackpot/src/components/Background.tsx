import { useEffect, useRef } from 'react';
import { useGame } from '../store/gameStore';
import { isLite } from '../lib/device';

/** Pre-rendered glow sprite (much cheaper than canvas shadowBlur, which can crash mobile Safari). */
function sprite(color: string) {
  const c = document.createElement('canvas');
  c.width = c.height = 32;
  const g = c.getContext('2d')!;
  const grd = g.createRadialGradient(16, 16, 0, 16, 16, 16);
  grd.addColorStop(0, '#ffffff');
  grd.addColorStop(0.25, color);
  grd.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 32, 32);
  return c;
}

/** Cinematic casino-tech backdrop: neon perspective grid, spotlight beams and drifting particles (canvas). */
export function Background() {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduced = useGame((s) => s.settings.reducedMotion);

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    const lite = isLite();
    if (lite) return; // canvas hidden on phones
    const W = (c.width = lite ? 960 : 1920);
    const H = (c.height = lite ? 540 : 1080);
    const k = W / 1920;
    const sprites = ['#1BB7E6', '#00A651', '#FFD54A', '#7CF7FF'].map(sprite);
    const parts = Array.from({ length: reduced ? 20 : lite ? 30 : 80 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: (Math.random() * 7 + 4) * k,
      vy: -(Math.random() * 0.35 + 0.08) * k,
      vx: (Math.random() - 0.5) * 0.15 * k,
      s: sprites[Math.floor(Math.random() * sprites.length)],
      p: Math.random() * Math.PI * 2,
    }));
    let raf = 0;
    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      for (const p of parts) {
        p.x += p.vx;
        p.y += p.vy;
        p.p += 0.03;
        if (p.y < -10) {
          p.y = H + 10;
          p.x = Math.random() * W;
        }
        ctx.globalAlpha = Math.max(0, 0.35 + Math.sin(p.p) * 0.3);
        ctx.drawImage(p.s, p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
      }
      ctx.globalAlpha = 1;
      if (!reduced) raf = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, [reduced]);

  return (
    <div className="bg" aria-hidden>
      <div className="bg-glow" />
      <div className="bg-spot spot-l" />
      <div className="bg-spot spot-r" />
      <div className="bg-beam beam-1" />
      <div className="bg-beam beam-2" />
      <div className="bg-floor">
        <div className="bg-grid" />
      </div>
      <div className="bg-skyline" />
      <canvas ref={ref} className="bg-particles" />
      <div className="bg-vignette" />
    </div>
  );
}
