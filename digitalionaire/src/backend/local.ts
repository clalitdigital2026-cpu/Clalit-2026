// Local demo backend: localStorage + BroadcastChannel. Works offline and syncs between tabs/windows of the
// same browser (e.g. game on one screen, /leaderboard on another). Clearly labelled as a demo environment.
import { DEFAULT_SETTINGS } from '../engine/types';
import type { AdminUser, AiRequest, ConnectionState, Unsub } from './types';
import { StoreBackend, type Col, type DocStore } from './storeBackend';
import type { Category, Department, LeaderboardEntry, Question, Settings } from '../engine/types';

export interface BankSnapshot {
  createdAt: number;
  settings: Settings;
  categories: Category[];
  questions: Question[];
  departments: Department[];
  leaderboard: Record<string, LeaderboardEntry>;
}
import type { Backend } from './types';

const PREFIX = 'dgn:v1:';

class LocalStore implements DocStore {
  private listeners = new Map<Col, Set<(docs: any[]) => void>>();
  private channel: BroadcastChannel | null = null;

  constructor() {
    try {
      this.channel = new BroadcastChannel('digitalionaire');
      this.channel.onmessage = (e) => this.emit(e.data as Col, false);
    } catch { /* not supported */ }
    window.addEventListener('storage', (e) => {
      if (e.key?.startsWith(PREFIX)) this.emit(e.key.slice(PREFIX.length) as Col, false);
    });
  }
  private read(col: Col): Record<string, any> {
    try { return JSON.parse(localStorage.getItem(PREFIX + col) || '{}'); } catch { return {}; }
  }
  private write(col: Col, data: Record<string, any>) {
    try { localStorage.setItem(PREFIX + col, JSON.stringify(data)); } catch { throw new Error('האחסון המקומי מלא או חסום'); }
    this.emit(col, true);
  }
  private emit(col: Col, broadcast: boolean) {
    const docs = this.docs(col);
    this.listeners.get(col)?.forEach((cb) => cb(docs));
    if (broadcast) this.channel?.postMessage(col);
  }
  private docs(col: Col) {
    return Object.entries(this.read(col)).map(([id, d]) => ({ ...d, id: d.id ?? id }));
  }
  subscribe(col: Col, cb: (docs: any[]) => void): Unsub {
    if (!this.listeners.has(col)) this.listeners.set(col, new Set());
    this.listeners.get(col)!.add(cb);
    queueMicrotask(() => cb(this.docs(col)));
    return () => this.listeners.get(col)?.delete(cb);
  }
  async get(col: Col, id: string) {
    const d = this.read(col)[id];
    return d ? { ...d, id: d.id ?? id } : undefined;
  }
  async list(col: Col) { return this.docs(col); }
  async set(col: Col, id: string, data: any) {
    const all = this.read(col);
    all[id] = JSON.parse(JSON.stringify(data));
    this.write(col, all);
  }
  async remove(col: Col, id: string) {
    const all = this.read(col);
    delete all[id];
    this.write(col, all);
  }
}

export class LocalBackend extends StoreBackend implements Backend {
  kind = 'local' as const;
  label = 'סביבת הדגמה מקומית (הנתונים נשמרים בדפדפן זה בלבד)';
  serverAuthoritative = false;
  authMode = 'local' as const;
  private admin: AdminUser | null = null;
  private adminListeners = new Set<(u: AdminUser | null) => void>();

  offline = false;

  /** @param snapshot built-in copy of the live question bank, used when the shared database is unreachable */
  constructor(private snapshot?: BankSnapshot) {
    super(new LocalStore());
    if (snapshot) {
      this.offline = true;
      this.label = 'מצב לא מקוון – השאלות מובנות בדף, והתוצאות נשמרות במכשיר הזה בלבד';
    }
    try { if (sessionStorage.getItem(PREFIX + 'admin')) this.admin = { id: 'local', name: 'מנהל מקומי' }; } catch { /* ignore */ }
  }

  async ready() {
    if (this.snapshot) {
      // always refresh content from the built-in snapshot; keep this device's own results
      const snap = this.snapshot;
      await this.store.set('config', 'settings', snap.settings);
      for (const c of snap.categories) await this.store.set('categories', c.id, c);
      for (const q of await this.store.list('questions')) await this.store.remove('questions', q.id);
      for (const q of snap.questions) await this.store.set('questions', q.id, q);
      for (const d of snap.departments) await this.store.set('departments', d.id, d);
      if (!(await this.store.list('leaderboard')).length) for (const [id, e] of Object.entries(snap.leaderboard)) await this.store.set('leaderboard', id, e);
      await this.warmCaches();
      return;
    }
    // first run: load the demo content so the game is playable out of the box
    const seeded = await this.store.get('config', 'settings');
    if (!seeded) {
      await this.store.set('config', 'settings', { ...DEFAULT_SETTINGS });
      await this.loadDemoData();
    }
    await this.warmCaches();
  }

  onConnection(cb: (c: ConnectionState) => void): Unsub {
    const fire = () => cb({ online: true });
    fire();
    return () => {};
  }

  onAdmin(cb: (u: AdminUser | null) => void): Unsub {
    this.adminListeners.add(cb);
    cb(this.admin);
    return () => this.adminListeners.delete(cb);
  }
  /** Local demo only: a passcode kept in the build env (VITE_LOCAL_ADMIN_CODE, default "1234"). Not a security boundary. */
  async login(_email: string, password: string) {
    const code = (import.meta.env.VITE_LOCAL_ADMIN_CODE as string | undefined) || '1234';
    if (password !== code) throw new Error('קוד מנהל שגוי');
    this.admin = { id: 'local', name: 'מנהל מקומי' };
    try { sessionStorage.setItem(PREFIX + 'admin', '1'); } catch { /* ignore */ }
    this.adminListeners.forEach((cb) => cb(this.admin));
  }
  async logout() {
    this.admin = null;
    try { sessionStorage.removeItem(PREFIX + 'admin'); } catch { /* ignore */ }
    this.adminListeners.forEach((cb) => cb(null));
  }

  async aiStatus() {
    return {
      available: false,
      note: 'בסביבה המקומית אין חיבור ל-AI. החיבור פעיל בגרסה המפורסמת (Claude) ובגרסת Firebase (Cloud Function עם מפתח API).',
    };
  }
  async generateWrongAnswers(_req: AiRequest): Promise<string[]> {
    throw new Error('יצירת תשובות ב-AI אינה זמינה בסביבה המקומית');
  }
}
