// Cloud Functions for "מי רוצה להיות דיגיטליונר?"
// Players are NOT authenticated (by design). These functions are the only writers of game data,
// keep the correct answers on the server and validate everything they receive.
import { initializeApp } from 'firebase-admin/app';
import { getFirestore, FieldValue, type Transaction } from 'firebase-admin/firestore';
import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { defineSecret, defineString } from 'firebase-functions/params';
import { setGlobalOptions } from 'firebase-functions/v2';
import {
  applyAnswer, compareEntries, hashKey, isBetter, mergeLeaderboard, playableQuestions, playerKey, sanitizeName,
  selectQuestions, ShortageError, toPublicQuestion, uid,
} from './shared/core';
import { buildAiPrompt, parseAiAnswers, type AiStyleKey } from './shared/ai';
import { DEFAULT_SETTINGS, type Category, type Department, type GameSession, type GameSummary, type LeaderboardEntry, type PublicGame, type Question, type Settings } from './shared/types';

initializeApp();
const db = getFirestore();
setGlobalOptions({ region: process.env.FUNCTION_REGION || 'europe-west1', maxInstances: 20 });

const AI_PROVIDER = defineString('AI_PROVIDER', { default: 'anthropic' }); // anthropic | openai
const AI_MODEL = defineString('AI_MODEL', { default: 'claude-sonnet-5-5' });
const AI_API_KEY = defineSecret('AI_API_KEY');

const call = { cors: true, enforceAppCheck: false };

// ---------- helpers ----------
async function loadSettings(): Promise<Settings> {
  const d = await db.doc('settings/game').get();
  const raw = (d.data() ?? {}) as Partial<Settings>;
  return {
    ...DEFAULT_SETTINGS, ...raw,
    effects: { ...DEFAULT_SETTINGS.effects, ...(raw.effects ?? {}) },
    leaderboard: { ...DEFAULT_SETTINGS.leaderboard, ...(raw.leaderboard ?? {}) },
    timePerDifficulty: { ...DEFAULT_SETTINGS.timePerDifficulty, ...(raw.timePerDifficulty ?? {}) },
    ladder: Array.isArray(raw.ladder) && raw.ladder.length ? raw.ladder : DEFAULT_SETTINGS.ladder,
  };
}
const list = async <T>(col: string) => (await db.collection(col).get()).docs.map((d) => ({ ...(d.data() as T), id: d.id }));

function toPublic(s: GameSession, questions: Map<string, Question>): PublicGame {
  return {
    id: s.id, playerName: s.playerName, departmentName: s.departmentName, departmentId: s.departmentId,
    total: s.steps.length,
    questions: s.steps.map((st, i) => {
      const q = questions.get(st.questionId);
      if (!q) throw new HttpsError('failed-precondition', 'שאלה נמחקה במהלך המשחק');
      return toPublicQuestion(st, q, i, s.steps);
    }),
    answers: s.answers, score: s.score, status: s.status, isDemo: s.isDemo,
  };
}
async function questionsFor(s: GameSession) {
  const refs = s.steps.map((st) => db.doc(`questions/${st.questionId}`));
  const snaps = await db.getAll(...refs);
  return new Map(snaps.filter((x) => x.exists).map((x) => [x.id, { ...(x.data() as Question), id: x.id }]));
}
function str(v: unknown, max: number): string {
  if (typeof v !== 'string') throw new HttpsError('invalid-argument', 'קלט לא תקין');
  return v.slice(0, max);
}

// ---------- game ----------
export const startGame = onCall(call, async (req) => {
  const name = sanitizeName(str(req.data?.name, 60));
  const departmentId = str(req.data?.departmentId, 80);
  const recent = Array.isArray(req.data?.recentQuestionIds) ? req.data.recentQuestionIds.filter((x: unknown) => typeof x === 'string').slice(0, 60) : [];
  if (name.length < 2) throw new HttpsError('invalid-argument', 'נא להזין שם מלא');
  const settings = await loadSettings();
  if (!settings.gameOpen) throw new HttpsError('failed-precondition', settings.closedMessage || 'המשחק סגור כרגע');
  const dept = await db.doc(`departments/${departmentId}`).get();
  if (!dept.exists || (dept.data() as Department).hidden) throw new HttpsError('invalid-argument', 'נא לבחור מחלקה מהרשימה');
  const [questions, categories] = await Promise.all([list<Question>('questions'), list<Category>('categories')]);
  let steps;
  try {
    steps = selectQuestions(playableQuestions(questions, categories, settings), settings.ladder, recent);
  } catch (e) {
    if (e instanceof ShortageError) throw new HttpsError('failed-precondition', 'המשחק עדיין לא מוכן – אין מספיק שאלות פעילות', { shortages: e.shortages });
    throw e;
  }
  const session: GameSession = {
    id: uid('g'), playerName: name, playerKey: playerKey(name, dept.id), departmentId: dept.id,
    departmentName: (dept.data() as Department).name, startedAt: Date.now(), steps, answers: [], correctCount: 0,
    score: 0, totalTimeMs: 0, status: 'active', won: false, settingsVersion: settings.version ?? 1, isDemo: !!settings.demoMode,
  };
  await db.doc(`gameSessions/${session.id}`).set(session);
  return toPublic(session, new Map(questions.map((q) => [q.id, q])));
});

export const getGame = onCall(call, async (req) => {
  const id = str(req.data?.gameId, 80);
  const snap = await db.doc(`gameSessions/${id}`).get();
  if (!snap.exists) return null;
  const s = snap.data() as GameSession;
  if (s.status !== 'active') return null;
  return toPublic(s, await questionsFor(s));
});

export const abandonGame = onCall(call, async (req) => {
  const id = str(req.data?.gameId, 80);
  const ref = db.doc(`gameSessions/${id}`);
  await db.runTransaction(async (tx) => {
    const s = (await tx.get(ref)).data() as GameSession | undefined;
    if (s && s.status === 'active') tx.update(ref, { status: 'finished', endReason: 'abandoned', endedAt: Date.now() });
  });
  return { ok: true };
});

export const submitAnswer = onCall(call, async (req) => {
  const gameId = str(req.data?.gameId, 80);
  const index = Number(req.data?.index);
  const choice = req.data?.choice === null ? null : Number(req.data?.choice);
  const timeMs = Number(req.data?.timeMs) || 0;
  if (!Number.isInteger(index) || index < 0 || index > 50) throw new HttpsError('invalid-argument', 'קלט לא תקין');
  if (choice !== null && (!Number.isInteger(choice) || choice < 0 || choice > 3)) throw new HttpsError('invalid-argument', 'קלט לא תקין');

  const ref = db.doc(`gameSessions/${gameId}`);
  // Atomic: apply the answer and (if the game ended) merge the best-per-player leaderboard entry.
  const res = await db.runTransaction(async (tx: Transaction) => {
    const snap = await tx.get(ref);
    if (!snap.exists) throw new HttpsError('not-found', 'המשחק לא נמצא');
    const before = snap.data() as GameSession;
    let out;
    try { out = applyAnswer(before, index, choice, timeMs, Date.now()); }
    catch (e) { throw new HttpsError('failed-precondition', (e as Error).message); }
    const { session, outcome, duplicate } = out;
    const lbRef = db.doc(`leaderboard/${hashKey(session.playerKey)}`);
    const prevSnap = outcome.finished ? await tx.get(lbRef) : null;
    const prev = prevSnap?.exists ? (prevSnap.data() as LeaderboardEntry) : undefined;
    if (!duplicate) {
      tx.set(ref, session);
      if (outcome.finished && session.endReason !== 'abandoned') {
        const visiblePrev = prev && (session.isDemo || !prev.isDemo) ? prev : undefined;
        const { entry } = mergeLeaderboard(visiblePrev, session);
        tx.set(lbRef, entry);
        tx.set(db.doc(`gameResults/${session.id}`), {
          gameId: session.id, playerName: session.playerName, playerKey: session.playerKey, departmentId: session.departmentId,
          departmentName: session.departmentName, score: session.score, correctCount: session.correctCount, totalTimeMs: session.totalTimeMs,
          endReason: session.endReason, won: session.won, isDemo: session.isDemo, startedAt: session.startedAt, endedAt: session.endedAt,
        });
        tx.set(db.doc(`participants/${hashKey(session.playerKey)}`), {
          name: session.playerName, departmentId: session.departmentId, departmentName: session.departmentName,
          attempts: FieldValue.increment(1), lastPlayedAt: session.endedAt, bestScore: entry.score,
        }, { merge: true });
      }
    }
    return { session, outcome, prev };
  });

  const { session, outcome, prev } = res;
  const q = (await db.doc(`questions/${session.steps[index].questionId}`).get()).data() as Question | undefined;
  const result: Record<string, unknown> = {
    correct: outcome.correct, correctChoice: outcome.correctChoice, explanation: q?.explanation ?? null,
    score: outcome.score, correctCount: session.correctCount, finished: outcome.finished, endReason: outcome.endReason ?? null,
  };
  if (outcome.finished) result.summary = await summarize(session, prev);
  return result;
});

/** Rank & records using count aggregations (cheap even with thousands of players). */
async function summarize(s: GameSession, prev?: LeaderboardEntry): Promise<GameSummary> {
  let base: FirebaseFirestore.Query = db.collection('leaderboard');
  if (!s.isDemo) base = base.where('isDemo', '==', false);
  const me = (await db.doc(`leaderboard/${hashKey(s.playerKey)}`).get()).data() as LeaderboardEntry | undefined;
  const [total, higher, tiedFaster, top] = await Promise.all([
    base.count().get(),
    base.where('score', '>', s.score).count().get(),
    base.where('score', '==', s.score).where('timeMs', '<', s.totalTimeMs).count().get(),
    base.orderBy('score', 'desc').orderBy('timeMs', 'asc').limit(2).get(),
  ]);
  const rank = higher.data().count + tiedFaster.data().count + 1;
  const prevVisible = prev && (s.isDemo || !prev.isDemo) && prev.gameId !== s.id ? prev : undefined;
  const others = top.docs.map((d) => d.data() as LeaderboardEntry).filter((e) => e.key !== s.playerKey);
  const run = { score: s.score, timeMs: s.totalTimeMs };
  return {
    gameId: s.id, score: s.score, correctCount: s.correctCount, total: s.steps.length, reached: s.answers.length,
    totalTimeMs: s.totalTimeMs, rank, totalPlayers: total.data().count,
    personalBest: me?.score ?? s.score, previousBest: prevVisible ? prevVisible.score : null,
    isNewPersonalBest: !!prevVisible && isBetter(run, prevVisible),
    isFirstPlace: rank === 1 && s.score > 0 && me?.gameId === s.id,
    brokeRecord: s.score > 0 && !!others[0] && compareEntries(run, others[0]) < 0,
    won: s.won, endReason: s.endReason ?? 'abandoned',
  };
}

// ---------- AI (admins only) ----------
export const generateWrongAnswers = onCall({ ...call, secrets: [AI_API_KEY], timeoutSeconds: 60 }, async (req) => {
  if (!req.auth) throw new HttpsError('unauthenticated', 'נדרשת התחברות מנהל');
  const admin = await db.doc(`admins/${req.auth.uid}`).get();
  if (!admin.exists) throw new HttpsError('permission-denied', 'פעולה למנהלים בלבד');
  const style = (['funny', 'confusing', 'professional', 'mixed'].includes(req.data?.style) ? req.data.style : 'funny') as AiStyleKey;
  const p = {
    question: str(req.data?.question, 300), correct: str(req.data?.correct, 120), difficulty: str(req.data?.difficulty, 10),
    style, category: typeof req.data?.category === 'string' ? req.data.category.slice(0, 60) : undefined,
    count: Math.max(1, Math.min(3, Number(req.data?.count) || 3)),
    avoid: Array.isArray(req.data?.avoid) ? req.data.avoid.filter((x: unknown) => typeof x === 'string').slice(0, 6) : [],
  };
  const prompt = buildAiPrompt(p);
  const key = AI_API_KEY.value();
  if (!key || key === 'none') throw new HttpsError('failed-precondition', 'לא הוגדר מפתח AI. מוסיפים את הסוד AI_API_KEY ב-GitHub ומריצים שוב את הפריסה.');
  let text = '';
  if (AI_PROVIDER.value() === 'openai') {
    const r = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${key}` },
      body: JSON.stringify({ model: AI_MODEL.value(), messages: [{ role: 'user', content: prompt }], temperature: 1 }),
    });
    if (!r.ok) throw new HttpsError('unavailable', `ספק ה-AI החזיר שגיאה ${r.status}`);
    text = (await r.json()).choices?.[0]?.message?.content ?? '';
  } else {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST', headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model: AI_MODEL.value(), max_tokens: 400, messages: [{ role: 'user', content: prompt }] }),
    });
    if (!r.ok) throw new HttpsError('unavailable', `ספק ה-AI החזיר שגיאה ${r.status}`);
    const j = await r.json();
    text = (j.content ?? []).map((c: { text?: string }) => c.text ?? '').join('');
  }
  try { return { answers: parseAiAnswers(text, p.count, p.correct) }; }
  catch (e) { throw new HttpsError('internal', (e as Error).message); }
});
