import { useMemo } from 'react';
import type { ArchitectDef, Slot } from '../config/types';
import { SLOTS } from '../config/types';
import { ARCHITECTS } from '../config/gameConfig';
import { useGame } from '../store/gameStore';
import {
  COMIC_BODIES, COMIC_HEADS, COMIC_LEGS, COMIC_SHOES,
  architectBody, architectHead, architectLegs, architectShoes, portraitHead,
  type PartRender,
} from './svgParts';

export interface PartOption {
  id: string;
  label: string;
  /** index of the architect this part belongs to (undefined for comic parts) */
  owner?: number;
  render?: PartRender;
  image?: string;
}

/** Architects merged with operator overrides (names + uploaded images). */
export function useArchitects(): ArchitectDef[] {
  const overrides = useGame((s) => s.overrides);
  const images = useGame((s) => s.images);
  return useMemo(
    () =>
      ARCHITECTS.map((a, i) => {
        const o = overrides[i];
        if (!o) return a;
        const up: ArchitectDef['images'] = {};
        for (const [slot, key] of Object.entries(o.images ?? {})) {
          if (key && images[key]) up[slot as keyof ArchitectDef['images']] = images[key];
        }
        return {
          ...a,
          name: o.name?.trim() || a.name,
          images: { ...a.images, ...up },
          // An uploaded head is assumed to be a proper cut-out part.
          headIsPortrait: up.head ? false : a.headIsPortrait,
        };
      }),
    [overrides, images],
  );
}

function architectPart(a: ArchitectDef, i: number, slot: Slot): PartOption {
  const img = a.images[slot];
  const base = { id: `${a.id}-${slot}`, label: a.name, owner: i };
  if (slot === 'head') {
    if (img && a.headIsPortrait) return { ...base, render: portraitHead(img, a.look.skin) };
    if (img) return { ...base, image: img };
    return { ...base, render: architectHead(a.look) };
  }
  if (img) return { ...base, image: img };
  const fn = slot === 'body' ? architectBody : slot === 'legs' ? architectLegs : architectShoes;
  return { ...base, render: fn(a.look) };
}

const COMIC: Record<Slot, { id: string; label: string; render: PartRender }[]> = {
  head: COMIC_HEADS,
  body: COMIC_BODIES,
  legs: COMIC_LEGS,
  shoes: COMIC_SHOES,
};

/** All selectable options per strip: architects interleaved with comic parts (+ operator uploads). */
export function useParts(): Record<Slot, PartOption[]> {
  const architects = useArchitects();
  const custom = useGame((s) => s.customParts);
  const images = useGame((s) => s.images);
  return useMemo(() => {
    const out = {} as Record<Slot, PartOption[]>;
    for (const slot of SLOTS) {
      const arch = architects.map((a, i) => architectPart(a, i, slot));
      const comic: PartOption[] = [
        ...COMIC[slot].map((c) => ({ id: c.id, label: c.label, render: c.render })),
        ...custom.filter((c) => c.slot === slot && images[c.imageKey]).map((c) => ({ id: c.id, label: c.label, image: images[c.imageKey] })),
      ];
      const list: PartOption[] = [];
      const n = Math.max(arch.length, comic.length);
      for (let k = 0; k < n; k++) {
        if (arch[k]) list.push(arch[k]);
        if (comic[k]) list.push(comic[k]);
      }
      out[slot] = list;
    }
    return out;
  }, [architects, custom, images]);
}

export function correctSet(parts: Record<Slot, PartOption[]>, architect: number): Record<Slot, PartOption> {
  const out = {} as Record<Slot, PartOption>;
  for (const slot of SLOTS) out[slot] = parts[slot].find((p) => p.owner === architect) ?? parts[slot][0];
  return out;
}
