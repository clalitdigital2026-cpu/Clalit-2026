import { animate, motion, useMotionValue } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { ArchitectDef, SymbolId } from '../config/types';
import { SYMBOLS } from '../config/types';
import { pick } from '../lib/random';
import { sound } from '../lib/audio';
import { SymbolArt } from './SymbolArt';
import { isLite } from '../lib/device';

const LITE = isLite();

export const CELL = 190;
export const WIN_H = 330;
const OFFSET = (WIN_H - CELL) / 2;
const yFor = (k: number) => -k * CELL + OFFSET;

interface Props {
  index: number;
  architects: ArchitectDef[];
  /** increments every spin */
  spinToken: number;
  target: SymbolId;
  duration: number;
  reduced: boolean;
  highlight: boolean;
  dim: boolean;
  drift: boolean;
  onStop: (index: number) => void;
}

/**
 * One reel. It never decides anything: it receives the pre-computed target symbol and animates to it.
 * The strip moves downward like a real mechanical reel and lands with a small overshoot.
 */
export function Reel({ index, architects, spinToken, target, duration, reduced, highlight, dim, drift, onStop }: Props) {
  const [strip, setStrip] = useState<SymbolId[]>(() => [pick(SYMBOLS), pick(SYMBOLS), target, pick(SYMBOLS)]);
  const [blur, setBlur] = useState(false);
  const y = useMotionValue(yFor(2));
  const lastCell = useRef(0);
  const onStopRef = useRef(onStop);
  onStopRef.current = onStop;

  useEffect(() => {
    if (spinToken === 0) return;
    // Build: [ .., target, ..randoms.., currentCenter, .. ] and travel from the bottom to the top index.
    const current = strip[2] ?? pick(SYMBOLS);
    const n = reduced ? 6 : 24 + index * 7;
    const mid: SymbolId[] = Array.from({ length: n }, () => pick(SYMBOLS));
    const next: SymbolId[] = [pick(SYMBOLS), pick(SYMBOLS), target, ...mid, current, pick(SYMBOLS)];
    const startK = next.length - 2;
    setStrip(next);
    y.set(yFor(startK));
    lastCell.current = startK;
    setBlur(!reduced && !LITE);
    const blurOff = window.setTimeout(() => setBlur(false), duration * 1000 * 0.72);
    const unsub = y.on('change', (v) => {
      const k = Math.round((OFFSET - v) / CELL);
      if (k !== lastCell.current) {
        lastCell.current = k;
        if (index === 0 || k % 2 === 0) sound.tick(1 + index * 0.15);
      }
    });
    const controls = animate(y, yFor(2), {
      duration,
      ease: reduced ? 'easeOut' : [0.12, 0.55, 0.22, 1.035],
      onComplete: () => {
        sound.reelStop(index);
        onStopRef.current(index);
      },
    });
    return () => {
      controls.stop();
      unsub();
      window.clearTimeout(blurOff);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spinToken]);

  const cells = useMemo(
    () =>
      strip.map((s, k) => (
        <div key={k} className="reel-cell" style={{ height: CELL }}>
          <SymbolArt id={s} architects={architects} size={150} />
        </div>
      )),
    [strip, architects],
  );

  return (
    <div className={`reel-window ${highlight ? 'reel-win' : ''} ${dim ? 'reel-dim' : ''}`} style={{ height: WIN_H }}>
      <div className={drift ? 'reel-drift' : ''} style={{ animationDelay: `${index * -1.3}s` }}>
        <motion.div style={{ y, filter: blur ? 'blur(3px)' : 'none' }}>{cells}</motion.div>
      </div>
      <div className="reel-shade" />
    </div>
  );
}
