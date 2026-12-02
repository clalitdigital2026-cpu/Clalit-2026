import { create } from 'zustand';
import type { ArchitectImages, CustomPart, Outcome, Settings, Slot, Stats } from '../config/types';
import { DEFAULT_PRIZES, DEFAULT_SETTINGS, EMPTY_STATS, PUZZLE_FAIL_TITLES } from '../config/gameConfig';
import { DEFAULT_TIPS } from '../config/tips';
import { decideOutcome } from '../lib/outcome';
import { pick, shuffle, uid } from '../lib/random';
import { clearImages, deleteImage, loadAllImages, loadJSON, putImage, saveJSON } from '../lib/storage';
import { sound } from '../lib/audio';

export type Phase =
  | 'ready'
  | 'spinning'
  | 'jackpot'
  | 'lose'
  | 'puzzle-intro'
  | 'puzzle'
  | 'puzzle-success'
  | 'puzzle-fail'
  | 'claim';

export type ImageSlot = keyof ArchitectImages;

export interface ArchitectOverride {
  name?: string;
  images: Partial<Record<ImageSlot, string>>; // image keys in IndexedDB
}

interface ActiveGame {
  phase: Phase;
  gameId: string;
  outcome: Outcome | null;
  prizeSource: 'jackpot' | 'puzzle' | null;
  tip: string;
  failTitle: string;
}

interface State extends ActiveGame {
  booted: boolean;
  settings: Settings;
  stats: Stats;
  prizesLeft: number;
  prizesTotal: number;
  tips: string[];
  tipBag: number[];
  overrides: ArchitectOverride[];
  customParts: CustomPart[];
  images: Record<string, string>;
  recorded: string[];
  attract: boolean;
  lastActivity: number;
  /** Snapshot of the final puzzle assembly (for the fail / success screen). */
  puzzleResult: Record<Slot, string> | null;

  boot: () => Promise<void>;
  touch: () => void;
  setAttract: (v: boolean) => void;
  spin: () => Outcome | null;
  spinFinished: () => void;
  startPuzzle: () => void;
  puzzleSolved: (result: Record<Slot, string>) => void;
  puzzleTimeout: (result: Record<Slot, string>) => void;
  claimPrize: () => void;
  confirmHandout: () => void;
  finishRound: () => void;

  updateSettings: (p: Partial<Settings>) => void;
  setPrizes: (left: number, total?: number) => void;
  resetStats: () => void;
  resetForEvent: () => void;
  abortGame: () => void;
  setArchitectName: (i: number, name: string) => void;
  setArchitectImage: (i: number, slot: ImageSlot, dataUrl: string | null) => Promise<void>;
  addCustomPart: (slot: Slot, label: string, dataUrl: string) => Promise<void>;
  removeCustomPart: (id: string) => Promise<void>;
  setTips: (tips: string[]) => void;
  clearUploads: () => Promise<void>;
}

const IDLE_GAME: ActiveGame = { phase: 'ready', gameId: '', outcome: null, prizeSource: null, tip: '', failTitle: '' };

function persistActive(s: ActiveGame) {
  saveJSON('active', { phase: s.phase, gameId: s.gameId, outcome: s.outcome, prizeSource: s.prizeSource, tip: s.tip, failTitle: s.failTitle });
}

/** Restore an interrupted game after a refresh: never lose a pending prize. */
function restoreActive(a: ActiveGame | null): ActiveGame {
  if (!a || !a.outcome) return IDLE_GAME;
  switch (a.phase) {
    case 'spinning':
      if (a.outcome.kind === 'jackpot') return { ...a, phase: 'jackpot', prizeSource: 'jackpot' };
      if (a.outcome.kind === 'puzzle') return { ...a, phase: 'puzzle-intro' };
      return IDLE_GAME;
    case 'jackpot':
    case 'claim':
    case 'puzzle-success':
      return a;
    case 'puzzle':
    case 'puzzle-intro':
      return { ...a, phase: 'puzzle-intro' };
    default:
      return IDLE_GAME;
  }
}

export const useGame = create<State>((set, get) => {
  /** Record a statistic exactly once per game id (prevents double-counting / double prize deduction). */
  const record = (kind: string, fn: (s: State) => Partial<State>) => {
    const s = get();
    if (s.settings.demoMode) return;
    const key = `${s.gameId}:${kind}`;
    if (s.recorded.includes(key)) return;
    const patch = fn(s);
    const recorded = [...s.recorded, key].slice(-200);
    set({ ...patch, recorded });
    const n = get();
    saveJSON('stats', n.stats);
    saveJSON('prizes', { left: n.prizesLeft, total: n.prizesTotal });
    saveJSON('recorded', recorded);
  };

  const nextTip = (): string => {
    const s = get();
    if (!s.tips.length) return 'אין טיפים במאגר. גם זה טיפ.';
    let bag = s.tipBag.filter((i) => i < s.tips.length);
    if (!bag.length) bag = shuffle(s.tips.map((_, i) => i));
    const [i, ...rest] = bag;
    set({ tipBag: rest });
    saveJSON('tipBag', rest);
    return s.tips[i];
  };

  const go = (patch: Partial<State>) => {
    set({ ...patch, lastActivity: Date.now() });
    persistActive(get());
  };

  return {
    ...IDLE_GAME,
    booted: false,
    settings: { ...DEFAULT_SETTINGS },
    stats: { ...EMPTY_STATS },
    prizesLeft: DEFAULT_PRIZES,
    prizesTotal: DEFAULT_PRIZES,
    tips: DEFAULT_TIPS,
    tipBag: [],
    overrides: [],
    customParts: [],
    images: {},
    recorded: [],
    attract: false,
    lastActivity: Date.now(),
    puzzleResult: null,

    boot: async () => {
      const settings = { ...DEFAULT_SETTINGS, ...loadJSON<Partial<Settings>>('settings', {}) };
      const prizes = loadJSON('prizes', { left: DEFAULT_PRIZES, total: DEFAULT_PRIZES });
      const active = restoreActive(loadJSON<ActiveGame | null>('active', null));
      const images = await loadAllImages();
      set({
        settings,
        stats: { ...EMPTY_STATS, ...loadJSON<Partial<Stats>>('stats', {}) },
        prizesLeft: prizes.left,
        prizesTotal: prizes.total,
        tips: loadJSON('tips', DEFAULT_TIPS),
        tipBag: loadJSON('tipBag', []),
        overrides: loadJSON('overrides', []),
        customParts: loadJSON('customParts', []),
        recorded: loadJSON('recorded', []),
        images,
        ...active,
        booted: true,
      });
      sound.setVolume(settings.volume, settings.muted);
    },

    touch: () => set({ lastActivity: Date.now(), attract: false }),
    setAttract: (v) => set({ attract: v }),

    spin: () => {
      const s = get();
      if (s.phase !== 'ready') return null; // blocks double clicks / parallel games
      const outcome = decideOutcome(s.settings, s.prizesLeft);
      const gameId = uid();
      set({ gameId, outcome, attract: false });
      record('game', (st) => ({ stats: { ...st.stats, games: st.stats.games + 1 } }));
      // A jackpot reserves its prize at decision time, so a refresh can never double-award it.
      if (outcome.kind === 'jackpot') record('prize', (st) => ({ prizesLeft: Math.max(0, st.prizesLeft - 1) }));
      go({ phase: 'spinning', prizeSource: null, tip: '', failTitle: '' });
      return outcome;
    },

    spinFinished: () => {
      const s = get();
      if (s.phase !== 'spinning' || !s.outcome) return;
      if (s.outcome.kind === 'jackpot') {
        record('jackpot', (st) => ({ stats: { ...st.stats, jackpots: st.stats.jackpots + 1 } }));
        go({ phase: 'jackpot', prizeSource: 'jackpot' });
      } else if (s.outcome.kind === 'puzzle') {
        record('puzzle', (st) => ({ stats: { ...st.stats, puzzles: st.stats.puzzles + 1 } }));
        go({ phase: 'puzzle-intro' });
      } else {
        record('lose', (st) => ({ stats: { ...st.stats, losses: st.stats.losses + 1 } }));
        go({ phase: 'lose', tip: nextTip() });
      }
    },

    startPuzzle: () => {
      if (get().phase !== 'puzzle-intro') return;
      go({ phase: 'puzzle', puzzleResult: null });
    },

    puzzleSolved: (result) => {
      if (get().phase !== 'puzzle') return;
      record('puzzle-win', (st) => ({
        stats: { ...st.stats, puzzleWins: st.stats.puzzleWins + 1 },
        prizesLeft: Math.max(0, st.prizesLeft - 1),
      }));
      go({ phase: 'puzzle-success', prizeSource: 'puzzle', puzzleResult: result });
    },

    puzzleTimeout: (result) => {
      if (get().phase !== 'puzzle') return;
      record('puzzle-fail', (st) => ({ stats: { ...st.stats, puzzleFails: st.stats.puzzleFails + 1 } }));
      go({ phase: 'puzzle-fail', failTitle: pick(PUZZLE_FAIL_TITLES), tip: nextTip(), puzzleResult: result });
    },

    claimPrize: () => {
      const p = get().phase;
      if (p !== 'jackpot' && p !== 'puzzle-success') return;
      go({ phase: 'claim' });
    },

    confirmHandout: () => {
      if (get().phase !== 'claim') return;
      record('handout', (st) => ({ stats: { ...st.stats, prizesHanded: st.stats.prizesHanded + 1 } }));
      go({ ...IDLE_GAME, puzzleResult: null });
    },

    finishRound: () => {
      const p = get().phase;
      if (p !== 'lose' && p !== 'puzzle-fail') return;
      go({ ...IDLE_GAME, puzzleResult: null });
    },

    /* ---------------- operator actions ---------------- */
    updateSettings: (p) => {
      const settings = { ...get().settings, ...p };
      set({ settings });
      saveJSON('settings', settings);
      sound.setVolume(settings.volume, settings.muted);
    },
    setPrizes: (left, total) => {
      const prizesLeft = Math.max(0, Math.floor(left));
      const prizesTotal = Math.max(prizesLeft, Math.floor(total ?? get().prizesTotal));
      set({ prizesLeft, prizesTotal });
      saveJSON('prizes', { left: prizesLeft, total: prizesTotal });
    },
    resetStats: () => {
      set({ stats: { ...EMPTY_STATS }, recorded: [] });
      saveJSON('stats', EMPTY_STATS);
      saveJSON('recorded', []);
    },
    resetForEvent: () => {
      const s = get();
      set({ stats: { ...EMPTY_STATS }, recorded: [], prizesLeft: s.prizesTotal, tipBag: [], ...IDLE_GAME, puzzleResult: null, attract: false });
      saveJSON('stats', EMPTY_STATS);
      saveJSON('recorded', []);
      saveJSON('tipBag', []);
      saveJSON('prizes', { left: s.prizesTotal, total: s.prizesTotal });
      persistActive(get());
    },
    abortGame: () => {
      go({ ...IDLE_GAME, puzzleResult: null });
    },
    setArchitectName: (i, name) => {
      const overrides = [...get().overrides];
      overrides[i] = { images: overrides[i]?.images ?? {}, name };
      set({ overrides });
      saveJSON('overrides', overrides);
    },
    setArchitectImage: async (i, slot, dataUrl) => {
      const key = `arch-${i}-${slot}`;
      const images = { ...get().images };
      const overrides = [...get().overrides];
      const cur: ArchitectOverride = { name: overrides[i]?.name, images: overrides[i]?.images ?? {} };
      if (dataUrl) {
        await putImage(key, dataUrl).catch(() => undefined);
        images[key] = dataUrl;
        cur.images = { ...cur.images, [slot]: key };
      } else {
        await deleteImage(key).catch(() => undefined);
        delete images[key];
        const rest = { ...cur.images };
        delete rest[slot];
        cur.images = rest;
      }
      overrides[i] = cur;
      set({ images, overrides });
      saveJSON('overrides', overrides);
    },
    addCustomPart: async (slot, label, dataUrl) => {
      const id = uid();
      const key = `custom-${id}`;
      await putImage(key, dataUrl).catch(() => undefined);
      const customParts = [...get().customParts, { id, slot, label, imageKey: key }];
      set({ customParts, images: { ...get().images, [key]: dataUrl } });
      saveJSON('customParts', customParts);
    },
    removeCustomPart: async (id) => {
      const part = get().customParts.find((p) => p.id === id);
      if (part) await deleteImage(part.imageKey).catch(() => undefined);
      const customParts = get().customParts.filter((p) => p.id !== id);
      set({ customParts });
      saveJSON('customParts', customParts);
    },
    setTips: (tips) => {
      const clean = tips.map((t) => t.trim()).filter(Boolean);
      set({ tips: clean, tipBag: [] });
      saveJSON('tips', clean);
      saveJSON('tipBag', []);
    },
    clearUploads: async () => {
      await clearImages().catch(() => undefined);
      set({ images: {}, overrides: get().overrides.map((o) => ({ name: o?.name, images: {} })), customParts: [] });
      saveJSON('overrides', get().overrides);
      saveJSON('customParts', []);
    },
  };
});
