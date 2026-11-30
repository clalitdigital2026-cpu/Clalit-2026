// Shared data model — used by the client, the local/artifact backends and Cloud Functions.

export type Difficulty = 'easy' | 'medium' | 'hard';
export const DIFFICULTIES: Difficulty[] = ['easy', 'medium', 'hard'];
export const DIFFICULTY_LABEL: Record<Difficulty, string> = { easy: 'קל', medium: 'בינוני', hard: 'קשה' };

export type IconKey =
  | 'globe' | 'sparkles' | 'chat' | 'cube' | 'heart' | 'shield' | 'chip' | 'phone'
  | 'cloud' | 'chart' | 'bolt' | 'stethoscope' | 'calendar' | 'code' | 'rocket' | 'pill';

export interface Category {
  id: string;
  name: string;
  description: string;
  icon: IconKey;
  color: string;
  imageUrl?: string;
  active: boolean;
  order: number;
  isDemo?: boolean;
}

export interface Question {
  id: string;
  categoryId: string;
  text: string;
  difficulty: Difficulty;
  correct: string;
  wrong: [string, string, string];
  explanation?: string;
  imageUrl?: string;
  active: boolean;
  /** Demo/sample questions must be approved by an admin before they are used in conference mode. */
  needsApproval?: boolean;
  isDemo?: boolean;
  createdAt?: number;
  updatedAt?: number;
}

export interface Department {
  id: string;
  name: string;
  hidden: boolean;
  order: number;
  isDemo?: boolean;
}

export interface PrizeStep {
  amount: number;
  difficulty: Difficulty;
}

export interface Settings {
  version: number;
  gameOpen: boolean;
  closedMessage: string;
  /** Test environment: demo questions (awaiting approval) are playable and results are tagged as demo. */
  demoMode: boolean;
  ladder: PrizeStep[];
  timerEnabled: boolean;
  timePerDifficulty: Record<Difficulty, number>;
  transitionSeconds: number;
  revealSeconds: number;
  lockSeconds: number;
  idleReturnSeconds: number;
  attractTagline: string;
  introLines: string[];
  endTitle: string;
  musicVolume: number;
  sfxVolume: number;
  showLadder: boolean;
  effects: { particles: boolean; beams: boolean; confetti: boolean; rings: boolean };
  leaderboard: {
    showDepartments: boolean;
    rotateSeconds: number;
    minDeptParticipants: number;
    pageSize: number;
    autoScroll: boolean;
  };
}

export const DEFAULT_LADDER: PrizeStep[] = [
  { amount: 100, difficulty: 'easy' },
  { amount: 500, difficulty: 'easy' },
  { amount: 1000, difficulty: 'easy' },
  { amount: 5000, difficulty: 'medium' },
  { amount: 10000, difficulty: 'medium' },
  { amount: 25000, difficulty: 'medium' },
  { amount: 50000, difficulty: 'medium' },
  { amount: 100000, difficulty: 'hard' },
  { amount: 250000, difficulty: 'hard' },
  { amount: 1000000, difficulty: 'hard' },
];

export const DEFAULT_SETTINGS: Settings = {
  version: 1,
  gameOpen: true,
  closedMessage: 'המשחק ייפתח בקרוב. בינתיים – תתאמנו על הידע הדיגיטלי!',
  demoMode: true,
  ladder: DEFAULT_LADDER,
  timerEnabled: true,
  timePerDifficulty: { easy: 30, medium: 30, hard: 30 },
  transitionSeconds: 5,
  revealSeconds: 3.2,
  lockSeconds: 1.2,
  idleReturnSeconds: 45,
  attractTagline: '{questions} שאלות. {categories} עולמות דיגיטליים. מיליון אחד.',
  introLines: ['היי, {name}!', '{questions} שאלות בדרך למיליון.', 'טעות אחת והמשחק נגמר.', 'המיליון מחכה לך!'],
  endTitle: 'עד כאן, אבל איזו דרך!',
  musicVolume: 0.55,
  sfxVolume: 0.8,
  showLadder: true,
  effects: { particles: true, beams: true, confetti: true, rings: true },
  leaderboard: { showDepartments: true, rotateSeconds: 30, minDeptParticipants: 2, pageSize: 6, autoScroll: true },
};

export type EndReason = 'wrong' | 'timeout' | 'won' | 'abandoned';

export interface GameStep {
  questionId: string;
  categoryId: string;
  difficulty: Difficulty;
  prize: number;
  /** order of answer ids shown, e.g. ['c','w2','w0','w1'] — 'c' is the correct answer */
  order: string[];
}

export interface GameAnswer {
  index: number;
  /** position chosen (0-3) or null on timeout */
  choice: number | null;
  correct: boolean;
  timeMs: number;
}

export interface GameSession {
  id: string;
  playerName: string;
  playerKey: string;
  departmentId: string;
  departmentName: string;
  startedAt: number;
  endedAt?: number;
  steps: GameStep[];
  answers: GameAnswer[];
  correctCount: number;
  score: number;
  totalTimeMs: number;
  status: 'active' | 'finished';
  endReason?: EndReason;
  won: boolean;
  settingsVersion: number;
  isDemo: boolean;
}

export interface LeaderboardEntry {
  key: string;
  name: string;
  departmentId: string;
  departmentName: string;
  score: number;
  correctCount: number;
  totalQuestions: number;
  timeMs: number;
  gameId: string;
  achievedAt: number;
  won: boolean;
  isDemo: boolean;
  attempts: number;
}

/** What the browser receives for a question — never includes which option is correct. */
export interface PublicQuestion {
  index: number;
  questionId: string;
  categoryId: string;
  difficulty: Difficulty;
  prize: number;
  previousPrize: number;
  text: string;
  imageUrl?: string;
  options: string[];
}

export interface PublicGame {
  id: string;
  playerName: string;
  departmentName: string;
  departmentId: string;
  total: number;
  questions: PublicQuestion[];
  answers: GameAnswer[];
  score: number;
  status: 'active' | 'finished';
  isDemo: boolean;
}

export interface AnswerResult {
  correct: boolean;
  correctChoice: number;
  explanation?: string;
  score: number;
  correctCount: number;
  finished: boolean;
  endReason?: EndReason;
  summary?: GameSummary;
}

export interface GameSummary {
  gameId: string;
  score: number;
  correctCount: number;
  total: number;
  reached: number;
  totalTimeMs: number;
  rank: number;
  totalPlayers: number;
  personalBest: number;
  previousBest: number | null;
  isNewPersonalBest: boolean;
  isFirstPlace: boolean;
  /** true when this score beat the previous top score of the whole competition */
  brokeRecord: boolean;
  won: boolean;
  endReason: EndReason;
}

export interface PublicStats {
  participants: number;
  games: number;
  topScore: number;
  leader?: { name: string; departmentName: string; score: number };
  millionaires: number;
}

export interface Shortage {
  difficulty: Difficulty;
  needed: number;
  available: number;
  missing: number;
}
