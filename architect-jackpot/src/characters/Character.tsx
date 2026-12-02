import { useId } from 'react';
import type { Slot } from '../config/types';
import { CHAR_H, CHAR_W, SLOT_H, SLOTS } from '../config/types';
import type { PartOption } from './registry';

/** z-order: legs < shoes < head < body (collar overlaps neck, belt overlaps hips) */
export const SLOT_Z: Record<Slot, number> = { legs: 1, shoes: 2, head: 3, body: 4 };
export const SLOT_TOP: Record<Slot, number> = {
  head: 0,
  body: SLOT_H.head,
  legs: SLOT_H.head + SLOT_H.body,
  shoes: SLOT_H.head + SLOT_H.body + SLOT_H.legs,
};

/** Draws a single part inside its own strip-sized SVG (overflow visible so parts overlap naturally). */
export function PartSvg({ part, slot, className }: { part: PartOption; slot: Slot; className?: string }) {
  const u = 'p' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const h = SLOT_H[slot];
  return (
    <svg viewBox={`0 0 ${CHAR_W} ${h}`} width="100%" height="100%" overflow="visible" className={className} aria-hidden>
      {part.render ? (
        part.render(u)
      ) : part.image ? (
        <image href={part.image} x="0" y="0" width={CHAR_W} height={h} preserveAspectRatio="xMidYMid meet" />
      ) : null}
    </svg>
  );
}

/** A complete character assembled from four parts. `width` in px; height follows the canvas ratio. */
export function Character({ parts, width, fullImage }: { parts: Record<Slot, PartOption>; width: number; fullImage?: string }) {
  const scale = width / CHAR_W;
  if (fullImage) {
    return <img src={fullImage} alt="" style={{ width, height: CHAR_H * scale, objectFit: 'contain' }} draggable={false} />;
  }
  return (
    <div style={{ position: 'relative', width, height: CHAR_H * scale }}>
      {SLOTS.map((slot) => (
        <div
          key={slot}
          style={{ position: 'absolute', left: 0, width, top: SLOT_TOP[slot] * scale, height: SLOT_H[slot] * scale, zIndex: SLOT_Z[slot] }}
        >
          <PartSvg part={parts[slot]} slot={slot} />
        </div>
      ))}
    </div>
  );
}
