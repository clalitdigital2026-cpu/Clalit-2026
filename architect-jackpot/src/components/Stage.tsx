import { useEffect, useState, type ReactNode } from 'react';

/** Design size. Everything is laid out for 1920x1080. */
export const STAGE_W = 1920;
export const STAGE_H = 1080;

/**
 * Full-bleed stage: scaled so the 1920x1080 design always fits, then widened / heightened
 * to the screen's real aspect ratio so the backdrop fills every pixel (no black bars, no scrolling).
 */
export function Stage({ children }: { children: ReactNode }) {
  const [box, setBox] = useState({ scale: 1, w: STAGE_W, h: STAGE_H });
  useEffect(() => {
    const fit = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const scale = Math.min(vw / STAGE_W, vh / STAGE_H);
      setBox({ scale, w: vw / scale, h: vh / scale });
    };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, []);
  return (
    <div className="stage-viewport">
      <div className="stage" style={{ width: box.w, height: box.h, transform: `scale(${box.scale})` }}>
        {children}
      </div>
    </div>
  );
}
