// claude.ai Artifact backend: the shared, realtime `db` capability + `sample` (Claude) for AI answers.
// Admin = the artifact's owner/editors (verified by claude.ai), players need no login.
import { buildAiPrompt, parseAiAnswers } from '../engine/ai';
import type { AdminUser, AiRequest, Backend, ConnectionState, Unsub } from './types';
import { StoreBackend, type Col, type DocStore } from './storeBackend';

/* eslint-disable @typescript-eslint/no-explicit-any */
type AnyDb = any;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

class ArtifactStore implements DocStore {
  private conn = new Set<(c: ConnectionState) => void>();
  private cacheState = new Map<Col, boolean>();
  constructor(private db: AnyDb) {}

  onConnection(cb: (c: ConnectionState) => void) {
    this.conn.add(cb);
    const fire = () => this.report();
    window.addEventListener('online', fire);
    window.addEventListener('offline', fire);
    this.report();
    return () => { this.conn.delete(cb); window.removeEventListener('online', fire); window.removeEventListener('offline', fire); };
  }
  private report() {
    const stale = Array.from(this.cacheState.values()).some(Boolean);
    const online = navigator.onLine && !stale;
    this.conn.forEach((cb) => cb({ online, note: online ? undefined : 'החיבור לשרת לא יציב – מנסים להתחבר מחדש…' }));
  }

  subscribe(col: Col, cb: (docs: any[]) => void): Unsub {
    let timer: any = setTimeout(() => { this.cacheState.set(col, true); this.report(); }, 10000);
    const unsub = this.db.collection(col).onSnapshot(
      (snap: any) => {
        if (!snap.metadata.fromCache) {
          clearTimeout(timer); timer = null;
          if (this.cacheState.get(col)) { this.cacheState.set(col, false); this.report(); }
        }
        cb(snap.docs.map((d: any) => ({ ...d.data(), id: (d.data() as any).id ?? d.id })));
      },
      (e: any) => {
        clearTimeout(timer);
        this.cacheState.set(col, true);
        this.report();
        console.warn('db subscription ended', col, e?.code);
      },
    );
    return () => { clearTimeout(timer); unsub(); };
  }
  private async retry<T>(fn: () => Promise<T>): Promise<T> {
    try { return await fn(); } catch (e: any) {
      if (e?.code === 'unavailable' || e?.code === 'resource_exhausted') { await sleep(400 + Math.random() * 800); return fn(); }
      if (e?.code === 'invalid_argument') throw new Error('אין הרשאה לשמור נתונים בדף הזה. בקשו מבעל המשחק הרשאת "Contributor".');
      if (e?.code === 'quota_exceeded') throw new Error('מאגר הנתונים מלא – יש למחוק תוצאות ישנות במערכת הניהול.');
      throw e;
    }
  }
  async get(col: Col, id: string) {
    const snap = await this.retry(() => this.db.doc(`${col}/${id}`).get()) as any;
    if (!snap.exists) return undefined;
    const d = snap.data();
    return { ...d, id: d.id ?? id };
  }
  async list(col: Col) {
    const snap = await this.retry(() => this.db.collection(col).get()) as any;
    return snap.docs.map((d: any) => ({ ...d.data(), id: d.data().id ?? d.id }));
  }
  async set(col: Col, id: string, data: any) {
    const clean = JSON.parse(JSON.stringify(data));
    await this.retry(() => this.db.doc(`${col}/${id}`).set(clean));
  }
  async remove(col: Col, id: string) {
    await this.retry(() => this.db.doc(`${col}/${id}`).delete());
  }
}

export class ArtifactBackend extends StoreBackend implements Backend {
  kind = 'artifact' as const;
  label = 'גרסה מפורסמת (claude.ai) – נתונים משותפים בזמן אמת';
  serverAuthoritative = false;
  authMode = 'platform' as const;
  private admin: AdminUser | null = null;

  constructor(private db: AnyDb, private user: any, private sample: any) {
    super(new ArtifactStore(db));
  }

  async ready() {
    if (this.user) {
      try {
        if (await this.user.canEdit()) this.admin = { id: 'owner', name: 'מנהל המשחק' };
      } catch { /* ignore */ }
    }
    // Don't block first paint forever if the store is slow.
    await Promise.race([this.warmCaches(), sleep(8000)]);
  }

  onConnection(cb: (c: ConnectionState) => void): Unsub {
    return (this.store as ArtifactStore).onConnection(cb);
  }
  onAdmin(cb: (u: AdminUser | null) => void): Unsub {
    cb(this.admin);
    return () => {};
  }
  async login() {
    if (!this.admin) throw new Error('רק בעלי הדף ועורכים שהוזמנו יכולים לנהל את המשחק.');
  }
  async logout() { /* platform session */ }

  async aiStatus() {
    if (!this.sample) return { available: false, note: 'חיבור ה-AI לא זמין בתצוגה הזו של הדף.' };
    return { available: true, note: 'מחובר ל-Claude דרך claude.ai' };
  }
  async generateWrongAnswers(req: AiRequest): Promise<string[]> {
    if (!this.sample) throw new Error('חיבור ה-AI לא זמין בתצוגה הזו.');
    const prompt = buildAiPrompt(req);
    try {
      const val = await this.sample.json(prompt, { modelTier: 'default', cache: false });
      return parseAiAnswers(val, req.count, req.correct);
    } catch (e: any) {
      if (e?.code === 'not_granted') throw new Error('לא ניתן אישור לשימוש ב-AI בדף הזה.');
      if (e?.code === 'rate_limited') throw new Error('יותר מדי בקשות ל-AI. נסו שוב בעוד דקה.');
      if (e?.text) return parseAiAnswers(e.text, req.count, req.correct);
      throw new Error(e?.message || 'יצירת התשובות נכשלה');
    }
  }
}

/** Resolves the Artifact backend, or null when this view has no shared db (signed out / outside claude.ai). */
export async function createArtifactBackend(): Promise<ArtifactBackend | null> {
  const c = (window as any).claude;
  if (!c?.use) return null;
  const db = await c.use('db').catch(() => null);
  if (!db) return null;
  const [user, sample] = await Promise.all([c.use('user').catch(() => null), c.use('sample').catch(() => null)]);
  return new ArtifactBackend(db, user, sample);
}
