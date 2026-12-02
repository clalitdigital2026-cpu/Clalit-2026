/**
 * ARCHITECT JACKPOT — central configuration.
 *
 * To replace characters with real artwork:
 *  1. Drop the files into src/assets/architects/architect-N/ (face.png, full.png, head.png, body.png, legs.png, shoes.png)
 *  2. Import them below and set them on the architect's `images`.
 *  3. Rebuild. (Or upload them at runtime from the operator screen — no rebuild needed.)
 *
 * Anything left undefined falls back to the built-in illustrated placeholder.
 */
import type { ArchitectDef, Settings, Stats } from './types';
import clalitLogo from '../assets/logo/clalit-logo.png';
import sagiHead from '../assets/architects/architect-1/head.webp';
import udiHead from '../assets/architects/architect-2/head.webp';
import abirazHead from '../assets/architects/architect-3/head.webp';

export const GAME_TITLE = 'ARCHITECT JACKPOT';
export const GAME_SLOGAN = 'גם למזל צריך ארכיטקטורה.';
export const EVENT_LINE = 'חטיבת מערכות מידע ודיגיטל · כנס תוכניות העבודה';

export const ASSETS = {
  logo: clalitLogo,
  /** Optional sound files. Leave undefined to use the built-in synthesized sounds (works offline). */
  sounds: {} as Partial<Record<'lever' | 'spin' | 'stop' | 'win' | 'lose' | 'puzzle' | 'tick' | 'success' | 'fail', string>>,
};

export const ARCHITECTS: ArchitectDef[] = [
  {
    id: 'architect-1',
    name: 'שגיא',
    role: 'ארכיטקט',
    color: '#1BB7E6',
    look: {
      skin: '#D9A27A', hair: '#5B5A58', hairStyle: 'short', glasses: 'sun', beard: 'stubble',
      top: '#1B2440', topAccent: '#2E3A60', topStyle: 'shirt',
      pants: '#3A4A6B', shoes: '#7A4A26', shoeStyle: 'loafer',
    },
    images: { face: sagiHead, head: sagiHead },
  },
  {
    id: 'architect-2',
    name: 'אודי שטרנפלד',
    role: 'ארכיטקט',
    color: '#00A651',
    look: {
      skin: '#D7A27C', hair: '#4A4643', hairStyle: 'bald', glasses: 'none', beard: 'stubble',
      top: '#5E6658', topAccent: '#1F2A44', topStyle: 'polo',
      pants: '#9C6B2E', cord: true, shoes: '#6B4226', shoeStyle: 'oxford',
    },
    images: { face: udiHead, head: udiHead },
  },
  {
    id: 'architect-3',
    name: 'אבירז שמואלוף',
    role: 'ארכיטקט',
    color: '#F5B700',
    look: {
      skin: '#E2AE8A', hair: '#6E6660', hairStyle: 'bald', glasses: 'none', beard: 'stubble',
      top: '#B8ADA2', topAccent: '#FAFAFA', topStyle: 'zip',
      pants: '#6F93B8', denim: true, shoes: '#5A2E1C', shoeStyle: 'oxford',
    },
    images: { face: abirazHead, head: abirazHead },
  },
  {
    id: 'architect-4',
    name: 'ארכיטקט 4',
    role: 'ארכיטקט',
    color: '#B06CFF',
    look: {
      skin: '#F3CFB3', hair: '#C2552C', hairStyle: 'bald', glasses: 'square', beard: 'none',
      top: '#F7F8FB', topAccent: '#7B3FE4', topStyle: 'tie',
      pants: '#1E1E24', shoes: '#151515', shoeStyle: 'oxford',
    },
    images: {},
  },
  {
    id: 'architect-5',
    name: 'ארכיטקט 5',
    role: 'ארכיטקטית',
    color: '#FF7A3D',
    look: {
      skin: '#EAB892', hair: '#E3B54A', hairStyle: 'long', glasses: 'none', beard: 'none',
      top: '#F07A2E', topAccent: '#FFD7B8', topStyle: 'sweater',
      pants: '#5C88C4', shoes: '#E8B43A', shoeStyle: 'boot',
    },
    images: {},
  },
];

/** Sagi's head image is a photo portrait cut-out, drawn as a bobble-head. */
ARCHITECTS[0].headIsPortrait = true;
ARCHITECTS[1].headIsPortrait = true;
ARCHITECTS[2].headIsPortrait = true;

export const DEFAULT_SETTINGS: Settings = {
  puzzleSeconds: 30,
  pWin: 10,
  pPuzzle: 35,
  pLose: 55,
  volume: 0.8,
  muted: false,
  reducedMotion: false,
  demoMode: false,
  forcedOutcome: 'none',
  adminCode: '2026',
  showPartHints: true,
  idleSeconds: 60,
};

export const DEFAULT_PRIZES = 50;

export const EMPTY_STATS: Stats = {
  games: 0, jackpots: 0, losses: 0, puzzles: 0, puzzleWins: 0, puzzleFails: 0, prizesHanded: 0,
};

export const IDLE_PHRASES = [
  'מרגישים שיש לכם מזל?',
  'חמישה ארכיטקטים. שלושה חלונות. פרס אחד.',
  'האם תצליחו להרכיב את הארכיטקטורה המושלמת?',
  'משכו בידית וגלו!',
];

export const PUZZLE_FAIL_TITLES = [
  'הארכיטקטורה דורשת שיפור.',
  'זה לא באג, זה פיצ׳ר.',
  'לא בטוח שזה יעבור לייצור.',
  'נדרש סבב תיקונים נוסף.',
  'המערכת עובדת. הארכיטקט קצת פחות.',
  'אושר בסביבת פיתוח בלבד.',
];
