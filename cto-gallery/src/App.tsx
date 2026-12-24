import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { products } from './data/products';
import { Background } from './components/Background';
import { Home } from './components/Home';
import { ProductPage } from './components/ProductPage';
import { useIdle } from './hooks/useIdle';
import { STAGE_H, STAGE_W, useStageScale } from './hooks/useStageScale';
import { lite } from './hooks/device';

type View = { p: number; c: number } | null;
type Rect = { x: number; y: number; w: number; h: number };

const IDLE_MS = 60_000;
const FULL: Rect = { x: 0, y: 0, w: STAGE_W, h: STAGE_H };

const clip = (r: Rect, radius: number) =>
  `inset(${r.y}px ${STAGE_W - r.x - r.w}px ${STAGE_H - r.y - r.h}px ${r.x}px round ${radius}px)`;

export function App() {
  const scale = useStageScale();
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const [view, setView] = useState<View>(null);
  const [origin, setOrigin] = useState<Rect>(FULL);
  const [exitRect, setExitRect] = useState<Rect>(FULL);
  const [dir, setDir] = useState(1);
  const [first, setFirst] = useState(true);
  const [homeHidden, setHomeHidden] = useState(false);
  const [attract, setAttract] = useState(false);

  /** Card position in stage coordinates (the stage is CSS-scaled). */
  const cardRect = useCallback(
    (i: number): Rect => {
      const el = cardRefs.current[i];
      const st = stageRef.current;
      if (!el || !st || lite) return FULL;
      const a = el.getBoundingClientRect();
      const s = st.getBoundingClientRect();
      return { x: (a.left - s.left) / scale, y: (a.top - s.top) / scale, w: a.width / scale, h: a.height / scale };
    },
    [scale],
  );

  const open = useCallback(
    (i: number) => {
      setOrigin(cardRect(i));
      setFirst(true);
      setDir(1);
      setView({ p: i, c: 0 });
    },
    [cardRect],
  );

  const viewRef = useRef<View>(null);
  viewRef.current = view;

  const close = useCallback(() => {
    const v = viewRef.current;
    if (!v) return;
    setHomeHidden(false);
    setExitRect(cardRect(v.p));
    setView(null);
  }, [cardRect]);

  const goProduct = useCallback((delta: number) => {
    setFirst(false);
    setDir(delta);
    setView((v) => (v ? { p: (v.p + delta + products.length) % products.length, c: 0 } : v));
  }, []);

  const goChapter = useCallback((c: number) => {
    setFirst(false);
    setView((v) => {
      if (!v) return v;
      setDir(c >= v.c ? 1 : -1);
      return { ...v, c };
    });
  }, []);

  const next = useCallback(() => {
    setFirst(false);
    setDir(1);
    setView((v) => {
      if (!v) return v;
      if (v.c < products[v.p].chapters.length - 1) return { ...v, c: v.c + 1 };
      return { p: (v.p + 1) % products.length, c: 0 };
    });
  }, []);

  const prev = useCallback(() => {
    setFirst(false);
    setDir(-1);
    setView((v) => {
      if (!v) return v;
      if (v.c > 0) return { ...v, c: v.c - 1 };
      return { p: (v.p - 1 + products.length) % products.length, c: 0 };
    });
  }, []);

  // keyboard: arrows follow the RTL reading direction, Escape returns home
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') next();
      else if (e.key === 'ArrowRight') prev();
      else if (e.key.toLowerCase() === 'f' && !e.ctrlKey && !e.metaKey) {
        if (document.fullscreenElement) document.exitFullscreen?.();
        else document.documentElement.requestFullscreen?.().catch(() => {});
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [close, next, prev]);

  // kiosk: after 60s without input go home and start attract mode
  useIdle(
    IDLE_MS,
    () => {
      close();
      setAttract(true);
    },
    () => setAttract(false),
  );

  return (
    <div className="viewport">
      <Background intensity={attract ? 1.6 : 1} />
      <div
        ref={stageRef}
        className="stage"
        style={{
          width: STAGE_W,
          height: STAGE_H,
          transform: `translate(-50%, -50%) scale(${scale})`,
        }}
      >
        {!(lite && homeHidden && view) && (
          <Home attract={attract} dimmed={!!view} hidden={homeHidden && !!view} cardRefs={cardRefs} onOpen={open} />
        )}

        <AnimatePresence custom={exitRect}>
          {view && (
            <motion.div
              key="layer"
              className="layer"
              custom={exitRect}
              initial={lite ? { opacity: 0 } : { clipPath: clip(origin, 22) }}
              animate={lite ? { opacity: 1 } : { clipPath: clip(FULL, 0) }}
              exit="exit"
              variants={{ exit: (r: Rect) => (lite ? { opacity: 0 } : { clipPath: clip(r, 22), opacity: 0.4 }) }}
              transition={{ duration: lite ? 0.35 : 0.75, ease: [0.76, 0, 0.18, 1] }}
              onAnimationComplete={(def) => {
                if (!view || typeof def !== 'object') return;
                if (lite ? 'opacity' in def && def.opacity === 1 : 'clipPath' in def && def.clipPath === clip(FULL, 0)) setHomeHidden(true);
              }}
            >
              <ProductPage
                index={view.p}
                chapter={view.c}
                dir={dir}
                first={first}
                onChapter={goChapter}
                onNext={next}
                onPrev={prev}
                onProduct={goProduct}
                onHome={close}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
