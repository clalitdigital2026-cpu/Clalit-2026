import { useEffect, useState, type ReactNode } from 'react';

/** Design size. Everything is laid out for 1920x1080. */
export const STAGE_W = 1920;
export const STAGE_H = 1080;

/** Current stage scale (screen px per design px), for pointer math. */
export let stageScale = 1;

/**
 * Full-bleed stage. Uses CSS `zoom` (not transform: scale): WebKit/Safari rasterises composited layers
 * of a transform-scaled subtree at their unscaled size x device pixel ratio, which exhausts memory on iPhone.
 * With zoom, layout happens at the real screen size.
 */
export function Stage({ children }: { children: ReactNode }) {
  const [box, setBox] = useState({ scale: 1, w: STAGE_W, h: STAGE_H });
  useEffect(() => {
    const fit = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const scale = Math.min(vw / STAGE_W, vh / STAGE_H);
      // Fill the screen, but cap the stretch (4:3 .. 21:9).
      const w = Math.min(vw / scale, STAGE_H * 2.4);
      const h = Math.min(vh / scale, STAGE_W * 0.75);
      stageScale = scale;
      setBox({ scale, w, h });
    };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, []);
  return (
    <div className="stage-viewport">
      <div className="stage" style={{ width: box.w, height: box.h, zoom: box.scale }}>
        {children}
      </div>
    </div>
  );
}
