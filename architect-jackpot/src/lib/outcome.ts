/**
 * Outcome engine — decides the result of a spin BEFORE any animation runs.
 * The reels are only a visualisation of the decision made here.
 */
import type { Outcome, OutcomeKind, Settings, SymbolId } from '../config/types';
import { SYMBOLS } from '../config/types';
import { pick, rand } from './random';

export function normalizeOdds(s: Pick<Settings, 'pWin' | 'pPuzzle' | 'pLose'>) {
  const total = s.pWin + s.pPuzzle + s.pLose;
  if (total <= 0) return { pWin: 0, pPuzzle: 0, pLose: 100 };
  return { pWin: (s.pWin / total) * 100, pPuzzle: (s.pPuzzle / total) * 100, pLose: (s.pLose / total) * 100 };
}

export function pickKind(settings: Settings, prizesLeft: number, roll = Math.random() * 100): OutcomeKind {
  if (settings.demoMode && settings.forcedOutcome !== 'none') return settings.forcedOutcome;
  // No prizes left: no jackpots and no puzzle missions (in demo mode the inventory is ignored).
  if (prizesLeft <= 0 && !settings.demoMode) return 'lose';
  const o = normalizeOdds(settings);
  if (roll < o.pWin) return 'jackpot';
  if (roll < o.pWin + o.pPuzzle) return 'puzzle';
  return 'lose';
}

/** A losing combination: never three identical symbols. Often a teasing near-miss. */
export function losingReels(): [SymbolId, SymbolId, SymbolId] {
  const r = Math.random();
  if (r < 0.45) {
    // near miss: first two match, third is different (maximum tension)
    const a = pick(SYMBOLS);
    let c = pick(SYMBOLS);
    while (c === a) c = pick(SYMBOLS);
    return [a, a, c];
  }
  if (r < 0.6) {
    const a = pick(SYMBOLS);
    let b = pick(SYMBOLS);
    while (b === a) b = pick(SYMBOLS);
    return rand(2) ? [a, b, a] : [b, a, a];
  }
  const out: SymbolId[] = [];
  while (out.length < 3) {
    const s = pick(SYMBOLS);
    if (!out.includes(s)) out.push(s);
  }
  return out as [SymbolId, SymbolId, SymbolId];
}

export function decideOutcome(settings: Settings, prizesLeft: number, architectCount = 5): Outcome {
  const kind = pickKind(settings, prizesLeft);
  if (kind === 'jackpot') {
    const a = rand(architectCount);
    const s = `a${a}` as SymbolId;
    return { kind, reels: [s, s, s], architect: a };
  }
  if (kind === 'puzzle') return { kind, reels: ['puzzle', 'puzzle', 'puzzle'], architect: rand(architectCount) };
  const reels = losingReels();
  return { kind, reels };
}

export function isTriple(r: SymbolId[]) {
  return r[0] === r[1] && r[1] === r[2];
}
