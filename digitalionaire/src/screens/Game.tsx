import { AnimatePresence, motion } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useData } from '../state';
import { soundManager } from '../sound/SoundManager';
import { stageFx } from '../components/stageFx';
import { celebrate } from '../components/Celebration';
import type { AnswerResult, GameSummary, PublicGame } from '../engine/types';
import { ShortageError, playerKey } from '../engine/core';
import { AttractScreen } from './Attract';
import { RegisterScreen } from './Register';
import { IntroScreen } from './Intro';
import { TransitionScreen } from './Transition';
import { QuestionScreen } from './Question';
import { GameOverScreen, WinScreen } from './GameOver';
import { ConfirmDialog } from '../components/Dialog';
import { UiIcon } from '../components/Icons';

export type Phase =
  | { name: 'attract' }
  | { name: 'register' }
  | { name: 'intro' }
  | { name: 'transition'; index: number }
  | { name: 'question'; index: number }
  | { name: 'over' }
  | { name: 'win' };

export interface Player { name: string; departmentId: string }

const ACTIVE_KEY = 'dgn:active-game';
const RECENT_KEY = 'dgn:recent:';

function store(key: string, v: unknown) { try { if (v == null) localStorage.removeItem(key); else localStorage.setItem(key, JSON.stringify(v)); } catch { /* ignore */ } }
function load<T>(key: string): T | null { try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : null; } catch { return null; } }

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function Game() {
  const { backend, settings } = useData();
  const [phase, setPhase] = useState<Phase>({ name: 'attract' });
  const [player, setPlayer] = useState<Player | null>(null);
  const [game, setGame] = useState<PublicGame | null>(null);
  const [results, setResults] = useState<(boolean | null)[]>([]);
  const [score, setScore] = useState(0);
  const [summary, setSummary] = useState<GameSummary | null>(null);
  const [lastResult, setLastResult] = useState<AnswerResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);
  const [confirmExit, setConfirmExit] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    soundManager.setVolumes(settings.musicVolume, settings.sfxVolume);
    stageFx.effects = { particles: settings.effects.particles, beams: settings.effects.beams, rings: settings.effects.rings };
    celebrate.setEnabled(settings.effects.confetti);
  }, [settings]);

  // ---- restore an active game after a refresh / crash ----
  useEffect(() => {
    const saved = load<{ gameId: string; player: Player }>(ACTIVE_KEY);
    if (!saved) return;
    backend.getGame(saved.gameId).then((g) => {
      if (!g || g.status !== 'active') { store(ACTIVE_KEY, null); return; }
      setPlayer(saved.player);
      setGame(g);
      setResults(g.questions.map((_, i) => (g.answers[i] ? g.answers[i].correct : null)));
      setScore(g.score);
      setPhase({ name: 'transition', index: g.answers.length });
      setToast('המשחק שוחזר מהנקודה שבה נעצר');
    }).catch(() => store(ACTIVE_KEY, null));
  }, [backend]);

  useEffect(() => { if (toast) { const t = setTimeout(() => setToast(null), 3500); return () => clearTimeout(t); } }, [toast]);

  const resetToAttract = useCallback(() => {
    store(ACTIVE_KEY, null);
    setPlayer(null); setGame(null); setSummary(null); setResults([]); setScore(0); setLastResult(null); setError(null);
    setPhase({ name: 'attract' });
  }, []);

  const begin = useCallback(async (p: Player) => {
    setStarting(true); setError(null);
    try {
      const key = playerKey(p.name, p.departmentId);
      const recent = load<string[]>(RECENT_KEY + key) ?? [];
      const g = await backend.startGame(p.name, p.departmentId, recent);
      store(RECENT_KEY + key, [...g.questions.map((q) => q.questionId), ...recent].slice(0, 40));
      store(ACTIVE_KEY, { gameId: g.id, player: p });
      setPlayer(p); setGame(g); setResults(g.questions.map(() => null)); setScore(0); setSummary(null); setLastResult(null);
      setPhase({ name: 'intro' });
    } catch (e) {
      if (e instanceof ShortageError || (e as any)?.shortages) setError('המשחק עדיין לא מוכן – אין מספיק שאלות פעילות. פנו לצוות העמדה.');
      else setError((e as Error).message || 'לא הצלחנו להתחיל משחק. נסו שוב.');
    } finally { setStarting(false); }
  }, [backend]);

  /** Submit with retries. The server treats a repeated (gameId, index) as the same answer, so retries never double count. */
  const submit = useCallback(async (index: number, choice: number | null, timeMs: number): Promise<AnswerResult> => {
    let attempt = 0;
    for (;;) {
      try {
        const r = await backend.answer(game!.id, index, choice, timeMs);
        return r;
      } catch (e) {
        attempt++;
        if (attempt >= 6) throw e;
        setToast('החיבור לשרת לא יציב – מנסים לשמור שוב…');
        await sleep(Math.min(4000, 500 * 2 ** attempt));
      }
    }
  }, [backend, game]);

  const onAnswered = useCallback((index: number, r: AnswerResult) => {
    setLastResult(r);
    setScore(r.score);
    setResults((prev) => { const n = prev.slice(); n[index] = r.correct; return n; });
    if (r.finished) {
      store(ACTIVE_KEY, null);
      if (r.summary) setSummary(r.summary);
    }
  }, []);

  const afterReveal = useCallback((index: number, r: AnswerResult) => {
    if (!r.finished) setPhase({ name: 'transition', index: index + 1 });
    else if (r.endReason === 'won') setPhase({ name: 'win' });
    else setPhase({ name: 'over' });
  }, []);

  const exitGame = useCallback(async () => {
    setConfirmExit(false);
    if (game && phase.name !== 'over' && phase.name !== 'win') backend.abandon(game.id).catch(() => {});
    resetToAttract();
  }, [backend, game, phase.name, resetToAttract]);

  const inGame = ['intro', 'transition', 'question'].includes(phase.name);
  const key = phase.name + ('index' in phase ? phase.index : '');

  return (
    <div className="game-root">
      <AnimatePresence mode="wait">
        <motion.div
          key={key}
          className="screen"
          // no filter/blur here: Safari renders a blurred screen full of clip-path + drop-shadow plates as torn strips
          initial={{ opacity: 0, scale: 1.03 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={{ duration: 0.45, ease: [0.2, 0.7, 0.2, 1] }}
        >
          {phase.name === 'attract' && <AttractScreen onStart={() => setPhase({ name: 'register' })} />}
          {phase.name === 'register' && (
            <RegisterScreen
              initial={player}
              busy={starting}
              error={error}
              onBack={resetToAttract}
              onSubmit={begin}
            />
          )}
          {phase.name === 'intro' && game && player && (
            <IntroScreen name={player.name} total={game.total} onDone={() => setPhase({ name: 'transition', index: 0 })} />
          )}
          {phase.name === 'transition' && game && (
            <TransitionScreen game={game} index={phase.index} score={score} onDone={() => setPhase({ name: 'question', index: phase.index })} />
          )}
          {phase.name === 'question' && game && (
            <QuestionScreen
              key={phase.index}
              game={game}
              index={phase.index}
              score={score}
              results={results}
              submit={submit}
              onAnswered={onAnswered}
              onRevealDone={afterReveal}
            />
          )}
          {phase.name === 'over' && game && player && (
            <GameOverScreen
              player={player} game={game} summary={summary} lastResult={lastResult} score={score}
              onReplay={() => begin(player)} onNewPlayer={() => { resetToAttract(); setPhase({ name: 'register' }); }}
              onIdle={resetToAttract}
            />
          )}
          {phase.name === 'win' && game && player && (
            <WinScreen
              player={player} summary={summary}
              onReplay={() => begin(player)} onNewPlayer={() => { resetToAttract(); setPhase({ name: 'register' }); }}
              onIdle={resetToAttract}
            />
          )}
        </motion.div>
      </AnimatePresence>

      {inGame && (
        <button className="corner-btn corner-btn--exit" onClick={() => setConfirmExit(true)} aria-label="יציאה מהמשחק">
          <UiIcon name="x" size={16} /> יציאה
        </button>
      )}
      {starting && phase.name !== 'register' && <div className="loading-veil"><div className="spinner" /></div>}
      {phase.name !== 'register' && error && (
        <div className="toast toast--error" role="alert">{error} <button onClick={() => setError(null)}>סגירה</button></div>
      )}
      {toast && <div className="toast" role="status">{toast}</div>}
      <ConfirmDialog
        open={confirmExit}
        title="לצאת מהמשחק?"
        body="המשחק הנוכחי יסתיים ונחזור למסך הפתיחה."
        confirm="כן, לצאת"
        cancel="להמשיך לשחק"
        onConfirm={exitGame}
        onCancel={() => setConfirmExit(false)}
      />
    </div>
  );
}
