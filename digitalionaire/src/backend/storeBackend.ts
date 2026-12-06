// Backend built on a simple document store. Used by the local demo store and the claude.ai Artifact db.
// In these modes the game logic runs in the browser (the Firebase backend runs it in Cloud Functions).
import {
  applyAnswer, buildSummary, hashKey, mergeLeaderboard, normalizeName, playableQuestions, playerKey,
  sanitizeName, selectQuestions, toPublicQuestion, uid,
} from '../engine/core';
import { DEFAULT_SETTINGS } from '../engine/types';
import type {
  AnswerResult, Category, Department, GameSession, LeaderboardEntry, PublicGame, Question, Settings,
} from '../engine/types';
import { SEED_CATEGORIES, SEED_DEPARTMENTS, SEED_QUESTIONS, seedLeaderboard } from '../data/seed';
import type { AdminUser, AiRequest, Backend, ConnectionState, Unsub } from './types';

export type Col = 'config' | 'categories' | 'questions' | 'departments' | 'games' | 'leaderboard';

export interface DocStore {
  subscribe(col: Col, cb: (docs: any[]) => void): Unsub;
  get(col: Col, id: string): Promise<any | undefined>;
  list(col: Col): Promise<any[]>;
  set(col: Col, id: string, data: any): Promise<void>;
  remove(col: Col, id: string): Promise<void>;
}

export function mergeSettings(raw: Partial<Settings> | undefined): Settings {
  const s = { ...DEFAULT_SETTINGS, ...(raw ?? {}) } as Settings;
  s.effects = { ...DEFAULT_SETTINGS.effects, ...(raw?.effects ?? {}) };
  s.leaderboard = { ...DEFAULT_SETTINGS.leaderboard, ...(raw?.leaderboard ?? {}) };
  s.timePerDifficulty = { ...DEFAULT_SETTINGS.timePerDifficulty, ...(raw?.timePerDifficulty ?? {}) };
  if (!Array.isArray(s.ladder) || !s.ladder.length) s.ladder = DEFAULT_SETTINGS.ladder;
  if (!Array.isArray(s.introLines)) s.introLines = DEFAULT_SETTINGS.introLines;
  return s;
}

const byOrder = <T extends { order: number; name?: string }>(a: T, b: T) => a.order - b.order;

export abstract class StoreBackend implements Partial<Backend> {
  constructor(protected store: DocStore) {}

  // local caches (kept fresh by subscriptions) so game actions don't need extra reads
  protected cache = {
    settings: undefined as Settings | undefined,
    categories: [] as Category[],
    questions: [] as Question[],
    departments: [] as Department[],
    leaderboard: [] as LeaderboardEntry[],
    loaded: { config: false, categories: false, questions: false, departments: false, leaderboard: false },
  };
  private warm?: Promise<void>;

  /** true once settings, categories, questions, departments and leaderboard have all arrived */
  isWarm(): boolean {
    return Object.values(this.cache.loaded).every(Boolean);
  }

  protected warmCaches(): Promise<void> {
    if (this.warm) return this.warm;
    this.warm = new Promise<void>((resolve) => {
      const done = () => {
        const l = this.cache.loaded;
        if (l.config && l.categories && l.questions && l.departments && l.leaderboard) resolve();
      };
      this.store.subscribe('config', (docs) => {
        this.cache.settings = mergeSettings(docs.find((d) => d.id === 'settings'));
        this.cache.loaded.config = true; done();
      });
      this.store.subscribe('categories', (d) => { this.cache.categories = d; this.cache.loaded.categories = true; done(); });
      this.store.subscribe('questions', (d) => { this.cache.questions = d; this.cache.loaded.questions = true; done(); });
      this.store.subscribe('departments', (d) => { this.cache.departments = d; this.cache.loaded.departments = true; done(); });
      this.store.subscribe('leaderboard', (d) => { this.cache.leaderboard = d; this.cache.loaded.leaderboard = true; done(); });
    });
    return this.warm;
  }

  onSettings(cb: (s: Settings) => void): Unsub {
    return this.store.subscribe('config', (docs) => cb(mergeSettings(docs.find((d) => d.id === 'settings'))));
  }
  onCategories(cb: (c: Category[]) => void): Unsub {
    return this.store.subscribe('categories', (d) => cb((d as Category[]).slice().sort(byOrder)));
  }
  onDepartments(cb: (d: Department[]) => void): Unsub {
    return this.store.subscribe('departments', (d) => cb((d as Department[]).slice().sort(byOrder)));
  }
  onLeaderboard(cb: (e: LeaderboardEntry[]) => void): Unsub {
    return this.store.subscribe('leaderboard', (d) => cb(d as LeaderboardEntry[]));
  }
  onQuestions(cb: (q: Question[]) => void): Unsub {
    return this.store.subscribe('questions', (d) => cb(d as Question[]));
  }
  onGames(cb: (g: GameSession[]) => void): Unsub {
    return this.store.subscribe('games', (d) => cb(d as GameSession[]));
  }

  // ---------------- game ----------------
  protected sessions = new Map<string, GameSession>();

  async startGame(name: string, departmentId: string, recent: string[]): Promise<PublicGame> {
    await this.warmCaches();
    const settings = this.cache.settings ?? mergeSettings(undefined);
    if (!settings.gameOpen) throw new Error(settings.closedMessage || 'המשחק סגור כרגע');
    const clean = sanitizeName(name);
    if (clean.length < 2) throw new Error('נא להזין שם מלא');
    const dept = this.cache.departments.find((d) => d.id === departmentId && !d.hidden);
    if (!dept) throw new Error('נא לבחור מחלקה מהרשימה');
    const pool = playableQuestions(this.cache.questions, this.cache.categories, settings);
    const steps = selectQuestions(pool, settings.ladder, recent);
    const session: GameSession = {
      id: uid('g'),
      playerName: clean,
      playerKey: playerKey(clean, dept.id),
      departmentId: dept.id,
      departmentName: dept.name,
      startedAt: Date.now(),
      steps,
      answers: [],
      correctCount: 0,
      score: 0,
      totalTimeMs: 0,
      status: 'active',
      won: false,
      settingsVersion: settings.version,
      isDemo: settings.demoMode,
    };
    await this.store.set('games', session.id, session);
    this.sessions.set(session.id, session);
    return this.toPublic(session);
  }

  protected toPublic(s: GameSession): PublicGame {
    const qmap = new Map(this.cache.questions.map((q) => [q.id, q]));
    return {
      id: s.id,
      playerName: s.playerName,
      departmentName: s.departmentName,
      departmentId: s.departmentId,
      total: s.steps.length,
      questions: s.steps.map((st, i) => {
        const q = qmap.get(st.questionId);
        if (!q) throw new Error('שאלה נמחקה במהלך המשחק');
        return toPublicQuestion(st, q, i, s.steps);
      }),
      answers: s.answers,
      score: s.score,
      status: s.status,
      isDemo: s.isDemo,
    };
  }

  async getGame(gameId: string): Promise<PublicGame | null> {
    await this.warmCaches();
    const s = this.sessions.get(gameId) ?? ((await this.store.get('games', gameId)) as GameSession | undefined);
    if (!s || s.status !== 'active') return null;
    this.sessions.set(s.id, s);
    try { return this.toPublic(s); } catch { return null; }
  }

  async answer(gameId: string, index: number, choice: number | null, timeMs: number): Promise<AnswerResult> {
    await this.warmCaches();
    let s = this.sessions.get(gameId) ?? ((await this.store.get('games', gameId)) as GameSession | undefined);
    if (!s) throw new Error('המשחק לא נמצא');
    const { session, outcome, duplicate } = applyAnswer(s, index, choice, timeMs, Date.now());
    s = session;
    this.sessions.set(s.id, s);
    const q = this.cache.questions.find((x) => x.id === s!.steps[index].questionId);
    const result: AnswerResult = {
      correct: outcome.correct,
      correctChoice: outcome.correctChoice,
      explanation: q?.explanation,
      score: outcome.score,
      correctCount: s.correctCount,
      finished: outcome.finished,
      endReason: outcome.endReason,
    };
    if (!duplicate) await this.store.set('games', s.id, s);
    if (outcome.finished) result.summary = await this.finalize(s);
    return result;
  }

  private finalized = new Map<string, Promise<any>>();
  /** Writes the best-per-player leaderboard entry once per game (retries are idempotent via gameId). */
  protected finalize(s: GameSession) {
    if (!this.finalized.has(s.id)) {
      const p = (async () => {
        const docId = hashKey(s.playerKey);
        const visible = (e: LeaderboardEntry) => s.isDemo || !e.isDemo;
        const before = this.cache.leaderboard.filter(visible);
        const prev = (await this.store.get('leaderboard', docId)) as LeaderboardEntry | undefined;
        const prevVisible = prev && visible(prev) ? prev : undefined;
        let entry: LeaderboardEntry;
        if (prev && prev.gameId === s.id) entry = prev; // already merged (retry)
        else {
          const merged = mergeLeaderboard(prevVisible, s);
          entry = merged.entry;
          if (prev && !visible(prev)) entry = merged.entry; // conference result replaces a demo entry
          await this.store.set('leaderboard', docId, entry);
        }
        const after = [...before.filter((e) => e.key !== s.playerKey), entry];
        return buildSummary(s, prevVisible && prevVisible.gameId !== s.id ? prevVisible : undefined, before, after);
      })();
      this.finalized.set(s.id, p);
      p.catch(() => this.finalized.delete(s.id));
    }
    return this.finalized.get(s.id)!;
  }

  async abandon(gameId: string): Promise<void> {
    const s = this.sessions.get(gameId) ?? ((await this.store.get('games', gameId)) as GameSession | undefined);
    if (!s || s.status !== 'active') return;
    const ended: GameSession = { ...s, status: 'finished', endReason: 'abandoned', endedAt: Date.now() };
    this.sessions.set(gameId, ended);
    await this.store.set('games', gameId, ended);
  }

  // ---------------- admin ----------------
  async saveSettings(s: Settings) {
    await this.store.set('config', 'settings', { ...s, version: (s.version || 0) + 1 });
  }
  async saveCategory(c: Category) { await this.store.set('categories', c.id, c); }
  async deleteCategory(id: string, moveTo?: string) {
    const qs = (await this.store.list('questions')) as Question[];
    for (const q of qs.filter((x) => x.categoryId === id)) {
      if (moveTo) await this.store.set('questions', q.id, { ...q, categoryId: moveTo, updatedAt: Date.now() });
      else await this.store.remove('questions', q.id);
    }
    await this.store.remove('categories', id);
  }
  async saveQuestion(q: Question) { await this.store.set('questions', q.id, { ...q, updatedAt: Date.now() }); }
  async saveQuestions(qs: Question[]) { for (const q of qs) await this.saveQuestion(q); }
  async deleteQuestion(id: string) { await this.store.remove('questions', id); }
  async saveDepartment(d: Department) { await this.store.set('departments', d.id, { ...d, name: normalizeName(d.name) }); }
  async saveDepartments(ds: Department[]) { for (const d of ds) await this.saveDepartment(d); }
  async deleteDepartment(id: string) { await this.store.remove('departments', id); }
  async deleteGame(id: string) {
    const g = (await this.store.get('games', id)) as GameSession | undefined;
    await this.store.remove('games', id);
    if (!g) return;
    // rebuild that player's best entry from their remaining games
    const docId = hashKey(g.playerKey);
    const games = ((await this.store.list('games')) as GameSession[]).filter(
      (x) => x.playerKey === g.playerKey && x.status === 'finished' && x.endReason !== 'abandoned',
    );
    let entry: LeaderboardEntry | undefined;
    for (const x of games.sort((a, b) => (a.endedAt ?? 0) - (b.endedAt ?? 0))) entry = mergeLeaderboard(entry, x).entry;
    if (entry) await this.store.set('leaderboard', docId, entry);
    else await this.store.remove('leaderboard', docId);
  }
  async resetResults() {
    for (const g of await this.store.list('games')) await this.store.remove('games', g.id);
    for (const e of await this.store.list('leaderboard')) await this.store.remove('leaderboard', e.id ?? hashKey(e.key));
  }
  async loadDemoData() {
    for (const c of SEED_CATEGORIES) await this.store.set('categories', c.id, c);
    for (const q of SEED_QUESTIONS) await this.store.set('questions', q.id, { ...q, createdAt: Date.now(), updatedAt: Date.now() });
    for (const d of SEED_DEPARTMENTS) await this.store.set('departments', d.id, d);
    for (const e of seedLeaderboard()) await this.store.set('leaderboard', hashKey(e.key), e);
    const cur = await this.store.get('config', 'settings');
    if (!cur) await this.store.set('config', 'settings', { ...DEFAULT_SETTINGS });
  }
  async clearDemoData(opts: { results: boolean; questions: boolean; departments: boolean }) {
    if (opts.results) {
      for (const g of (await this.store.list('games')) as GameSession[]) if (g.isDemo) await this.store.remove('games', g.id);
      for (const e of (await this.store.list('leaderboard')) as any[]) if (e.isDemo) await this.store.remove('leaderboard', e.id ?? hashKey(e.key));
    }
    if (opts.questions) {
      for (const q of (await this.store.list('questions')) as Question[]) if (q.isDemo && q.needsApproval) await this.store.remove('questions', q.id);
    }
    if (opts.departments) {
      for (const d of (await this.store.list('departments')) as Department[]) if (d.isDemo) await this.store.remove('departments', d.id);
    }
  }

  abstract onConnection(cb: (c: ConnectionState) => void): Unsub;
  abstract onAdmin(cb: (u: AdminUser | null) => void): Unsub;
  abstract aiStatus(): Promise<{ available: boolean; note: string }>;
  abstract generateWrongAnswers(req: AiRequest): Promise<string[]>;
}
