import { createContext, useContext, useEffect, useState, type CSSProperties, type ReactNode } from 'react';

export const DESIGN_W = 1920;
export const DESIGN_H = 1080;

const StagedCtx = createContext(false);
/** true when the screen is drawn on the fixed 1920x1080 projection stage */
export const useStaged = () => useContext(StagedCtx);

function measure() {
  const w = window.innerWidth, h = window.innerHeight;
  // landscape screens (projector, laptop, kiosk, tablet sideways) → fixed stage; portrait phones → fluid layout
  const staged = w / h >= 1.15;
  return { staged, scale: Math.min(w / DESIGN_W, h / DESIGN_H) };
}

/** Renders children on a 16:9 stage scaled to fit the window, so projection screens never scroll. */
export function FitStage({ children }: { children: ReactNode }) {
  const [m, setM] = useState(measure);
  useEffect(() => {
    const f = () => setM(measure());
    addEventListener('resize', f);
    addEventListener('orientationchange', f);
    document.addEventListener('fullscreenchange', f);
    document.addEventListener('webkitfullscreenchange', f);
    return () => { removeEventListener('resize', f); removeEventListener('orientationchange', f); document.removeEventListener('fullscreenchange', f); };
  }, []);
  return (
    <StagedCtx.Provider value={m.staged}>
      <div className={m.staged ? 'fit-stage' : 'fluid'} style={m.staged ? ({ '--s': m.scale } as CSSProperties) : undefined}>
        {children}
      </div>
    </StagedCtx.Provider>
  );
}
