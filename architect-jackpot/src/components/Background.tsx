import { useEffect, useRef } from 'react';
import { useGame } from '../store/gameStore';

/** Cinematic casino-tech backdrop: neon perspective grid, spotlight beams and drifting particles (canvas). */
export function Background() {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduced = useGame((s) => s.settings.reducedMotion);

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    const W = (c.width = 1920);
    const H = (c.height = 1080);
    const colors = ['#1BB7E6', '#00A651', '#FFD54A', '#7CF7FF'];
    const parts = Array.from({ length: reduced ? 25 : 90 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 2.4 + 0.6,
      vy: -(Math.random() * 0.35 + 0.08),
      vx: (Math.random() - 0.5) * 0.15,
      c: colors[Math.floor(Math.random() * colors.length)],
      p: Math.random() * Math.PI * 2,
    }));
    let raf = 0;
    let t = 0;
    const draw = () => {
      t += 1;
      ctx.clearRect(0, 0, W, H);
      for (const p of parts) {
        p.x += p.vx;
        p.y += p.vy;
        p.p += 0.03;
        if (p.y < -10) {
          p.y = H + 10;
          p.x = Math.random() * W;
        }
        const a = 0.35 + Math.sin(p.p) * 0.3;
        ctx.globalAlpha = Math.max(0, a);
        ctx.fillStyle = p.c;
        ctx.shadowColor = p.c;
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
      if (!reduced) raf = requestAnimationFrame(draw);
      void t;
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, [reduced]);

  return (
    <div className="bg" aria-hidden>
      <div className="bg-glow" />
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
