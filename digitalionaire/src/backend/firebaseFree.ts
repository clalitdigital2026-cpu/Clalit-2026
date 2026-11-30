// Free Firebase backend (Spark plan: Firestore + Auth + Hosting, no Cloud Functions).
// Game logic runs in the browser (StoreBackend). To stay well inside the free daily quota
// (50k reads / 20k writes), small collections live inside single documents:
//   settings/game          – game settings
//   bank/questions         – { items: { [id]: Question } }
//   bank/categories        – { items: { [id]: Category } }
//   bank/departments       – { items: { [id]: Department } }
//   board/main             – { items: { [playerHash]: LeaderboardEntry } }   (best result per player)
//   gameSessions/{id}      – one document per game, written when it starts and when it ends
// A player's in-progress answers are mirrored in the browser (localStorage) to survive refreshes.
import { initializeApp } from 'firebase/app';
import {
  collection, connectFirestoreEmulator, deleteDoc, deleteField, doc, getDoc, getDocs, getFirestore,
  onSnapshot, setDoc, updateDoc, type DocumentReference,
} from 'firebase/firestore';
import { connectAuthEmulator, getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { buildAiPrompt, parseAiAnswers } from '../engine/ai';
import { StoreBackend, type Col, type DocStore } from './storeBackend';
import type { AdminUser, AiRequest, Backend, ConnectionState, LocalAiConfig, Unsub } from './types';

const env = import.meta.env;
const config = {
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.VITE_FIREBASE_APP_ID,
};

const VIRTUAL: Partial<Record<Col, string>> = {
  questions: 'bank/questions',
  categories: 'bank/categories',
  departments: 'bank/departments',
  leaderboard: 'board/main',
};
const MAX_DOC_BYTES = 950_000; // Firestore limit is 1 MiB per document
const MIRROR = 'dgn:fb-game:';
const POLL_MS = 45_000;

function isGameRoute() {
  const p = location.pathname.replace(/\/+$/, '');
  const h = location.hash.replace(/^#\/?/, '');
  return !(p.endsWith('/admin') || p.endsWith('/leaderboard') || h === 'admin' || h === 'leaderboard');
}
const clean = <T,>(o: T): T => JSON.parse(JSON.stringify(o));
const mirrorGet = (id: string) => { try { const v = localStorage.getItem(MIRROR + id); return v ? JSON.parse(v) : undefined; } catch { return undefined; } };
const mirrorSet = (id: string, v: unknown) => { try { if (v) localStorage.setItem(MIRROR + id, JSON.stringify(v)); else localStorage.removeItem(MIRROR + id); } catch { /* ignore */ } };

class FirestoreStore implements DocStore {
  db = getFirestore(initializeApp(config));
  private items = new Map<Col, Record<string, any>>();
  private conn = new Set<(c: ConnectionState) => void>();
  private stale = false;

  constructor() {
    if (env.VITE_FIREBASE_EMULATOR === 'true') connectFirestoreEmulator(this.db, '127.0.0.1', 8080);
    const fire = () => this.report();
    addEventListener('online', fire);
    addEventListener('offline', fire);
  }
  onConnection(cb: (c: ConnectionState) => void) {
    this.conn.add(cb);
    this.report();
    return () => { this.conn.delete(cb); };
  }
  private report() {
    const ok = navigator.onLine && !this.stale;
    this.conn.forEach((cb) => cb({ online: ok, note: ok ? undefined : 'אין חיבור יציב לשרת – מנסים שוב…' }));
  }
  private ref(col: Col): DocumentReference {
    const path = col === 'config' ? 'settings/game' : VIRTUAL[col]!;
    const [a, b] = path.split('/');
    return doc(this.db, a, b);
  }
  private toList(col: Col, data: any): any[] {
    if (col === 'config') return data ? [{ ...data, id: 'settings' }] : [];
    const items = (data?.items ?? {}) as Record<string, any>;
    this.items.set(col, items);
    return Object.entries(items).map(([id, v]) => ({ ...v, id: v?.id ?? id }));
  }

  subscribe(col: Col, cb: (docs: any[]) => void): Unsub {
    if (col === 'games') {
      return onSnapshot(collection(this.db, 'gameSessions'), (s) => cb(s.docs.map((d) => ({ ...d.data(), id: d.id }))), (e) => console.warn('games', e.code));
    }
    const ref = this.ref(col);
    // The leaderboard changes after every game. On the game screens we poll it instead of listening,
    // so hundreds of open phones don't each pay a read for every finished game.
    if (col === 'leaderboard') {
      let unsub: Unsub | null = null;
      let timer: number | null = null;
      const fetchOnce = () => getDoc(ref).then((d) => cb(this.toList(col, d.data()))).catch(() => {});
      const apply = () => {
        const live = !isGameRoute();
        if (live && !unsub) {
          if (timer) { clearInterval(timer); timer = null; }
          unsub = onSnapshot(ref, (d) => cb(this.toList(col, d.data())), (e) => console.warn('board', e.code));
        } else if (!live && !timer) {
          if (unsub) { unsub(); unsub = null; }
          fetchOnce();
          timer = window.setInterval(() => { if (!document.hidden) fetchOnce(); }, POLL_MS);
        }
      };
      apply();
      addEventListener('hashchange', apply);
      return () => { removeEventListener('hashchange', apply); unsub?.(); if (timer) clearInterval(timer); };
    }
    return onSnapshot(ref, { includeMetadataChanges: true }, (d) => {
      const stale = d.metadata.fromCache && !navigator.onLine;
      if (stale !== this.stale) { this.stale = stale; this.report(); }
      cb(this.toList(col, d.exists() ? d.data() : undefined));
    }, (e) => console.warn(col, e.code));
  }

  async get(col: Col, id: string) {
    if (col === 'games') {
      const local = mirrorGet(id);
      if (local) return local;
      const d = await getDoc(doc(this.db, 'gameSessions', id)).catch(() => null);
      return d?.exists() ? { ...d.data(), id } : undefined;
    }
    const d = await getDoc(this.ref(col));
    if (col === 'config') return d.exists() ? { ...d.data(), id: 'settings' } : undefined;
    const items = (d.data()?.items ?? {}) as Record<string, any>;
    this.items.set(col, items);
    return items[id] ? { ...items[id], id } : undefined;
  }

  async list(col: Col) {
    if (col === 'games') {
      const s = await getDocs(collection(this.db, 'gameSessions'));
      return s.docs.map((d) => ({ ...d.data(), id: d.id }));
    }
    const d = await getDoc(this.ref(col));
    return this.toList(col, d.data());
  }

  async set(col: Col, id: string, data: any) {
    const body = clean(data);
    if (col === 'games') {
      mirrorSet(id, body);
      // remote writes only when a game starts and when it ends (keeps the free write quota)
      if (body.status === 'finished') { await setDoc(doc(this.db, 'gameSessions', id), body); mirrorSet(id, null); }
      else if (!body.answers?.length) await setDoc(doc(this.db, 'gameSessions', id), body);
      return;
    }
    if (col === 'config') { await setDoc(this.ref(col), body); return; }
    const ref = this.ref(col);
    const current = this.items.get(col) ?? {};
    const size = JSON.stringify({ ...current, [id]: body }).length;
    if (size > MAX_DOC_BYTES) throw new Error('מאגר הנתונים הגיע למגבלת הגודל של Firebase. הסירו תמונות גדולות משאלות.');
    try {
      await updateDoc(ref, { [`items.${id}`]: body });
    } catch (e: any) {
      if (e?.code !== 'not-found') throw e;
      await setDoc(ref, { items: { [id]: body } }, { merge: true });
    }
  }

  async remove(col: Col, id: string) {
    if (col === 'games') { mirrorSet(id, null); await deleteDoc(doc(this.db, 'gameSessions', id)); return; }
    if (col === 'config') { await deleteDoc(this.ref(col)); return; }
    await updateDoc(this.ref(col), { [`items.${id}`]: deleteField() }).catch((e) => { if (e?.code !== 'not-found') throw e; });
  }

  /** Create the shared documents players need before any admin edits (players may not create them). */
  async ensureDocs() {
    for (const col of ['questions', 'categories', 'departments', 'leaderboard'] as Col[]) {
      const ref = this.ref(col);
      if (!(await getDoc(ref)).exists()) await setDoc(ref, { items: {} });
    }
  }
}

const AI_KEY = 'dgn:ai-config';

export class FirebaseFreeBackend extends StoreBackend implements Backend {
  kind = 'firebase' as const;
  label = `Firebase (תוכנית חינמית) – ${config.projectId ?? ''}`;
  serverAuthoritative = false;
  authMode = 'password' as const;
  private fs: FirestoreStore;
  private auth;

  constructor() {
    if (!config.projectId || !config.apiKey) {
      throw new Error('חסרות הגדרות Firebase. השלימו את הקובץ ‎.env.firebase.');
    }
    const store = new FirestoreStore();
    super(store);
    this.fs = store;
    this.auth = getAuth();
    if (env.VITE_FIREBASE_EMULATOR === 'true') connectAuthEmulator(this.auth, 'http://127.0.0.1:9099', { disableWarnings: true });
  }

  async ready() {
    await Promise.race([this.warmCaches(), new Promise((r) => setTimeout(r, 8000))]);
  }

  onConnection(cb: (c: ConnectionState) => void): Unsub { return this.fs.onConnection(cb); }

  onAdmin(cb: (u: AdminUser | null) => void): Unsub {
    return onAuthStateChanged(this.auth, async (u) => {
      if (!u) return cb(null);
      const a = await getDoc(doc(this.fs.db, 'admins', u.uid)).catch(() => null);
      if (!a?.exists()) return cb(null);
      await this.fs.ensureDocs().catch((e) => console.warn('ensureDocs', e));
      cb({ id: u.uid, name: (a.data() as any).name || u.email || 'מנהל' });
    });
  }
  async login(email: string, password: string) {
    try {
      const cred = await signInWithEmailAndPassword(this.auth, email, password);
      const a = await getDoc(doc(this.fs.db, 'admins', cred.user.uid));
      if (!a.exists()) {
        const uid = cred.user.uid;
        await signOut(this.auth);
        throw new Error(`המשתמש קיים אבל אינו מוגדר כמנהל. ב-Firestore צרו מסמך admins/${uid}`);
      }
    } catch (e: any) {
      if (String(e?.code).startsWith('auth/')) throw new Error('אימייל או סיסמה שגויים');
      throw e;
    }
  }
  async logout() { await signOut(this.auth); }

  /** One write for the whole board instead of one per player. */
  async resetResults() {
    for (const g of await this.store.list('games')) await this.store.remove('games', g.id);
    await setDoc(doc(this.fs.db, 'board', 'main'), { items: {} });
  }

  // ---------- AI: key stays in this admin's browser only ----------
  aiConfig = {
    get(): LocalAiConfig | null { try { return JSON.parse(localStorage.getItem(AI_KEY) || 'null'); } catch { return null; } },
    set(c: LocalAiConfig | null) { try { if (c) localStorage.setItem(AI_KEY, JSON.stringify(c)); else localStorage.removeItem(AI_KEY); } catch { /* ignore */ } },
  };

  async aiStatus() {
    const c = this.aiConfig.get();
    if (c?.apiKey) return { available: true, note: `מחובר ל-${c.provider === 'gemini' ? 'Google Gemini' : 'Anthropic Claude'} (המפתח שמור רק בדפדפן הזה)` };
    return { available: false, note: 'כדי להפעיל את יצירת התשובות: הגדרות המשחק ← חיבור AI. מפתח Gemini חינמי מ-aistudio.google.com.' };
  }

  async generateWrongAnswers(req: AiRequest): Promise<string[]> {
    const c = this.aiConfig.get();
    if (!c?.apiKey) throw new Error('לא הוגדר מפתח AI בדפדפן הזה (הגדרות המשחק ← חיבור AI)');
    const prompt = buildAiPrompt(req);
    let text = '';
    if (c.provider === 'gemini') {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(c.model || 'gemini-2.5-flash')}:generateContent`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-goog-api-key': c.apiKey },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { temperature: 1, responseMimeType: 'application/json' } }),
      });
      if (!r.ok) throw new Error(r.status === 400 || r.status === 403 ? 'מפתח ה-Gemini לא תקין' : r.status === 429 ? 'הגעתם למגבלה החינמית של Gemini – נסו שוב בעוד דקה' : `שגיאה מ-Gemini (${r.status})`);
      const j = await r.json();
      text = (j.candidates?.[0]?.content?.parts ?? []).map((p: { text?: string }) => p.text ?? '').join('');
    } else {
      const r = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-api-key': c.apiKey, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' },
        body: JSON.stringify({ model: c.model || 'claude-sonnet-5-5', max_tokens: 400, messages: [{ role: 'user', content: prompt }] }),
      });
      if (!r.ok) throw new Error(r.status === 401 ? 'מפתח ה-Anthropic לא תקין' : `שגיאה מ-Anthropic (${r.status})`);
      const j = await r.json();
      text = (j.content ?? []).map((p: { text?: string }) => p.text ?? '').join('');
    }
    return parseAiAnswers(text, req.count, req.correct);
  }
}
