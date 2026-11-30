// Pure game logic. No browser / Firebase imports — this file is copied into functions/src/shared.
import type {
  Category, Difficulty, GameSession, GameStep, LeaderboardEntry, PrizeStep, PublicQuestion,
  Question, Settings, Shortage, GameSummary, EndReason,
} from './types';

export type Rng = () => number;

export function normalizeName(name: string): string {
  return name.replace(/\s+/g, ' ').trim();
}

export function playerKey(name: string, departmentId: string): string {
  return `${normalizeName(name).toLowerCase()}|${departmentId}`;
}

/** Stable, path-safe id for a player key (Hebrew names are not valid in every store's doc ids). */
export function hashKey(s: string): string {
  let h1 = 0x811c9dc5, h2 = 0x01000193 ^ s.length;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 16777619);
    h2 = Math.imul(h2 ^ c, 2246822519);
  }
  return 'p' + (h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0');
}

export function shuffle<T>(arr: T[], rng: Rng = Math.random): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function firstName(name: string): string {
  return normalizeName(name).split(' ')[0] || name;
}

export function fillTemplate(t: string, vars: Record<string, string | number>): string {
  return t.replace(/\{(\w+)\}/g, (_, k) => (k in vars ? String(vars[k]) : `{${k}}`));
}

/** Questions that may be used right now. Unapproved demo questions are only playable in demo mode. */
export function playableQuestions(questions: Question[], categories: Category[], settings: Pick<Settings, 'demoMode'>): Question[] {
  const activeCats = new Set(categories.filter((c) => c.active).map((c) => c.id));
  return questions.filter(
    (q) => q.active && activeCats.has(q.categoryId) && (settings.demoMode || !q.needsApproval),
  );
}

export function checkAvailability(pool: Question[], ladder: PrizeStep[]): Shortage[] {
  const out: Shortage[] = [];
  for (const d of ['easy', 'medium', 'hard'] as Difficulty[]) {
    const needed = ladder.filter((s) => s.difficulty === d).length;
    if (!needed) continue;
    const available = pool.filter((q) => q.difficulty === d).length;
    if (available < needed) out.push({ difficulty: d, needed, available, missing: needed - available });
  }
  return out;
}

export class ShortageError extends Error {
  constructor(public shortages: Shortage[]) {
    super('אין מספיק שאלות פעילות כדי להתחיל משחק');
  }
}

/**
 * Controlled random selection:
 * - matching difficulty per step, no repeats
 * - balanced categories: prefer categories that haven't appeared yet, then the least used
 * - avoid the same category twice in a row when possible
 * - prefer questions the player did not see in recent games
 */
export function selectQuestions(
  pool: Question[],
  ladder: PrizeStep[],
  recentQuestionIds: string[] = [],
  rng: Rng = Math.random,
): GameStep[] {
  const shortages = checkAvailability(pool, ladder);
  if (shortages.length) throw new ShortageError(shortages);

  const recent = new Set(recentQuestionIds);
  const used = new Set<string>();
  const catCount = new Map<string, number>();
  const allCats = Array.from(new Set(pool.map((q) => q.categoryId)));
  allCats.forEach((c) => catCount.set(c, 0));
  const steps: GameStep[] = [];
  let prevCat = '';

  // Reserve: how many steps of each difficulty remain (to know if a category can still appear later)
  for (let i = 0; i < ladder.length; i++) {
    const step = ladder[i];
    const candidates = pool.filter((q) => q.difficulty === step.difficulty && !used.has(q.id));
    const unseenCats = new Set(allCats.filter((c) => (catCount.get(c) ?? 0) === 0));

    let best: Question | null = null;
    let bestScore = -Infinity;
    for (const q of shuffle(candidates, rng)) {
      let s = 0;
      if (unseenCats.has(q.categoryId)) s += 100;
      s -= (catCount.get(q.categoryId) ?? 0) * 20;
      if (q.categoryId === prevCat) s -= 60;
      if (!recent.has(q.id)) s += 35;
      s += rng() * 10;
      if (s > bestScore) { bestScore = s; best = q; }
    }
    if (!best) throw new ShortageError(checkAvailability(pool, ladder));
    used.add(best.id);
    catCount.set(best.categoryId, (catCount.get(best.categoryId) ?? 0) + 1);
    prevCat = best.categoryId;
    steps.push({
      questionId: best.id,
      categoryId: best.categoryId,
      difficulty: step.difficulty,
      prize: step.amount,
      order: shuffle(['c', 'w0', 'w1', 'w2'], rng),
    });
  }
  return steps;
}

export function optionText(q: Question, id: string): string {
  if (id === 'c') return q.correct;
  return q.wrong[Number(id.slice(1))] ?? '';
}

export function toPublicQuestion(step: GameStep, q: Question, index: number, ladder: { prize: number }[]): PublicQuestion {
  return {
    index,
    questionId: q.id,
    categoryId: step.categoryId,
    difficulty: step.difficulty,
    prize: step.prize,
    previousPrize: index > 0 ? ladder[index - 1].prize : 0,
    text: q.text,
    imageUrl: q.imageUrl,
    options: step.order.map((id) => optionText(q, id)),
  };
}

/** Score kept after answering question `index` (0-based). Prize amounts are cumulative, not additive. */
export function scoreAfter(steps: { prize: number }[], index: number, correct: boolean): number {
  if (correct) return steps[index].prize;
  return index > 0 ? steps[index - 1].prize : 0;
}

export interface AnswerOutcome {
  correct: boolean;
  correctChoice: number;
  score: number;
  finished: boolean;
  endReason?: EndReason;
}

/** Apply an answer to a session (mutates a copy). Idempotent: re-answering an index returns the stored outcome. */
export function applyAnswer(
  session: GameSession,
  index: number,
  choice: number | null,
  timeMs: number,
  now: number,
): { session: GameSession; outcome: AnswerOutcome; duplicate: boolean } {
  const step = session.steps[index];
  if (!step) throw new Error('שאלה לא קיימת');
  const correctChoice = step.order.indexOf('c');
  const existing = session.answers.find((a) => a.index === index);
  if (existing || session.status === 'finished') {
    const a = existing;
    return {
      session,
      duplicate: true,
      outcome: {
        correct: !!a?.correct,
        correctChoice,
        score: session.score,
        finished: session.status === 'finished',
        endReason: session.endReason,
      },
    };
  }
  if (index !== session.answers.length) throw new Error('סדר תשובות לא תקין');

  const safeTime = Math.max(0, Math.min(Math.round(timeMs || 0), 10 * 60 * 1000));
  const correct = choice !== null && choice === correctChoice;
  const s: GameSession = {
    ...session,
    answers: [...session.answers, { index, choice, correct, timeMs: safeTime }],
    totalTimeMs: session.totalTimeMs + safeTime,
  };
  s.score = scoreAfter(s.steps, index, correct);
  s.correctCount = session.correctCount + (correct ? 1 : 0);
  let endReason: EndReason | undefined;
  if (!correct) endReason = choice === null ? 'timeout' : 'wrong';
  else if (index === s.steps.length - 1) endReason = 'won';
  if (endReason) {
    s.status = 'finished';
    s.endReason = endReason;
    s.won = endReason === 'won';
    s.endedAt = now;
  }
  return {
    session: s,
    duplicate: false,
    outcome: { correct, correctChoice, score: s.score, finished: !!endReason, endReason },
  };
}

export function compareEntries(a: { score: number; timeMs: number }, b: { score: number; timeMs: number }): number {
  if (b.score !== a.score) return b.score - a.score;
  return a.timeMs - b.timeMs;
}

export interface RankedEntry extends LeaderboardEntry { rank: number }

/** Sort by score desc, then total answer time asc. Identical score+time share a rank (1,1,3…). */
export function rankEntries(entries: LeaderboardEntry[]): RankedEntry[] {
  const sorted = entries.slice().sort((a, b) => compareEntries(a, b) || a.achievedAt - b.achievedAt);
  const out: RankedEntry[] = [];
  sorted.forEach((e, i) => {
    const prev = out[i - 1];
    const rank = prev && prev.score === e.score && prev.timeMs === e.timeMs ? prev.rank : i + 1;
    out.push({ ...e, rank });
  });
  return out;
}

export function isBetter(a: { score: number; timeMs: number }, b?: { score: number; timeMs: number } | null): boolean {
  if (!b) return true;
  return compareEntries(a, b) < 0;
}

/** Build/merge a leaderboard entry for a finished session. Returns the entry to store (best per player). */
export function mergeLeaderboard(prev: LeaderboardEntry | undefined, s: GameSession): { entry: LeaderboardEntry; improved: boolean } {
  const candidate: LeaderboardEntry = {
    key: s.playerKey,
    name: s.playerName,
    departmentId: s.departmentId,
    departmentName: s.departmentName,
    score: s.score,
    correctCount: s.correctCount,
    totalQuestions: s.steps.length,
    timeMs: s.totalTimeMs,
    gameId: s.id,
    achievedAt: s.endedAt ?? Date.now(),
    won: s.won,
    isDemo: s.isDemo,
    attempts: (prev?.attempts ?? 0) + 1,
  };
  if (!prev || isBetter(candidate, prev)) return { entry: candidate, improved: true };
  return { entry: { ...prev, attempts: candidate.attempts, won: prev.won || s.won }, improved: false };
}

export function buildSummary(
  s: GameSession,
  prevEntry: LeaderboardEntry | undefined,
  othersBefore: LeaderboardEntry[],
  after: LeaderboardEntry[],
): GameSummary {
  const ranked = rankEntries(after);
  const me = ranked.find((e) => e.key === s.playerKey);
  const prevTop = othersBefore.filter((e) => e.key !== s.playerKey).sort(compareEntries)[0];
  const thisRun = { score: s.score, timeMs: s.totalTimeMs };
  const thisRank = ranked.filter((e) => compareEntries(e, thisRun) < 0 && e.key !== s.playerKey).length + 1;
  return {
    gameId: s.id,
    score: s.score,
    correctCount: s.correctCount,
    total: s.steps.length,
    reached: s.answers.length,
    totalTimeMs: s.totalTimeMs,
    rank: me && me.gameId === s.id ? me.rank : thisRank,
    totalPlayers: ranked.length,
    personalBest: me?.score ?? s.score,
    previousBest: prevEntry ? prevEntry.score : null,
    isNewPersonalBest: !!prevEntry && isBetter(thisRun, prevEntry),
    isFirstPlace: !!me && me.rank === 1 && me.gameId === s.id && s.score > 0,
    brokeRecord: s.score > 0 && (!prevTop || isBetter(thisRun, prevTop)) && othersBefore.length > 0,
    won: s.won,
    endReason: s.endReason ?? 'abandoned',
  };
}

export function formatPoints(n: number): string {
  return n.toLocaleString('en-US');
}

export function formatDuration(ms: number): string {
  const total = ms / 1000;
  if (total < 60) return `${total.toFixed(1)} שנ׳`;
  const m = Math.floor(total / 60);
  const s = Math.round(total % 60);
  return `${m}:${String(s).padStart(2, '0')} דק׳`;
}

export function uid(prefix = ''): string {
  const r = Math.random().toString(36).slice(2, 10);
  return prefix + Date.now().toString(36) + r;
}

/** Validate a question for the admin form. Returns Hebrew error messages. */
export function validateQuestion(q: Partial<Question>): string[] {
  const errs: string[] = [];
  if (!q.categoryId) errs.push('יש לבחור קטגוריה');
  if (!q.text?.trim()) errs.push('נוסח השאלה חובה');
  if (!q.difficulty) errs.push('יש לבחור רמת קושי');
  if (!q.correct?.trim()) errs.push('התשובה הנכונה חובה');
  const wrong = q.wrong ?? ['', '', ''];
  wrong.forEach((w, i) => { if (!w?.trim()) errs.push(`תשובה שגויה ${i + 1} חובה`); });
  const all = [q.correct ?? '', ...wrong].map((x) => normalizeName(x).toLowerCase()).filter(Boolean);
  if (new Set(all).size !== all.length) errs.push('יש תשובות זהות – כל ארבע התשובות צריכות להיות שונות');
  return errs;
}

export function sanitizeName(name: string): string {
  return normalizeName(name).slice(0, 40);
}
