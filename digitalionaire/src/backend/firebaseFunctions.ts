// Production backend: Firestore (realtime) + Cloud Functions (game logic, AI) + Firebase Auth (admins only).
// Players never authenticate. Correct answers stay on the server until an answer is submitted.
import { initializeApp } from 'firebase/app';
import {
  getFirestore, doc, collection, onSnapshot, setDoc, deleteDoc, getDocs, getDoc, writeBatch, query, where,
} from 'firebase/firestore';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { mergeSettings } from './storeBackend';
import { hashKey, mergeLeaderboard, normalizeName } from '../engine/core';
import { DEFAULT_SETTINGS } from '../engine/types';
import type {
  AnswerResult, Category, Department, GameSession, LeaderboardEntry, PublicGame, Question, Settings,
} from '../engine/types';
import { SEED_CATEGORIES, SEED_DEPARTMENTS, SEED_QUESTIONS, seedLeaderboard } from '../data/seed';
import type { AdminUser, AiRequest, Backend, ConnectionState, Unsub } from './types';

const env = import.meta.env;
const config = {
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.VITE_FIREBASE_APP_ID,
};

export class FirebaseFunctionsBackend implements Backend {
  kind = 'firebase' as const;
  label = 'Firebase – ' + (config.projectId ?? '');
  serverAuthoritative = true;
  authMode = 'password' as const;

  private app = initializeApp(config);
  private db = getFirestore(this.app);
  private fns = getFunctions(this.app, (env.VITE_FIREBASE_REGION as string) || 'europe-west1');
  private auth = getAuth(this.app);
  private online = navigator.onLine;
  private connCbs = new Set<(c: ConnectionState) => void>();

  constructor() {
    if (!config.projectId || !config.apiKey) {
      throw new Error('חסרות הגדרות Firebase. העתיקו את ‎.env.firebase.example ל-‎.env.firebase והשלימו את הערכים.');
    }
    const fire = () => { this.online = navigator.onLine; this.emitConn(); };
    window.addEventListener('online', fire);
    window.addEventListener('offline', fire);
  }
  private stale = false;
  private emitConn() {
    const ok = this.online && !this.stale;
    this.connCbs.forEach((cb) => cb({ online: ok, note: ok ? undefined : 'אין חיבור יציב לשרת – מנסים שוב…' }));
  }

  async ready() { /* Firestore connects lazily */ }

  private call<TReq, TRes>(name: string) {
    const fn = httpsCallable<TReq, TRes>(this.fns, name);
    return async (data: TReq): Promise<TRes> => {
      let lastErr: unknown;
      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          return (await fn(data)).data;
        } catch (e: any) {
          lastErr = e;
          const code = String(e?.code ?? '');
          if (!/unavailable|deadline|internal/.test(code)) break;
          await new Promise((r) => setTimeout(r, 600 * (attempt + 1)));
        }
      }
      const msg = (lastErr as any)?.message;
      throw new Error(msg && !/^internal$/i.test(msg) ? msg : 'תקלה בחיבור לשרת. נסו שוב.');
    };
  }

  private watch<T>(path: string, cb: (docs: T[]) => void): Unsub {
    return onSnapshot(
      collection(this.db, path),
      { includeMetadataChanges: true },
      (snap) => {
        const stale = snap.metadata.fromCache && !navigator.onLine;
        if (stale !== this.stale) { this.stale = stale; this.emitConn(); }
        cb(snap.docs.map((d) => ({ ...(d.data() as any), id: (d.data() as any).id ?? d.id })));
      },
      (err) => console.warn('snapshot error', path, err.code),
    );
  }

  onSettings(cb: (s: Settings) => void): Unsub {
    return onSnapshot(doc(this.db, 'settings', 'game'), (d) => cb(mergeSettings(d.exists() ? (d.data() as Settings) : undefined)));
  }
  onCategories(cb: (c: Category[]) => void) { return this.watch<Category>('categories', (d) => cb(d.sort((a, b) => a.order - b.order))); }
  onDepartments(cb: (d: Department[]) => void) { return this.watch<Department>('departments', (d) => cb(d.sort((a, b) => a.order - b.order))); }
  onLeaderboard(cb: (e: LeaderboardEntry[]) => void) { return this.watch<LeaderboardEntry>('leaderboard', cb); }
  onQuestions(cb: (q: Question[]) => void) { return this.watch<Question>('questions', cb); }
  onGames(cb: (g: GameSession[]) => void) { return this.watch<GameSession>('gameSessions', cb); }
  onConnection(cb: (c: ConnectionState) => void): Unsub {
    this.connCbs.add(cb);
    cb({ online: this.online });
    return () => this.connCbs.delete(cb);
  }

  // ---- game: all through Cloud Functions ----
  startGame(name: string, departmentId: string, recentQuestionIds: string[]) {
    return this.call<object, PublicGame>('startGame')({ name, departmentId, recentQuestionIds });
  }
  answer(gameId: string, index: number, choice: number | null, timeMs: number) {
    return this.call<object, AnswerResult>('submitAnswer')({ gameId, index, choice, timeMs });
  }
  async abandon(gameId: string) { await this.call<object, unknown>('abandonGame')({ gameId }); }
  getGame(gameId: string) { return this.call<object, PublicGame | null>('getGame')({ gameId }); }

  // ---- admin ----
  onAdmin(cb: (u: AdminUser | null) => void): Unsub {
    return onAuthStateChanged(this.auth, async (u) => {
      if (!u) return cb(null);
      const a = await getDoc(doc(this.db, 'admins', u.uid)).catch(() => null);
      cb(a?.exists() ? { id: u.uid, name: (a.data() as any).name || u.email || 'מנהל' } : null);
    });
  }
  async login(email: string, password: string) {
    try {
      const cred = await signInWithEmailAndPassword(this.auth, email, password);
      const a = await getDoc(doc(this.db, 'admins', cred.user.uid));
      if (!a.exists()) { await signOut(this.auth); throw new Error('המשתמש אינו מוגדר כמנהל (חסר מסמך ב-admins)'); }
    } catch (e: any) {
      if (String(e?.code).includes('auth/')) throw new Error('אימייל או סיסמה שגויים');
      throw e;
    }
  }
  async logout() { await signOut(this.auth); }

  async saveSettings(s: Settings) { await setDoc(doc(this.db, 'settings', 'game'), { ...s, version: (s.version || 0) + 1 }); }
  async saveCategory(c: Category) { await setDoc(doc(this.db, 'categories', c.id), strip(c)); }
  async deleteCategory(id: string, moveTo?: string) {
    const qs = await getDocs(query(collection(this.db, 'questions'), where('categoryId', '==', id)));
    const batch = writeBatch(this.db);
    qs.forEach((q) => (moveTo ? batch.update(q.ref, { categoryId: moveTo, updatedAt: Date.now() }) : batch.delete(q.ref)));
    batch.delete(doc(this.db, 'categories', id));
    await batch.commit();
  }
  async saveQuestion(q: Question) { await setDoc(doc(this.db, 'questions', q.id), strip({ ...q, updatedAt: Date.now() })); }
  async saveQuestions(qs: Question[]) { await this.batchSet('questions', qs.map((q) => ({ ...q, updatedAt: Date.now() }))); }
  async deleteQuestion(id: string) { await deleteDoc(doc(this.db, 'questions', id)); }
  async saveDepartment(d: Department) { await setDoc(doc(this.db, 'departments', d.id), strip({ ...d, name: normalizeName(d.name) })); }
  async saveDepartments(ds: Department[]) { await this.batchSet('departments', ds); }
  async deleteDepartment(id: string) { await deleteDoc(doc(this.db, 'departments', id)); }

  async deleteGame(id: string) {
    const g = await getDoc(doc(this.db, 'gameSessions', id));
    await deleteDoc(doc(this.db, 'gameSessions', id));
    await deleteDoc(doc(this.db, 'gameResults', id)).catch(() => {});
    if (!g.exists()) return;
    const key = (g.data() as GameSession).playerKey;
    const rest = await getDocs(query(collection(this.db, 'gameSessions'), where('playerKey', '==', key)));
    let entry: LeaderboardEntry | undefined;
    rest.docs.map((d) => d.data() as GameSession)
      .filter((x) => x.status === 'finished' && x.endReason !== 'abandoned')
      .sort((a, b) => (a.endedAt ?? 0) - (b.endedAt ?? 0))
      .forEach((x) => { entry = mergeLeaderboard(entry, x).entry; });
    if (entry) await setDoc(doc(this.db, 'leaderboard', hashKey(key)), entry);
    else await deleteDoc(doc(this.db, 'leaderboard', hashKey(key)));
  }
  async resetResults() {
    for (const col of ['gameSessions', 'gameResults', 'leaderboard', 'participants']) await this.deleteAll(col);
  }
  async loadDemoData() {
    await this.batchSet('categories', SEED_CATEGORIES);
    await this.batchSet('questions', SEED_QUESTIONS.map((q) => ({ ...q, createdAt: Date.now(), updatedAt: Date.now() })));
    await this.batchSet('departments', SEED_DEPARTMENTS);
    await this.batchSet('leaderboard', seedLeaderboard().map((e) => ({ ...e, id: hashKey(e.key) })));
    const s = await getDoc(doc(this.db, 'settings', 'game'));
    if (!s.exists()) await setDoc(doc(this.db, 'settings', 'game'), DEFAULT_SETTINGS);
  }
  async clearDemoData(opts: { results: boolean; questions: boolean; departments: boolean }) {
    if (opts.results) {
      for (const col of ['gameSessions', 'gameResults', 'leaderboard']) await this.deleteWhere(col, (d) => !!d.isDemo);
    }
    if (opts.questions) await this.deleteWhere('questions', (d) => !!d.isDemo && !!d.needsApproval);
    if (opts.departments) await this.deleteWhere('departments', (d) => !!d.isDemo);
  }

  async aiStatus() {
    return { available: true, note: 'יצירת התשובות מתבצעת ב-Cloud Function (ספק ומפתח מוגדרים בצד השרת)' };
  }
  async generateWrongAnswers(req: AiRequest) {
    const res = await this.call<AiRequest, { answers: string[] }>('generateWrongAnswers')(req);
    return res.answers;
  }

  // helpers
  private async batchSet(col: string, items: { id: string }[]) {
    for (let i = 0; i < items.length; i += 400) {
      const b = writeBatch(this.db);
      items.slice(i, i + 400).forEach((it) => b.set(doc(this.db, col, it.id), strip(it)));
      await b.commit();
    }
  }
  private async deleteWhere(col: string, pred: (d: any) => boolean) {
    const snap = await getDocs(collection(this.db, col));
    const refs = snap.docs.filter((d) => pred(d.data())).map((d) => d.ref);
    for (let i = 0; i < refs.length; i += 400) {
      const b = writeBatch(this.db);
      refs.slice(i, i + 400).forEach((r) => b.delete(r));
      await b.commit();
    }
  }
  private deleteAll(col: string) { return this.deleteWhere(col, () => true); }
}

function strip<T>(o: T): T {
  return JSON.parse(JSON.stringify(o));
}
