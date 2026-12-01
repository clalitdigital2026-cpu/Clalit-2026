import React, { useEffect, useMemo, useRef } from "react";
import { useCurrentFrame } from "remotion";
import { C, H, W } from "../lib/brand";
import { ease, inOut, rng } from "../lib/anim";

type B = { x: number; w: number; h: number; layer: number; delay: number; seed: number; spire: boolean };

/** Code-built abstract Manhattan: layered blocks rise from a red horizon, windows switch on, camera dollies in. */
export const Skyline: React.FC<{ horizon?: number; riseStart?: number }> = ({ horizon = 700, riseStart = 30 }) => {
  const f = useCurrentFrame();
  const ref = useRef<HTMLCanvasElement>(null);

  const buildings = useMemo(() => {
    const r = rng(11);
    const out: B[] = [];
    for (let layer = 0; layer < 3; layer++) {
      let x = -200;
      while (x < W + 200) {
        const w = 40 + r() * (layer === 2 ? 120 : 80);
        const centre = 1 - Math.abs(x - W * 0.55) / (W * 0.8);
        const h = (80 + r() * 260 + centre * 300) * (layer === 0 ? 1.15 : layer === 1 ? 0.9 : 0.6);
        out.push({ x, w, h, layer, delay: r() * 70 + layer * 6, seed: Math.floor(r() * 1e6), spire: r() > 0.9 });
        x += w + 4 + r() * 10;
      }
    }
    return out;
  }, []);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext("2d")!;
    ctx.clearRect(0, 0, W, H);
    // sky
    const sky = ctx.createRadialGradient(W * 0.55, horizon, 10, W * 0.55, horizon, 1100);
    sky.addColorStop(0, "rgba(237,28,36,0.22)");
    sky.addColorStop(0.35, "rgba(60,10,14,0.25)");
    sky.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = sky;
    ctx.globalAlpha = ease(f, riseStart, riseStart + 90);
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 1;

    const dolly = ease(f, 0, 160, 1, 1.28, inOut);
    for (let layer = 2; layer >= 0; layer--) {
      const k = 1 + (dolly - 1) * (layer === 0 ? 1 : layer === 1 ? 0.6 : 0.3);
      ctx.save();
      ctx.translate(W * 0.55, horizon);
      ctx.scale(k, k);
      ctx.translate(-W * 0.55, -horizon);
      for (const b of buildings) {
        if (b.layer !== layer) continue;
        const g = ease(f, riseStart + b.delay, riseStart + b.delay + 34);
        if (g <= 0) continue;
        const h = b.h * g;
        const top = horizon - h;
        const shade = layer === 0 ? 22 : layer === 1 ? 16 : 11;
        ctx.fillStyle = `rgb(${shade},${shade},${shade + 3})`;
        ctx.fillRect(b.x, top, b.w, h);
        // edge light
        ctx.fillStyle = "rgba(255,255,255,0.06)";
        ctx.fillRect(b.x, top, 2, h);
        if (b.spire) {
          ctx.fillRect(b.x + b.w / 2 - 1, top - 60 * g, 2, 60 * g);
        }
        // windows
        const r = rng(b.seed);
        const cols = Math.max(2, Math.floor(b.w / 12));
        const rows = Math.floor(h / 16);
        for (let cx = 0; cx < cols; cx++) {
          for (let ry = 0; ry < rows; ry++) {
            const v = r();
            const on = riseStart + b.delay + 30 + v * 110;
            if (f < on || v > 0.62) continue;
            const a = Math.min(1, (f - on) / 6) * (layer === 0 ? 0.85 : layer === 1 ? 0.55 : 0.3);
            ctx.fillStyle = v < 0.03 ? `rgba(237,28,36,${a})` : `rgba(255,244,225,${a})`;
            ctx.fillRect(b.x + 4 + cx * (b.w - 8) / cols, top + 8 + ry * 16, 4, 7);
          }
        }
      }
      ctx.restore();
    }
    // ground reflection fade
    const gr = ctx.createLinearGradient(0, horizon, 0, H);
    gr.addColorStop(0, "rgba(6,6,7,0.4)");
    gr.addColorStop(1, "rgba(6,6,7,1)");
    ctx.fillStyle = gr;
    ctx.fillRect(0, horizon, W, H - horizon);
  }, [f, buildings, horizon, riseStart]);

  return <canvas ref={ref} width={W} height={H} style={{ position: "absolute", inset: 0, background: C.void }} />;
};
