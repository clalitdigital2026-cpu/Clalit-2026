import { describe, expect, it } from 'vitest';
import {
  applyAnswer, buildSummary, checkAvailability, mergeLeaderboard, playableQuestions, playerKey, rankEntries,
  scoreAfter, selectQuestions, ShortageError, validateQuestion, normalizeName, hashKey,
} from '../src/engine/core';
import { buildAiPrompt, parseAiAnswers } from '../src/engine/ai';
import { DEFAULT_LADDER, type GameSession, type LeaderboardEntry } from '../src/engine/types';
import { SEED_CATEGORIES, SEED_QUESTIONS } from '../src/data/seed';

const seeded = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const pool = playableQuestions(SEED_QUESTIONS, SEED_CATEGORIES, { demoMode: true });

function session(over: Partial<GameSession> = {}): GameSession {
  const steps = selectQuestions(pool, DEFAULT_LADDER, [], seeded(7));
  return {
    id: 'g1', playerName: 'דנה', playerKey: playerKey('דנה', 'd1'), departmentId: 'd1', departmentName: 'פיתוח', startedAt: 0,
    steps, answers: [], correctCount: 0, score: 0, totalTimeMs: 0, status: 'active', won: false, settingsVersion: 1, isDemo: false, ...over,
  };
}

describe('question selection', () => {
  it('has 44 demo questions, all awaiting approval', () => {
    expect(SEED_QUESTIONS.length).toBeGreaterThanOrEqual(40);
    expect(SEED_QUESTIONS.every((q) => q.needsApproval)).toBe(true);
  });

  it('demo questions are excluded in conference mode', () => {
    expect(playableQuestions(SEED_QUESTIONS, SEED_CATEGORIES, { demoMode: false })).toHaveLength(0);
  });

  it('matches difficulty per step, never repeats and covers all 4 categories', () => {
    for (let s = 1; s < 200; s++) {
      const steps = selectQuestions(pool, DEFAULT_LADDER, [], seeded(s));
      expect(steps).toHaveLength(10);
      steps.forEach((st, i) => expect(st.difficulty).toBe(DEFAULT_LADDER[i].difficulty));
      expect(new Set(steps.map((x) => x.questionId)).size).toBe(10);
      expect(new Set(steps.map((x) => x.categoryId)).size).toBe(4);
      for (let i = 1; i < steps.length; i++) expect(steps[i].categoryId).not.toBe(steps[i - 1].categoryId);
      steps.forEach((st) => { expect(st.order.slice().sort()).toEqual(['c', 'w0', 'w1', 'w2']); });
    }
  });

  it('randomizes the correct answer position', () => {
    const pos = new Set<number>();
    for (let s = 1; s < 60; s++) selectQuestions(pool, DEFAULT_LADDER, [], seeded(s)).forEach((st) => pos.add(st.order.indexOf('c')));
    expect(pos).toEqual(new Set([0, 1, 2, 3]));
  });

  it('prefers questions not seen in the previous game', () => {
    const first = selectQuestions(pool, DEFAULT_LADDER, [], seeded(3)).map((s) => s.questionId);
    const second = selectQuestions(pool, DEFAULT_LADDER, first, seeded(4)).map((s) => s.questionId);
    expect(second.filter((id) => first.includes(id)).length).toBe(0);
  });

  it('reports exact shortages and refuses to start', () => {
    const few = pool.filter((q) => q.difficulty !== 'hard').concat(pool.filter((q) => q.difficulty === 'hard').slice(0, 1));
    expect(checkAvailability(few, DEFAULT_LADDER)).toEqual([{ difficulty: 'hard', needed: 3, available: 1, missing: 2 }]);
    expect(() => selectQuestions(few, DEFAULT_LADDER)).toThrow(ShortageError);
  });
});

describe('scoring', () => {
  it('uses cumulative prizes and keeps the previous level on failure', () => {
    const steps = DEFAULT_LADDER.map((l) => ({ prize: l.amount }));
    expect(scoreAfter(steps, 0, false)).toBe(0);
    expect(scoreAfter(steps, 6, true)).toBe(50000);
    expect(scoreAfter(steps, 7, false)).toBe(50000);
    expect(scoreAfter(steps, 9, true)).toBe(1000000);
  });

  it('plays a full game: wrong answer ends it, duplicates are idempotent', () => {
    let s = session();
    for (let i = 0; i < 7; i++) {
      const c = s.steps[i].order.indexOf('c');
      s = applyAnswer(s, i, c, 1000, 1).session;
    }
    expect(s.score).toBe(50000);
    const wrong = (s.steps[7].order.indexOf('c') + 1) % 4;
    const r = applyAnswer(s, 7, wrong, 2000, 2);
    expect(r.outcome).toMatchObject({ correct: false, finished: true, endReason: 'wrong', score: 50000 });
    const again = applyAnswer(r.session, 7, wrong, 2000, 3);
    expect(again.duplicate).toBe(true);
    expect(again.session.answers).toHaveLength(8);
    expect(again.session.totalTimeMs).toBe(9000);
  });

  it('timeout ends the game', () => {
    const r = applyAnswer(session(), 0, null, 30000, 1);
    expect(r.outcome).toMatchObject({ correct: false, endReason: 'timeout', score: 0 });
  });

  it('winning all 10 = 1,000,000 and won flag', () => {
    let s = session();
    for (let i = 0; i < 10; i++) s = applyAnswer(s, i, s.steps[i].order.indexOf('c'), 500, 1).session;
    expect(s.score).toBe(1000000);
    expect(s.won).toBe(true);
    expect(s.endReason).toBe('won');
  });

  it('rejects answers out of order', () => {
    expect(() => applyAnswer(session(), 2, 0, 1, 1)).toThrow();
  });
});

describe('leaderboard', () => {
  const e = (key: string, score: number, timeMs: number, at = 0): LeaderboardEntry => ({
    key, name: key, departmentId: 'd', departmentName: 'd', score, correctCount: 0, totalQuestions: 10, timeMs, gameId: key + at, achievedAt: at, won: false, isDemo: false, attempts: 1,
  });

  it('ranks by score, then faster time; identical results share a rank', () => {
    const r = rankEntries([e('a', 5000, 30000), e('b', 5000, 20000), e('c', 10000, 90000), e('d', 5000, 20000), e('f', 100, 1)]);
    expect(r.map((x) => [x.key, x.rank])).toEqual([['c', 1], ['b', 2], ['d', 2], ['a', 4], ['f', 5]]);
  });

  it('keeps only the best result per player and counts attempts', () => {
    const first = mergeLeaderboard(undefined, session({ score: 5000, totalTimeMs: 10000, status: 'finished', endedAt: 1 }));
    const worse = mergeLeaderboard(first.entry, session({ id: 'g2', score: 1000, totalTimeMs: 1000, status: 'finished', endedAt: 2 }));
    expect(worse.improved).toBe(false);
    expect(worse.entry.score).toBe(5000);
    expect(worse.entry.attempts).toBe(2);
    const better = mergeLeaderboard(worse.entry, session({ id: 'g3', score: 5000, totalTimeMs: 8000, status: 'finished', endedAt: 3 }));
    expect(better.improved).toBe(true);
    expect(better.entry.gameId).toBe('g3');
    expect(better.entry.attempts).toBe(3);
  });

  it('builds a summary with rank, personal best and first place', () => {
    const s = session({ score: 25000, totalTimeMs: 40000, status: 'finished', endedAt: 5, endReason: 'wrong' });
    const others = [e('x', 50000, 1000), e('y', 10000, 1000)];
    const prev = { ...e(s.playerKey, 5000, 9000), key: s.playerKey };
    const after = [...others, mergeLeaderboard(prev, s).entry];
    const sum = buildSummary(s, prev, [...others, prev], after);
    expect(sum).toMatchObject({ rank: 2, totalPlayers: 3, isNewPersonalBest: true, previousBest: 5000, isFirstPlace: false });
  });

  it('normalizes names for grouping', () => {
    expect(normalizeName('  דנה   כהן ')).toBe('דנה כהן');
    expect(playerKey('דנה  כהן', 'd1')).toBe(playerKey(' דנה כהן', 'd1'));
    expect(hashKey(playerKey('דנה כהן', 'd1'))).toMatch(/^p[0-9a-f]{16}$/);
  });
});

describe('admin validation & AI parsing', () => {
  it('flags empty fields and duplicate answers', () => {
    expect(validateQuestion({ categoryId: 'a', text: 'ש', difficulty: 'easy', correct: 'X', wrong: ['x', 'b', 'c'] })).toContain('יש תשובות זהות – כל ארבע התשובות צריכות להיות שונות');
    expect(validateQuestion({ categoryId: 'a', text: '', difficulty: 'easy', correct: 'X', wrong: ['a', '', 'c'] })).toHaveLength(2);
  });
  it('parses AI output and drops the correct answer / duplicates', () => {
    expect(parseAiAnswers('{"answers":["יונת דואר","Umbraco","יונת דואר ","Excel."]}', 3, 'Umbraco')).toEqual(['יונת דואר', 'Excel']);
    expect(buildAiPrompt({ question: 'ש', correct: 'ת', difficulty: 'hard', style: 'funny', count: 3, avoid: [] })).toContain('אמינים');
  });
});
