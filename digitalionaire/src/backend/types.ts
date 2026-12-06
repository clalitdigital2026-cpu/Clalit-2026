import type {
  AnswerResult, Category, Department, GameSession, LeaderboardEntry, PublicGame, Question, Settings, Difficulty,
} from '../engine/types';

export type Unsub = () => void;

export interface AdminUser {
  id: string;
  name: string;
}

export type AiStyle = 'funny' | 'confusing' | 'professional' | 'mixed';

export interface AiRequest {
  question: string;
  correct: string;
  difficulty: Difficulty;
  style: AiStyle;
  category?: string;
  count: number;
  avoid: string[];
}

/** AI settings kept only in this admin's browser (free Firebase mode has no server to hold a secret). */
export interface LocalAiConfig {
  provider: 'gemini' | 'anthropic';
  apiKey: string;
  model: string;
}

export interface ConnectionState {
  online: boolean;
  /** human readable note shown in a toast when the connection is shaky */
  note?: string;
}

export interface Backend {
  kind: 'local' | 'artifact' | 'firebase';
  /** shown in admin & footer */
  label: string;
  /** set when the shared database could not be reached and the built-in question bank is used */
  offline?: boolean;
  /** true when the correct answers never reach the browser */
  serverAuthoritative: boolean;
  ready(): Promise<void>;

  onSettings(cb: (s: Settings) => void): Unsub;
  onCategories(cb: (c: Category[]) => void): Unsub;
  onDepartments(cb: (d: Department[]) => void): Unsub;
  onLeaderboard(cb: (e: LeaderboardEntry[]) => void): Unsub;
  onConnection(cb: (c: ConnectionState) => void): Unsub;

  // ---- game (no auth) ----
  startGame(name: string, departmentId: string, recentQuestionIds: string[]): Promise<PublicGame>;
  answer(gameId: string, index: number, choice: number | null, timeMs: number): Promise<AnswerResult>;
  abandon(gameId: string): Promise<void>;
  getGame(gameId: string): Promise<PublicGame | null>;

  // ---- admin ----
  authMode: 'password' | 'platform' | 'local';
  onAdmin(cb: (u: AdminUser | null) => void): Unsub;
  login(email: string, password: string): Promise<void>;
  logout(): Promise<void>;

  onQuestions(cb: (q: Question[]) => void): Unsub;
  onGames(cb: (g: GameSession[]) => void): Unsub;

  saveSettings(s: Settings): Promise<void>;
  saveCategory(c: Category): Promise<void>;
  deleteCategory(id: string, moveQuestionsTo?: string): Promise<void>;
  saveQuestion(q: Question): Promise<void>;
  saveQuestions(qs: Question[]): Promise<void>;
  deleteQuestion(id: string): Promise<void>;
  saveDepartment(d: Department): Promise<void>;
  saveDepartments(ds: Department[]): Promise<void>;
  deleteDepartment(id: string): Promise<void>;
  deleteGame(id: string): Promise<void>;
  resetResults(): Promise<void>;
  loadDemoData(): Promise<void>;
  clearDemoData(opts: { results: boolean; questions: boolean; departments: boolean }): Promise<void>;

  aiStatus(): Promise<{ available: boolean; note: string }>;
  generateWrongAnswers(req: AiRequest): Promise<string[]>;
  /** present only when the AI key is configured per admin device (free Firebase mode) */
  aiConfig?: { get(): LocalAiConfig | null; set(c: LocalAiConfig | null): void };
}
