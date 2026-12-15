import { useEffect, useRef } from 'react';

const EVENTS = ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart'] as const;

/** Calls onIdle after `ms` without input, and onActive on the first input afterwards. */
export function useIdle(ms: number, onIdle: () => void, onActive: () => void) {
  const idle = useRef(false);
  const cb = useRef({ onIdle, onActive });
  cb.current = { onIdle, onActive };

  useEffect(() => {
    let timer = window.setTimeout(fire, ms);
    function fire() {
      idle.current = true;
      cb.current.onIdle();
    }
    function activity() {
      if (idle.current) {
        idle.current = false;
        cb.current.onActive();
      }
      window.clearTimeout(timer);
      timer = window.setTimeout(fire, ms);
    }
    EVENTS.forEach((e) => window.addEventListener(e, activity, { passive: true, capture: true }));
    return () => {
      window.clearTimeout(timer);
      EVENTS.forEach((e) => window.removeEventListener(e, activity, { capture: true }));
    };
  }, [ms]);
}
