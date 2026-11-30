import { AnimatePresence, motion } from 'framer-motion';
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { useData } from '../state';
import { soundManager } from '../sound/SoundManager';
import { stageFx, GOLD, GREEN, RED } from '../components/stageFx';
import { celebrate } from '../components/Celebration';
import { CategoryBadge, ClalitLogo, CountUp, Hex, Pill, PrizeLadder, ProgressSegments, TimerRing } from '../components/ui';
import { UiIcon } from '../components/Icons';
import { useStaged } from '../components/FitStage';
import type { AnswerResult, PublicGame } from '../engine/types';
import { formatPoints } from '../engine/core';

const LETTERS = ['א', 'ב', 'ג', 'ד'];
const CORRECT_MSGS = ['בול!', 'תשובה נכונה!', 'יש לך את זה!', 'עוד צעד בדרך למיליון!', 'הדיגיטל זורם לך בדם!', 'המיליון מתקרב!', 'איזו שליטה בחומר!', 'מישהו פה עשה שיעורי בית!', 'זה כבר נראה רציני!'];
const WRONG_MSGS = ['לא הפעם!', 'היית בכיוון!', 'גם לדיגיטל יש לפעמים באגים.', 'אופס! אולי בסיבוב הבא.', 'המיליון יחכה לך.', 'הזדמנות מצוינת למשחק חוזר!'];
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];

type St = 'entering' | 'answering' | 'locked' | 'revealed';

export function QuestionScreen({ game, index, score, results, submit, onAnswered, onRevealDone }: {
  game: PublicGame; index: number; score: number; results: (boolean | null)[];
  submit: (index: number, choice: number | null, timeMs: number) => Promise<AnswerResult>;
  onAnswered: (index: number, r: AnswerResult) => void;
  onRevealDone: (index: number, r: AnswerResult) => void;
}) {
  const { settings, categories } = useData();
  const q = game.questions[index];
  const cat = categories.find((c) => c.id === q.categoryId);
  const isMillion = index === game.total - 1;
  const level = index / Math.max(1, game.total - 1);
  const total = settings.timerEnabled ? settings.timePerDifficulty[q.difficulty] ?? 30 : 0;

  const [st, setSt] = useState<St>('entering');
  const [shownAnswers, setShownAnswers] = useState(0);
  const [remaining, setRemaining] = useState(total);
  const [chosen, setChosen] = useState<number | null>(null);
  const [result, setResult] = useState<AnswerResult | null>(null);
  const [timedOut, setTimedOut] = useState(false);
  const [message, setMessage] = useState('');
  const [saveError, setSaveError] = useState<string | null>(null);
  const startRef = useRef(0);
  const lockRef = useRef(false);
  const answerRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const wide = useWide();

  // entrance: question, then answers one by one; timer starts only when all answers are visible
  useEffect(() => {
    stageFx.setMood(isMillion ? 'million' : q.difficulty);
    soundManager.play('questionIn', isMillion ? 1 : 0);
    const ts: number[] = [];
    for (let i = 0; i < 4; i++) {
      ts.push(window.setTimeout(() => { setShownAnswers(i + 1); soundManager.play('answerIn', i); }, 700 + i * 380));
    }
    ts.push(window.setTimeout(() => { startRef.current = performance.now(); setSt('answering'); }, 700 + 4 * 380 + 250));
    return () => { ts.forEach(clearTimeout); stageFx.danger = 0; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const reveal = useCallback((r: AnswerResult, choice: number | null) => {
    setResult(r);
    setSt('revealed');
    onAnswered(index, r);
    const el = answerRefs.current[r.correctChoice];
    const rect = el?.getBoundingClientRect();
    const origin = rect ? { x: (rect.left + rect.width / 2) / innerWidth, y: (rect.top + rect.height / 2) / innerHeight } : { x: 0.5, y: 0.6 };
    if (r.correct) {
      setMessage(isMillion ? 'מיליון!!!' : pick(CORRECT_MSGS));
      soundManager.play('correct', level);
      stageFx.pulse(GREEN, origin.x, origin.y, 0.8 + level);
      celebrate.confetti(0.35 + level * 1.1, undefined, origin);
      if (!r.finished) setTimeout(() => soundManager.play('ladderUp'), 700);
    } else {
      setMessage(choice === null ? 'נגמר הזמן!' : pick(WRONG_MSGS));
      soundManager.play('wrong');
      soundManager.setMood('off');
      stageFx.setMood('fail');
      stageFx.pulse(RED, origin.x, origin.y, 1);
    }
    const hold = (settings.revealSeconds + (r.explanation ? 2 : 0) + (r.correct ? 0 : 0.8) + (isMillion && r.correct ? -1.5 : 0)) * 1000;
    setTimeout(() => onRevealDone(index, r), Math.max(1200, hold));
  }, [index, isMillion, level, onAnswered, onRevealDone, settings.revealSeconds]);

  const answer = useCallback(async (choice: number | null) => {
    if (lockRef.current) return; // one tap only — no double submit
    lockRef.current = true;
    const timeMs = Math.round(performance.now() - startRef.current);
    stageFx.danger = 0;
    setChosen(choice);
    setSt('locked');
    if (choice === null) setTimedOut(true);
    soundManager.play('lock');
    const el = choice !== null ? answerRefs.current[choice] : null;
    const rect = el?.getBoundingClientRect();
    if (rect) stageFx.pulse(GOLD, (rect.left + rect.width / 2) / innerWidth, (rect.top + rect.height / 2) / innerHeight, 0.6);
    const minWait = new Promise((r) => setTimeout(r, settings.lockSeconds * 1000 + (isMillion ? 900 : 0)));
    try {
      const [r] = await Promise.all([submit(index, choice, timeMs), minWait]);
      reveal(r, choice);
    } catch (e) {
      setSaveError((e as Error).message || 'לא הצלחנו לשמור את התשובה');
    }
  }, [index, isMillion, reveal, settings.lockSeconds, submit]);

  const retrySave = async () => {
    setSaveError(null);
    try { reveal(await submit(index, chosen, Math.round(performance.now() - startRef.current)), chosen); }
    catch (e) { setSaveError((e as Error).message); }
  };

  // timer
  useEffect(() => {
    if (st !== 'answering' || !total) return;
    let raf = 0;
    let lastSec = Math.ceil(total);
    const loop = () => {
      const el = (performance.now() - startRef.current) / 1000;
      const rem = Math.max(0, total - el);
      setRemaining(rem);
      const sec = Math.ceil(rem);
      if (sec !== lastSec) {
        lastSec = sec;
        if (sec <= 5 && sec > 0) soundManager.play('heartbeat', (5 - sec) / 5);
        else if (sec <= 10 && sec > 0) soundManager.play('tick');
      }
      stageFx.danger = rem <= 5 ? Math.min(1, (5 - rem) / 5) * 0.8 + 0.2 : 0;
      if (rem <= 0) { answer(null); return; }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [st, total, answer]);

  // keyboard: 1-4 / א-ד
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (st !== 'answering') return;
      const map: Record<string, number> = { '1': 0, '2': 1, '3': 2, '4': 3, 'א': 0, 'ב': 1, 'ג': 2, 'ד': 3 };
      const i = map[e.key];
      if (i !== undefined) answer(i);
    };
    addEventListener('keydown', k);
    return () => removeEventListener('keydown', k);
  }, [st, answer]);

  const prizes = useMemo(() => game.questions.map((x) => x.prize), [game]);
  const answerState = (i: number) => {
    if (st === 'revealed' && result) {
      if (i === result.correctChoice) return result.correct ? 'correct' : 'reveal';
      if (i === chosen) return 'wrong';
      return 'dim';
    }
    if (st === 'locked') return i === chosen ? 'locked' : 'dim';
    return 'idle';
  };

  return (
    <div className={`qs ${isMillion ? 'is-million' : ''} qs--${q.difficulty} ${st === 'revealed' && result ? (result.correct ? 'is-correct' : 'is-wrong') : ''}`}>
      <header className="qs__top">
        <ClalitLogo height={34} />
        <div className="qs__title">מי רוצה להיות <b>דיגיטליונר?</b></div>
        <div className="qs__hud">
          <div className="hud-box">
            <span className="hud-box__label">הניקוד שלך</span>
            <span className="hud-box__value"><CountUp value={score} /></span>
          </div>
          <div className="hud-box hud-box--prize">
            <span className="hud-box__label">משחקים על</span>
            <span className="hud-box__value tabular">{formatPoints(q.prize)}</span>
          </div>
          {total > 0 && <TimerRing remaining={st === 'entering' ? total : remaining} total={total} size={wide ? 96 : 72} frozen={st === 'locked' || st === 'revealed'} />}
        </div>
      </header>

      <div className="qs__progress">
        <div className="qs__qnum">שאלה <b className="tabular">{index + 1}</b> מתוך {game.total}</div>
        <ProgressSegments total={game.total} current={index} results={results} />
      </div>

      <div className="qs__main">
        <div className="qs__board">
          <div className="qs__tags">
            <CategoryBadge cat={cat} />
            <Pill tone={isMillion ? 'gold' : 'green'}>שווה {formatPoints(q.prize)} נקודות</Pill>
          </div>

          <motion.div initial={{ scaleX: 0.2, opacity: 0 }} animate={{ scaleX: 1, opacity: 1 }} transition={{ duration: 0.55, ease: [0.2, 0.9, 0.2, 1] }} className="qpanel-wrap">
            <Hex className="qpanel">
              {q.imageUrl && <img className="qpanel__img" src={q.imageUrl} alt="" />}
              <h1 className="qpanel__text">{q.text}</h1>
            </Hex>
          </motion.div>

          <div className="answers" role="group" aria-label="תשובות">
            {q.options.map((opt, i) => {
              const s = answerState(i);
              return (
                <motion.div key={i} className="answer-cell" initial={{ opacity: 0, x: i % 2 === 0 ? 60 : -60, scale: 0.9 }}
                  animate={i < shownAnswers ? { opacity: 1, x: 0, scale: 1 } : {}} transition={{ type: 'spring', stiffness: 260, damping: 22 }}>
                  <Hex
                    as="button"
                    ref={(el: HTMLButtonElement | null) => (answerRefs.current[i] = el)}
                    className={`answer answer--${s}`}
                    disabled={st !== 'answering'}
                    onClick={() => answer(i)}
                    aria-label={`תשובה ${LETTERS[i]}: ${opt}${s === 'correct' || s === 'reveal' ? ' – התשובה הנכונה' : s === 'wrong' ? ' – שגויה' : ''}`}
                  >
                    <span className="answer__letter">{LETTERS[i]}.</span>
                    <span className="answer__text">{opt}</span>
                    {(s === 'correct' || s === 'reveal') && <span className="answer__mark answer__mark--ok"><UiIcon name="check" size={26} /></span>}
                    {s === 'wrong' && <span className="answer__mark answer__mark--bad"><UiIcon name="x" size={26} /></span>}
                    {s === 'correct' && <span className="answer__burst" aria-hidden="true" />}
                  </Hex>
                </motion.div>
              );
            })}
          </div>

          <div className="qs__status" aria-live="polite">
            <AnimatePresence mode="wait">
              {st === 'entering' && <motion.div key="e" className="status-hint" initial={{ opacity: 0 }} animate={{ opacity: 0.8 }} exit={{ opacity: 0 }}>מתכוננים…</motion.div>}
              {st === 'answering' && <motion.div key="a" className="status-hint" initial={{ opacity: 0 }} animate={{ opacity: 0.8 }} exit={{ opacity: 0 }}>געו בתשובה כדי לבחור</motion.div>}
              {st === 'locked' && !saveError && (
                <motion.div key="l" className="status-lock" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
                  {timedOut ? 'נגמר הזמן…' : 'התשובה ננעלה…'}
                </motion.div>
              )}
              {saveError && (
                <motion.div key="err" className="status-error" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  {saveError} <button className="btn btn--small" onClick={retrySave}>לנסות שוב</button>
                </motion.div>
              )}
              {st === 'revealed' && result && (
                <motion.div key="r" className={`status-result ${result.correct ? 'is-ok' : 'is-bad'}`} initial={{ opacity: 0, y: 20, scale: 0.8 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 16 }}>
                  <span className="status-result__msg">{result.correct ? '✓ ' : '✗ '}{message}</span>
                  {result.correct ? (
                    <span className="status-result__pts">עלית ל-<b className="tabular">{formatPoints(result.score)}</b> נקודות <bdi dir="ltr" className="tabular">(+{formatPoints(q.prize - q.previousPrize)})</bdi></span>
                  ) : (
                    <span className="status-result__pts">התשובה הנכונה: <b>{q.options[result.correctChoice]}</b></span>
                  )}
                  {result.explanation && <span className="status-result__exp">{result.explanation}</span>}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {settings.showLadder && wide && (
          <aside className="qs__ladder">
            <PrizeLadder prizes={prizes} current={index} passed={st === 'revealed' && result?.correct ? index + 1 : index} failedAt={st === 'revealed' && result && !result.correct ? index : null} />
          </aside>
        )}
      </div>
    </div>
  );
}

function useWide() {
  const staged = useStaged();
  const q = '(min-width: 1280px) and (min-height: 700px)';
  const [w, setW] = useState(() => matchMedia(q).matches);
  useEffect(() => {
    const m = matchMedia(q);
    const f = () => setW(m.matches);
    m.addEventListener('change', f);
    return () => m.removeEventListener('change', f);
  }, []);
  return staged || w;
}

export type { CSSProperties };
