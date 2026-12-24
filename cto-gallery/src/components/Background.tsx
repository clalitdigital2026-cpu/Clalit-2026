import { useEffect, useRef } from 'react';
import { lite, pageSize, watchSize } from '../hooks/device';

/**
 * Full-viewport animated backdrop: deep blue depth, flowing light ribbons in
 * the DigiTech27 blue/green palette, and drifting data particles.
 */
export function Background({ intensity = 1 }: { intensity?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const intensityRef = useRef(intensity);
  intensityRef.current = intensity;

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d')!;
    let w = 0;
    let h = 0;
    let raf = 0;
    const dpr = lite ? 0.5 : Math.min(window.devicePixelRatio || 1, 1.5);
    let skip = false;

    type P = { x: number; y: number; v: number; r: number; a: number; lane: number };
    let parts: P[] = [];

    const resize = () => {
      ({ w, h } = pageSize());
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      parts = Array.from({ length: Math.round((w * h) / (lite ? 40000 : 16000)) }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        v: 0.15 + Math.random() * 0.6,
        r: Math.random() * 1.6 + 0.4,
        a: Math.random() * 0.6 + 0.2,
        lane: Math.random(),
      }));
    };
    resize();
    const stop = watchSize(resize);

    const ribbon = (t: number, baseY: number, amp: number, freq: number, speed: number, hueA: string, hueB: string, lines: number, alpha: number) => {
      const grad = ctx.createLinearGradient(0, 0, w, 0);
      grad.addColorStop(0, hueA);
      grad.addColorStop(0.55, hueB);
      grad.addColorStop(1, hueA);
      ctx.strokeStyle = grad;
      for (let i = 0; i < lines; i++) {
        ctx.globalAlpha = alpha * (1 - i / lines) * intensityRef.current;
        ctx.lineWidth = i === 0 ? 2.2 : 1;
        ctx.beginPath();
        for (let x = -20; x <= w + 20; x += 16) {
          const k = x / w;
          const y =
            baseY +
            Math.sin(k * Math.PI * freq + t * speed + i * 0.18) * amp * (0.6 + 0.4 * Math.sin(t * 0.3 + i)) +
            Math.sin(k * Math.PI * 2.3 - t * speed * 0.7) * amp * 0.35 +
            i * 5;
          if (x === -20) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    };

    const draw = (ms: number) => {
      // phones draw every other frame
      skip = lite && !skip;
      if (skip) {
        raf = requestAnimationFrame(draw);
        return;
      }
      const t = ms / 1000;
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';

      ribbon(t, h * 0.84, h * 0.06, 1.6, 0.35, 'rgba(30,110,255,1)', 'rgba(111,224,76,1)', 14, 0.22);
      ribbon(t + 7, h * 0.9, h * 0.05, 2.2, -0.28, 'rgba(56,214,255,1)', 'rgba(30,90,255,1)', 10, 0.18);
      ribbon(t + 3, h * 0.12, h * 0.05, 1.2, 0.22, 'rgba(30,90,255,1)', 'rgba(56,214,255,1)', 8, 0.1);

      for (const p of parts) {
        p.x -= p.v * (0.6 + intensityRef.current * 0.6);
        p.y += Math.sin(t * 0.6 + p.lane * 12) * 0.15;
        if (p.x < -10) {
          p.x = w + 10;
          p.y = Math.random() * h;
        }
        const tw = 0.6 + 0.4 * Math.sin(t * 2 + p.lane * 30);
        ctx.globalAlpha = p.a * tw * Math.min(1, intensityRef.current);
        ctx.fillStyle = p.lane > 0.7 ? '#7dff9a' : p.lane > 0.35 ? '#5fe1ff' : '#8fb5ff';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      stop();
    };
  }, []);

  return (
    <div className="bg" aria-hidden>
      <div className="bg-glow bg-glow-a" />
      <div className="bg-glow bg-glow-b" />
      <canvas ref={ref} className="bg-canvas" />
      <div className="bg-grid" />
    </div>
  );
}
