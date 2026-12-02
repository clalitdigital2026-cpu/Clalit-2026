export type Slot = 'head' | 'body' | 'legs' | 'shoes';
export const SLOTS: Slot[] = ['head', 'body', 'legs', 'shoes'];

export const SLOT_LABEL: Record<Slot, string> = {
  head: 'ראש',
  body: 'גוף וידיים',
  legs: 'רגליים',
  shoes: 'נעליים',
};

/**
 * Every character part lives on a shared 400px-wide canvas.
 * Strip heights (in canvas units). Uploaded PNGs should keep these proportions
 * (e.g. head 800x500, body 800x500, legs 800x380, shoes 800x180) with a transparent background.
 *
 * Fixed attachment points (canvas units, x from left):
 *  - head  : neck bottom-center at (200, 250), neck width ~44
 *  - body  : neck/collar top-center at (200, 0); waist at y=250 between x=135..265
 *  - legs  : hips at y=0 between x=135..265; ankles at y=190, centered on x=160 and x=240
 *  - shoes : ankles at y=0, centered on x=160 and x=240
 */
export const SLOT_H: Record<Slot, number> = { head: 250, body: 250, legs: 190, shoes: 90 };
export const CHAR_W = 400;
export const CHAR_H = SLOT_H.head + SLOT_H.body + SLOT_H.legs + SLOT_H.shoes; // 780

export type HairStyle = 'short' | 'curly' | 'bald' | 'long' | 'spiky';
export type Glasses = 'sun' | 'round' | 'square' | 'none';
export type Beard = 'stubble' | 'full' | 'none';
export type TopStyle = 'shirt' | 'blazer' | 'hoodie' | 'tie' | 'sweater' | 'polo' | 'zip';
export type ShoeStyle = 'loafer' | 'sneaker' | 'oxford' | 'boot';

/** Look of the built-in (temporary) illustrated architect. Used whenever no image was supplied. */
export interface ArchitectLook {
  skin: string;
  hair: string;
  hairStyle: HairStyle;
  glasses: Glasses;
  beard: Beard;
  top: string;
  topAccent: string;
  topStyle: TopStyle;
  pants: string;
  /** corduroy texture on the trousers */
  cord?: boolean;
  /** faded denim (jeans) */
  denim?: boolean;
  shoes: string;
  shoeStyle: ShoeStyle;
}

/** Optional image overrides for an architect. Any missing image falls back to the illustration. */
export interface ArchitectImages {
  /** Square portrait used in the slot machine windows and lists. */
  face?: string;
  /** Full reference image of the complete character (puzzle reference card). */
  full?: string;
  head?: string;
  body?: string;
  legs?: string;
  shoes?: string;
}

export interface ArchitectDef {
  id: string;
  name: string;
  role?: string;
  color: string;
  look: ArchitectLook;
  images: ArchitectImages;
  /** When true, `images.head` is a regular photo/portrait (not a cut-out part) and is drawn as a bobble-head. */
  headIsPortrait?: boolean;
}

export type OutcomeKind = 'jackpot' | 'puzzle' | 'lose';
export type SymbolId = 'a0' | 'a1' | 'a2' | 'a3' | 'a4' | 'puzzle';
export const SYMBOLS: SymbolId[] = ['a0', 'a1', 'a2', 'a3', 'a4', 'puzzle'];

export interface Outcome {
  kind: OutcomeKind;
  reels: [SymbolId, SymbolId, SymbolId];
  architect?: number;
}

export interface Settings {
  puzzleSeconds: number;
  pWin: number;
  pPuzzle: number;
  pLose: number;
  volume: number; // 0..1
  muted: boolean;
  reducedMotion: boolean;
  demoMode: boolean;
  forcedOutcome: 'none' | OutcomeKind;
  adminCode: string;
  showPartHints: boolean;
  idleSeconds: number;
}

export interface Stats {
  games: number;
  jackpots: number;
  losses: number;
  puzzles: number;
  puzzleWins: number;
  puzzleFails: number;
  prizesHanded: number;
}

export interface CustomPart {
  id: string;
  slot: Slot;
  label: string;
  imageKey: string;
}
