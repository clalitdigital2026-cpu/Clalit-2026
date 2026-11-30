import { useEffect, useRef } from 'react';
import { PALETTES, stageFx, type Palette } from './stageFx';

type RGB = [number, number, number];
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpC = (a: RGB, b: RGB, t: number): RGB => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const rgba = (c: RGB, a: number) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;

interface Particle { x: number; y: number; z: number; vx: number; vy: number; size: number; tw: number; kind: number }

/** Full-screen animated studio: spotlights, rotating light rings, data particles, perspective floor. */
export function Stage() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d', { alpha: false })!;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0, h = 0, dpr = 1;
    let raf = 0;
    const cur: Palette = JSON.parse(JSON.stringify(PALETTES.attract));
    let particles: Particle[] = [];

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = reduced ? 40 : Math.round(Math.min(170, (w * h) / 11000));
      particles = Array.from({ length: count }, () => spawn(true));
    };
    const spawn = (anywhere: boolean): Particle => ({
      x: Math.random() * w,
      y: anywhere ? Math.random() * h : h + 10,
      z: Math.random(),
      vx: (Math.random() - 0.5) * 0.15,
      vy: -(0.15 + Math.random() * 0.5),
      size: 0.6 + Math.random() * 2.2,
      tw: Math.random() * Math.PI * 2,
      kind: Math.random() < 0.18 ? 1 : 0,
    });
    resize();
    window.addEventListener('resize', resize);

    let last = performance.now();
    let time = 0;
    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const target = PALETTES[stageFx.mood];
      const k = Math.min(1, dt * 1.6);
      (['a', 'b', 'c', 'bgTop', 'bgBottom'] as const).forEach((key) => { cur[key] = lerpC(cur[key], target[key], k); });
      cur.speed = lerp(cur.speed, target.speed, k);
      cur.beams = lerp(cur.beams, target.beams, k);
      cur.rings = lerp(cur.rings, target.rings, k);
      const danger = stageFx.danger;
      const speed = (reduced ? 0.25 : 1) * cur.speed * (1 + danger * 0.8);
      time += dt * speed;
      const fx = stageFx.effects;

      // background
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      const dangerTint: RGB = [70, 6, 18];
      bg.addColorStop(0, rgba(lerpC(cur.bgTop, dangerTint, danger * 0.35), 1));
      bg.addColorStop(1, rgba(lerpC(cur.bgBottom, dangerTint, danger * 0.5), 1));
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      const cx = w / 2, cy = h * 0.44;
      const m = Math.min(w, h);

      // central glow
      ctx.globalCompositeOperation = 'lighter';
      const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, m * 0.75);
      glow.addColorStop(0, rgba(cur.a, 0.22));
      glow.addColorStop(0.45, rgba(cur.b, 0.07));
      glow.addColorStop(1, rgba(cur.b, 0));
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      // spotlights from the rig
      if (fx.beams && cur.beams > 0.02) {
        const n = 6;
        for (let i = 0; i < n; i++) {
          const baseX = w * (0.08 + (i / (n - 1)) * 0.84);
          const sway = Math.sin(time * (0.35 + i * 0.07) + i * 1.7) * 0.32;
          const ang = Math.PI / 2 + sway + (i < n / 2 ? 0.18 : -0.18);
          const len = h * 1.25;
          const spread = 0.11 + 0.03 * Math.sin(time * 0.5 + i);
          const x1 = baseX + Math.cos(ang - spread) * len, y1 = Math.sin(ang - spread) * len;
          const x2 = baseX + Math.cos(ang + spread) * len, y2 = Math.sin(ang + spread) * len;
          const g = ctx.createLinearGradient(baseX, 0, baseX + Math.cos(ang) * len, Math.sin(ang) * len);
          const col = i % 2 ? cur.a : cur.c;
          g.addColorStop(0, rgba(col, 0.16 * cur.beams));
          g.addColorStop(0.6, rgba(col, 0.035 * cur.beams));
          g.addColorStop(1, rgba(col, 0));
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.moveTo(baseX, -10); ctx.lineTo(x1, y1); ctx.lineTo(x2, y2); ctx.closePath(); ctx.fill();
          // lamp
          const lamp = ctx.createRadialGradient(baseX, 0, 0, baseX, 0, 40);
          lamp.addColorStop(0, rgba(cur.c, 0.6 * cur.beams)); lamp.addColorStop(1, rgba(cur.c, 0));
          ctx.fillStyle = lamp; ctx.fillRect(baseX - 40, -40, 80, 80);
        }
      }

      // perspective floor grid
      const horizon = h * 0.72;
      ctx.lineWidth = 1;
      for (let i = -14; i <= 14; i++) {
        const xb = cx + i * (w / 9);
        ctx.strokeStyle = rgba(cur.a, 0.12 * (1 - Math.abs(i) / 16));
        ctx.beginPath(); ctx.moveTo(cx + i * (w / 60), horizon); ctx.lineTo(xb, h + 2); ctx.stroke();
      }
      for (let j = 0; j < 9; j++) {
        const p = ((j + (time * 0.35) % 1) / 9);
        const y = horizon + Math.pow(p, 2.2) * (h - horizon + 20);
        ctx.strokeStyle = rgba(cur.a, 0.22 * p);
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }
      const horizonGlow = ctx.createLinearGradient(0, horizon - 30, 0, horizon + 40);
      horizonGlow.addColorStop(0, rgba(cur.b, 0)); horizonGlow.addColorStop(0.5, rgba(cur.b, 0.12)); horizonGlow.addColorStop(1, rgba(cur.b, 0));
      ctx.fillStyle = horizonGlow; ctx.fillRect(0, horizon - 30, w, 70);

      // rotating light rings (converge on intro)
      if (fx.rings) {
        const convergeAge = (now - stageFx.converge) / 1000;
        const conv = convergeAge < 2.2 ? Math.sin(Math.min(1, convergeAge / 2.2) * Math.PI) : 0;
        const rings = [0.2, 0.29, 0.38, 0.5, 0.64];
        rings.forEach((r0, i) => {
          const r = m * r0 * (1 - conv * 0.55) * (1 + Math.sin(time * 0.6 + i) * 0.01);
          const rot = time * (i % 2 ? -0.18 : 0.12) * (1 + i * 0.25);
          const col = i % 2 ? cur.a : cur.b;
          const alpha = (0.16 + conv * 0.25) * cur.rings * (1 - i * 0.12);
          const segs = 3 + i * 2;
          for (let s = 0; s < segs; s++) {
            const a0 = rot + (s / segs) * Math.PI * 2;
            const a1 = a0 + (Math.PI * 2 / segs) * (0.55 + 0.2 * Math.sin(time + s));
            ctx.strokeStyle = rgba(col, alpha * 0.35); ctx.lineWidth = 8;
            ctx.beginPath(); ctx.arc(cx, cy, r, a0, a1); ctx.stroke();
            ctx.strokeStyle = rgba(col, alpha); ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.arc(cx, cy, r, a0, a1); ctx.stroke();
          }
          // tick marks on the 2nd ring
          if (i === 1) {
            ctx.strokeStyle = rgba(cur.c, alpha * 0.9); ctx.lineWidth = 1;
            for (let tk = 0; tk < 72; tk++) {
              const a = -rot * 1.5 + (tk / 72) * Math.PI * 2;
              const r1 = r + 10, r2 = r + (tk % 6 === 0 ? 22 : 15);
              ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2); ctx.stroke();
            }
          }
          // orbiting dot
          const da = rot * 2.2 + i;
          ctx.fillStyle = rgba(cur.c, Math.min(1, alpha * 4));
          ctx.beginPath(); ctx.arc(cx + Math.cos(da) * r, cy + Math.sin(da) * r, 2.4, 0, Math.PI * 2); ctx.fill();
        });
      }

      // data particles
      if (fx.particles) {
        for (const p of particles) {
          p.x += p.vx * speed * 60 * dt * (0.5 + p.z);
          p.y += p.vy * speed * 60 * dt * (0.5 + p.z);
          p.tw += dt * 3;
          if (p.y < -10 || p.x < -10 || p.x > w + 10) Object.assign(p, spawn(false));
          const a = (0.25 + 0.55 * p.z) * (0.6 + 0.4 * Math.sin(p.tw));
          const col = p.kind ? cur.c : p.z > 0.6 ? cur.a : cur.b;
          if (p.kind) {
            ctx.fillStyle = rgba(col, a * 0.8);
            ctx.fillRect(p.x, p.y, p.size * 2.2, p.size * 0.9);
          } else {
            ctx.fillStyle = rgba(col, a);
            ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (0.6 + p.z), 0, Math.PI * 2); ctx.fill();
          }
        }
      }

      // reaction pulses (correct/wrong/lock)
      stageFx.pulses = stageFx.pulses.filter((pu) => now - pu.born < 1600);
      for (const pu of stageFx.pulses) {
        const age = (now - pu.born) / 1600;
        const px = pu.x * w, py = pu.y * h;
        const r = m * (0.05 + age * 0.9) * pu.strength;
        ctx.strokeStyle = rgba(pu.color, (1 - age) * 0.6);
        ctx.lineWidth = 3 + (1 - age) * 10;
        ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.stroke();
        const fl = ctx.createRadialGradient(px, py, 0, px, py, r * 1.2);
        fl.addColorStop(0, rgba(pu.color, (1 - age) * 0.18)); fl.addColorStop(1, rgba(pu.color, 0));
        ctx.fillStyle = fl; ctx.fillRect(0, 0, w, h);
      }

      // vignette
      ctx.globalCompositeOperation = 'source-over';
      const vg = ctx.createRadialGradient(cx, h * 0.5, m * 0.35, cx, h * 0.5, Math.max(w, h) * 0.8);
      vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(0,0,0,${0.55 + danger * 0.2})`);
      ctx.fillStyle = vg; ctx.fillRect(0, 0, w, h);

      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    const vis = () => { if (document.hidden) cancelAnimationFrame(raf); else { last = performance.now(); raf = requestAnimationFrame(draw); } };
    document.addEventListener('visibilitychange', vis);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); document.removeEventListener('visibilitychange', vis); };
  }, []);

  return <canvas ref={ref} className="stage-canvas" aria-hidden="true" />;
}
