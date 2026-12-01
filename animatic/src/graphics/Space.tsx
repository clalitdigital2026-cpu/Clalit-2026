import React, { useEffect, useMemo, useRef } from "react";
import { useCurrentFrame } from "remotion";
import { C, H, W } from "../lib/brand";
import { ease, inOut, lin, rng } from "../lib/anim";

type V3 = [number, number, number];

const rotY = (p: V3, a: number): V3 => [p[0] * Math.cos(a) + p[2] * Math.sin(a), p[1], -p[0] * Math.sin(a) + p[2] * Math.cos(a)];
const rotX = (p: V3, a: number): V3 => [p[0], p[1] * Math.cos(a) - p[2] * Math.sin(a), p[1] * Math.sin(a) + p[2] * Math.cos(a)];

/**
 * Illustrative orbital scene: Earth's limb, inclined orbits with satellites,
 * two abstract trajectories that meet in a point of light. Not a depiction of any real system.
 */
export const Orbit: React.FC<{ meetAt?: number }> = ({ meetAt = 150 }) => {
  const f = useCurrentFrame();
  const ref = useRef<HTMLCanvasElement>(null);
  const lights = useMemo(() => {
    const r = rng(42);
    return Array.from({ length: 900 }, () => ({ a: r() * Math.PI * 2, b: r() * 0.55, s: r() }));
  }, []);
  const stars = useMemo(() => {
    const r = rng(3);
    return Array.from({ length: 260 }, () => [r() * W, r() * H * 0.8, r()]);
  }, []);

  useEffect(() => {
    const ctx = ref.current!.getContext("2d")!;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = C.void;
    ctx.fillRect(0, 0, W, H);
    const cam = ease(f, 0, 200, 0, 1, inOut);
    const cx = W / 2 + 120 * (1 - cam);
    const cy = 1900 - 160 * cam;
    const ER = 1250;
    for (const [x, y, a] of stars) {
      ctx.fillStyle = `rgba(255,255,255,${0.15 + a * 0.5})`;
      ctx.fillRect((x as number) - f * 0.25 * (a as number), y as number, 1.6, 1.6);
    }
    // atmosphere
    const atm = ctx.createRadialGradient(cx, cy, ER * 0.98, cx, cy, ER * 1.12);
    atm.addColorStop(0, "rgba(255,255,255,0.35)");
    atm.addColorStop(0.15, "rgba(237,28,36,0.22)");
    atm.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = atm;
    ctx.beginPath();
    ctx.arc(cx, cy, ER * 1.12, 0, Math.PI * 2);
    ctx.fill();
    // earth
    const eg = ctx.createRadialGradient(cx, cy - ER * 0.9, 50, cx, cy, ER);
    eg.addColorStop(0, "#1d1d22");
    eg.addColorStop(1, "#08080a");
    ctx.fillStyle = eg;
    ctx.beginPath();
    ctx.arc(cx, cy, ER, 0, Math.PI * 2);
    ctx.fill();
    // city lights on the cap
    for (const l of lights) {
      const ang = -Math.PI / 2 + (l.a - Math.PI) * 0.35 + f * 0.0008;
      const rr = ER * (1 - l.b * 0.25);
      const x = cx + Math.cos(ang) * rr;
      const y = cy + Math.sin(ang) * rr;
      if (y > H) continue;
      ctx.fillStyle = l.s < 0.04 ? `rgba(237,28,36,0.8)` : `rgba(255,240,215,${0.15 + l.s * 0.45})`;
      ctx.fillRect(x, y, 1.6, 1.6);
    }
    // orbits
    const orbits = [
      { r: 1500, inc: 1.25, node: 0.3, speed: 0.012, sats: 3 },
      { r: 1650, inc: 1.38, node: -0.5, speed: -0.009, sats: 2 },
      { r: 1820, inc: 1.18, node: 0.9, speed: 0.007, sats: 4 },
    ];
    const fov = 2600;
    const project = (p: V3): [number, number, number] => {
      const k = fov / (fov + p[2]);
      return [cx + p[0] * k, cy + p[1] * k, p[2]];
    };
    const draw = ease(f, 6, 60);
    orbits.forEach((o, oi) => {
      const spin = f * 0.002 * (oi + 1);
      const pt = (th: number) => project(rotY(rotX([o.r * Math.cos(th), 0, o.r * Math.sin(th)], o.inc), o.node + spin));
      ctx.lineWidth = 1.4;
      const steps = 240;
      for (let i = 0; i < steps * draw; i++) {
        const a = pt((i / steps) * Math.PI * 2);
        const b = pt(((i + 1) / steps) * Math.PI * 2);
        const behind = a[2] > 0 && Math.hypot(a[0] - cx, a[1] - cy) < ER;
        ctx.strokeStyle = behind ? "rgba(255,255,255,0.05)" : "rgba(255,255,255,0.32)";
        ctx.beginPath();
        ctx.moveTo(a[0], a[1]);
        ctx.lineTo(b[0], b[1]);
        ctx.stroke();
      }
      for (let s = 0; s < o.sats; s++) {
        const th = (s / o.sats) * Math.PI * 2 + f * o.speed;
        const p = pt(th);
        const behind = p[2] > 0 && Math.hypot(p[0] - cx, p[1] - cy) < ER;
        if (behind || draw < 1) continue;
        ctx.fillStyle = "#fff";
        ctx.shadowColor = "#fff";
        ctx.shadowBlur = 14;
        ctx.fillRect(p[0] - 3, p[1] - 3, 6, 6);
        ctx.shadowBlur = 0;
      }
    });
    // two abstract trajectories meeting
    const meet: [number, number] = [W * 0.6, H * 0.3];
    const traj = (sx: number, sy: number, ctrl: [number, number], start: number, end: number, col: string) => {
      const t = ease(f, start, end, 0, 1, (x) => x);
      if (t <= 0) return;
      const q = (u: number) => [
        (1 - u) ** 2 * sx + 2 * (1 - u) * u * ctrl[0] + u * u * meet[0],
        (1 - u) ** 2 * sy + 2 * (1 - u) * u * ctrl[1] + u * u * meet[1],
      ];
      const fade = lin(f, meetAt, meetAt + 40, 1, 0);
      ctx.lineWidth = 3;
      for (let i = 0; i < 60; i++) {
        const u0 = (i / 60) * t;
        const u1 = ((i + 1) / 60) * t;
        const a = q(u0);
        const b = q(u1);
        ctx.strokeStyle = col.replace("A", String((0.1 + 0.9 * (i / 60)) * fade));
        ctx.beginPath();
        ctx.moveTo(a[0], a[1]);
        ctx.lineTo(b[0], b[1]);
        ctx.stroke();
      }
      const h = q(t);
      if (t < 1) {
        ctx.fillStyle = "#fff";
        ctx.shadowColor = col.replace("A", "1");
        ctx.shadowBlur = 24;
        ctx.beginPath();
        ctx.arc(h[0], h[1], 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    };
    traj(W * 0.1, H * 0.95, [W * 0.25, H * 0.05], meetAt - 75, meetAt, "rgba(255,255,255,A)");
    traj(W * 0.95, H * 0.92, [W * 0.82, H * 0.2], meetAt - 32, meetAt, "rgba(237,28,36,A)");
    if (f >= meetAt) {
      const k = (f - meetAt) / 30;
      ctx.strokeStyle = `rgba(255,255,255,${Math.max(0, 1 - k)})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(meet[0], meet[1], 10 + k * 260, 0, Math.PI * 2);
      ctx.stroke();
      const g = ctx.createRadialGradient(meet[0], meet[1], 0, meet[0], meet[1], 200);
      g.addColorStop(0, `rgba(255,255,255,${Math.max(0, 0.9 - k)})`);
      g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }
  }, [f, lights, stars, meetAt]);

  return <canvas ref={ref} width={W} height={H} style={{ position: "absolute", inset: 0 }} />;
};

/**
 * Global trade / AI network: nodes on a rotating sphere with travelling pulses, which
 * flatten into an ordered production-line lattice and finally collapse into one point.
 */
export const Network: React.FC<{ morphAt?: number; collapseAt?: number }> = ({ morphAt = 70, collapseAt = 140 }) => {
  const f = useCurrentFrame();
  const ref = useRef<HTMLCanvasElement>(null);
  const nodes = useMemo(() => {
    const r = rng(99);
    return Array.from({ length: 160 }, (_, i) => {
      const u = r() * 2 - 1;
      const th = r() * Math.PI * 2;
      const s = Math.sqrt(1 - u * u);
      return { p: [s * Math.cos(th), u, s * Math.sin(th)] as V3, gx: i % 20, gy: Math.floor(i / 20), hot: r() < 0.12 };
    });
  }, []);
  const edges = useMemo(() => {
    const out: [number, number, number][] = [];
    nodes.forEach((a, i) =>
      nodes.forEach((b, j) => {
        if (j <= i) return;
        const d = Math.hypot(a.p[0] - b.p[0], a.p[1] - b.p[1], a.p[2] - b.p[2]);
        if (d < 0.42) out.push([i, j, d]);
      }),
    );
    return out;
  }, [nodes]);

  useEffect(() => {
    const ctx = ref.current!.getContext("2d")!;
    ctx.fillStyle = C.void;
    ctx.fillRect(0, 0, W, H);
    const m = ease(f, morphAt, morphAt + 40, 0, 1, inOut);
    const col = ease(f, collapseAt, collapseAt + 20, 0, 1, (x) => x * x);
    const R = 420 + f * 0.8;
    const pos = nodes.map((n) => {
      const r3 = rotX(rotY(n.p, f * 0.012), 0.35);
      const k = 1600 / (1600 + r3[2] * R);
      const sx = W / 2 + r3[0] * R * k;
      const sy = H / 2 + r3[1] * R * k;
      const gx = W / 2 + (n.gx - 9.5) * 78;
      const gy = H / 2 + (n.gy - 3.5) * 92 + Math.sin(f * 0.08 + n.gx * 0.6) * 8;
      const x = sx + (gx - sx) * m;
      const y = sy + (gy - sy) * m;
      return [x + (W / 2 - x) * col, y + (H / 2 - y) * col, r3[2]];
    });
    ctx.lineWidth = 1;
    edges.forEach(([i, j], ei) => {
      const a = pos[i];
      const b = pos[j];
      const depth = (2 - (a[2] + b[2]) / 2) / 2;
      ctx.strokeStyle = `rgba(255,255,255,${0.05 + 0.18 * depth * (1 - m * 0.6)})`;
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(b[0], b[1]);
      ctx.stroke();
      if (ei % 7 === 0) {
        const t = ((f * 0.03 + ei * 0.137) % 1 + 1) % 1;
        ctx.fillStyle = ei % 21 === 0 ? C.red : "rgba(255,255,255,0.9)";
        ctx.fillRect(a[0] + (b[0] - a[0]) * t - 2, a[1] + (b[1] - a[1]) * t - 2, 4, 4);
      }
    });
    if (m > 0) {
      ctx.strokeStyle = `rgba(237,28,36,${0.5 * m * (1 - col)})`;
      for (let gy = 0; gy < 8; gy++) {
        ctx.beginPath();
        const y = H / 2 + (gy - 3.5) * 92;
        ctx.moveTo(W / 2 - 9.5 * 78, y);
        ctx.lineTo(W / 2 - 9.5 * 78 + 19 * 78 * lin(f, morphAt + 20 + gy * 3, morphAt + 50 + gy * 3), y);
        ctx.stroke();
      }
    }
    pos.forEach((p, i) => {
      const n = nodes[i];
      const sz = n.hot ? 6 : 3;
      ctx.fillStyle = n.hot ? C.red : "#fff";
      ctx.globalAlpha = 0.35 + 0.65 * ((2 - p[2]) / 2);
      ctx.fillRect(p[0] - sz / 2, p[1] - sz / 2, sz, sz);
    });
    ctx.globalAlpha = 1;
    if (col > 0) {
      const g = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, 300 * col);
      g.addColorStop(0, `rgba(255,255,255,${col})`);
      g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }
  }, [f, nodes, edges, morphAt, collapseAt]);

  return <canvas ref={ref} width={W} height={H} style={{ position: "absolute", inset: 0 }} />;
};
