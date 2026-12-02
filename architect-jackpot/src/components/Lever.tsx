import { animate, motion, useMotionValue, useTransform } from 'framer-motion';
import { forwardRef, useImperativeHandle, useRef } from 'react';
import { sound } from '../lib/audio';

const TRAVEL = 300; // px the ball can travel down
const TRIGGER = 190;
const ROD_TOP = 0;
const PIVOT = 300; // y of the pivot (mount) inside the lever box

export interface LeverHandle {
  pull: () => void;
}

/** Big mechanical lever with a red ball. Drag it down (mouse / touch) or click it. */
export const Lever = forwardRef<LeverHandle, { disabled: boolean; onPull: () => void; reduced: boolean }>(function Lever(
  { disabled, onPull, reduced },
  ref,
) {
  const y = useMotionValue(0);
  const busy = useRef(false);
  const fired = useRef(false);
  const dragStart = useRef<{ py: number; y: number } | null>(null);

  // rod goes from the ball to the pivot; when the ball passes the pivot the rod flips below
  const ballTop = useTransform(y, (v) => ROD_TOP + v);
  const rodTop = useTransform(y, (v) => Math.min(ROD_TOP + v + 30, PIVOT));
  const rodH = useTransform(y, (v) => Math.abs(PIVOT - (ROD_TOP + v + 30)));
  const scale = useTransform(y, [0, 150, TRAVEL], [1, 1.22, 1.05]);
  const rodW = useTransform(y, [0, 150, TRAVEL], [22, 28, 24]);

  const release = () => {
    animate(y, 0, reduced ? { duration: 0.2 } : { type: 'spring', stiffness: 260, damping: 11 });
    window.setTimeout(() => {
      busy.current = false;
    }, 450);
  };

  const fire = () => {
    if (fired.current) return;
    fired.current = true;
    sound.lever();
    onPull();
  };

  const pull = () => {
    if (busy.current || disabled) return;
    busy.current = true;
    fired.current = false;
    animate(y, TRAVEL, {
      duration: reduced ? 0.12 : 0.28,
      ease: 'easeIn',
      onComplete: () => {
        fire();
        release();
      },
    });
  };

  useImperativeHandle(ref, () => ({ pull }));

  const onPointerDown = (e: React.PointerEvent) => {
    if (disabled || busy.current) return;
    (e.target as Element).setPointerCapture?.(e.pointerId);
    dragStart.current = { py: e.clientY, y: y.get() };
    fired.current = false;
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragStart.current) return;
    const stage = document.querySelector('.stage') as HTMLElement | null;
    const scaleFactor = stage ? stage.getBoundingClientRect().width / stage.offsetWidth || 1 : 1;
    const dy = (e.clientY - dragStart.current.py) / scaleFactor;
    y.set(Math.max(0, Math.min(TRAVEL, dragStart.current.y + dy)));
  };
  const onPointerUp = () => {
    if (!dragStart.current) return;
    const moved = y.get();
    dragStart.current = null;
    if (moved < 8) {
      // treat as a tap -> full automatic pull
      pull();
      return;
    }
    busy.current = true;
    if (moved >= TRIGGER) fire();
    release();
  };

  return (
    <div className="lever" aria-hidden>
      {/* mount on the machine */}
      <div className="lever-mount" style={{ top: PIVOT - 70 }}>
        <div className="lever-mount-cap" />
      </div>
      <motion.div className="lever-rod" style={{ top: rodTop, height: rodH, width: rodW }} />
      <motion.button
        type="button"
        tabIndex={-1}
        className={`lever-ball ${disabled ? 'is-disabled' : ''}`}
        style={{ top: ballTop, scale }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        aria-label="משיכת הידית"
      />
    </div>
  );
});
