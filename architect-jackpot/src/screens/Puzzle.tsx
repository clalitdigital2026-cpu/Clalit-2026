import { AnimatePresence, motion } from 'framer-motion';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Slot } from '../config/types';
import { CHAR_W, SLOT_H, SLOT_LABEL, SLOTS } from '../config/types';
import { useGame } from '../store/gameStore';
import { correctSet, useArchitects, useParts, type PartOption } from '../characters/registry';
import { Character, PartSvg, SLOT_TOP, SLOT_Z } from '../characters/Character';
import { sound } from '../lib/audio';
import { celebrate, stopCelebration } from '../lib/celebrate';
import { rand } from '../lib/random';

const fade = { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: 0.35 } };

/* ------------------------------------------------------------------ INTRO: glitch transition */
export function PuzzleIntro() {
  const start = useGame((s) => s.startPuzzle);
  const architects = useArchitects();
  const outcome = useGame((s) => s.outcome);
  const seconds = useGame((s) => s.settings.puzzleSeconds);
  const [count, setCount] = useState(4);
  useEffect(() => {
    sound.glitchAlarm();
    const id = window.setInterval(() => setCount((c) => c - 1), 1000);
    return () => window.clearInterval(id);
  }, []);
  useEffect(() => {
    if (count <= 0) start();
    else if (count <= 3) sound.countdown(false);
  }, [count, start]);
  const a = architects[outcome?.architect ?? 0];
  return (
    <motion.div className="overlay overlay-glitch" {...fade}>
      <div className="glitch-bars" />
      <div className="alert-stripe top" />
      <div className="alert-stripe bottom" />
      <h2 className="glitch-title" data-text="תקלה בארכיטקטורה!">
        תקלה בארכיטקטורה!
      </h2>
      <p className="glitch-sub">מישהו פירק לנו את הארכיטקט. יש לך {seconds} שניות להרכיב אותו מחדש!</p>
      <p className="glitch-target">
        הארכיטקט המפורק: <strong>{a.name}</strong>
      </p>
      <div className="glitch-count">{count > 3 ? '!' : Math.max(count, 1)}</div>
      <button type="button" className="cta cta-teal" onClick={start} autoFocus>
        מתחילים עכשיו
      </button>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ BUILD YOUR ARCHITECT */
const SCALE = 1.04;
const VIEW_W = CHAR_W * SCALE;

function Strip({
  slot, part, dir, active, correct, showHint, onStep, onFocus,
}: {
  slot: Slot; part: PartOption; dir: number; active: boolean; correct: boolean; showHint: boolean;
  onStep: (d: 1 | -1) => void; onFocus: () => void;
}) {
  const h = SLOT_H[slot] * SCALE;
  return (
    <div className={`strip ${active ? 'is-active' : ''}`} style={{ top: SLOT_TOP[slot] * SCALE, height: h, zIndex: SLOT_Z[slot] }}>
      <div className="strip-view" style={{ width: VIEW_W, height: h }}>
        <AnimatePresence initial={false} custom={dir}>
          <motion.div
            key={part.id}
            className="strip-part"
            custom={dir}
            variants={{
              enter: (d: number) => ({ x: d * VIEW_W, opacity: 0.3 }),
              center: { x: 0, opacity: 1 },
              exit: (d: number) => ({ x: -d * VIEW_W, opacity: 0.3 }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ type: 'spring', stiffness: 420, damping: 36 }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.5}
            onPointerDown={onFocus}
            onDragEnd={(_, info) => {
              if (info.offset.x < -40 || info.velocity.x < -400) onStep(1);
              else if (info.offset.x > 40 || info.velocity.x > 400) onStep(-1);
            }}
          >
            <PartSvg part={part} slot={slot} />
          </motion.div>
        </AnimatePresence>
      </div>
      <button type="button" className="arrow arrow-left" onClick={() => onStep(1)} aria-label={`${SLOT_LABEL[slot]}: החלק הבא`}>
        <svg viewBox="0 0 24 24" aria-hidden><path d="M15 4 7 12l8 8" /></svg>
      </button>
      <button type="button" className="arrow arrow-right" onClick={() => onStep(-1)} aria-label={`${SLOT_LABEL[slot]}: החלק הקודם`}>
        <svg viewBox="0 0 24 24" aria-hidden><path d="M9 4l8 8-8 8" /></svg>
      </button>
      <div className="strip-label">
        {showHint && <span className={`led ${correct ? 'on' : ''}`} />}
        {SLOT_LABEL[slot]}
      </div>
    </div>
  );
}

export function PuzzleScreen() {
  const architects = useArchitects();
  const parts = useParts();
  const outcome = useGame((s) => s.outcome);
  const seconds = useGame((s) => s.settings.puzzleSeconds);
  const showHints = useGame((s) => s.settings.showPartHints);
  const solved = useGame((s) => s.puzzleSolved);
  const timeout = useGame((s) => s.puzzleTimeout);
  const target = outcome?.architect ?? 0;
  const a = architects[target];

  const correctIdx = useMemo(() => {
    const out = {} as Record<Slot, number>;
    for (const s of SLOTS) out[s] = Math.max(0, parts[s].findIndex((p) => p.owner === target));
    return out;
  }, [parts, target]);

  // Start fully scrambled: every strip on a wrong part.
  const [sel, setSel] = useState<Record<Slot, number>>(() => {
    const out = {} as Record<Slot, number>;
    for (const s of SLOTS) {
      const n = parts[s].length;
      let i = rand(n);
      while (n > 1 && i === correctIdx[s]) i = rand(n);
      out[s] = i;
    }
    return out;
  });
  const selRef = useRef(sel);
  selRef.current = sel;
  const [dirs, setDirs] = useState<Record<Slot, number>>({ head: 1, body: 1, legs: 1, shoes: 1 });
  const [active, setActive] = useState<Slot>('head');
  const endsAt = useRef(Date.now() + seconds * 1000);
  const [remaining, setRemaining] = useState(seconds * 1000);
  const done = useRef(false);
  const lastBeep = useRef(99);

  const snapshot = useCallback((s: Record<Slot, number>) => {
    const r = {} as Record<Slot, string>;
    for (const slot of SLOTS) r[slot] = parts[slot][s[slot]].id;
    return r;
  }, [parts]);

  // timer
  useEffect(() => {
    const id = window.setInterval(() => {
      if (done.current) return;
      const r = Math.max(0, endsAt.current - Date.now());
      setRemaining(r);
      const sec = Math.ceil(r / 1000);
      if (sec <= 5 && sec >= 1 && sec !== lastBeep.current) {
        lastBeep.current = sec;
        sound.countdown(sec === 1);
      }
      if (r <= 0) {
        done.current = true;
        sound.fail();
        timeout(snapshot(selRef.current));
      }
    }, 100);
    return () => window.clearInterval(id);
  }, [timeout, snapshot]);

  const step = useCallback((slot: Slot, d: 1 | -1) => {
    if (done.current) return;
    setActive(slot);
    setDirs((x) => ({ ...x, [slot]: d }));
    const cur = selRef.current;
    const n = parts[slot].length;
    const next = { ...cur, [slot]: (cur[slot] + d + n) % n };
    selRef.current = next;
    setSel(next);
    if (next[slot] === correctIdx[slot]) sound.partMatch();
    else sound.whoosh();
    if (SLOTS.every((s) => next[s] === correctIdx[s])) {
      done.current = true;
      window.setTimeout(() => solved(snapshot(next)), 450);
    }
  }, [parts, correctIdx, solved, snapshot]);

  // keyboard: up/down choose strip, left/right rotate it
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const i = SLOTS.indexOf(active);
      if (e.key === 'ArrowUp') setActive(SLOTS[Math.max(0, i - 1)]);
      else if (e.key === 'ArrowDown') setActive(SLOTS[Math.min(3, i + 1)]);
      else if (e.key === 'ArrowLeft') step(active, 1);
      else if (e.key === 'ArrowRight') step(active, -1);
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active, step]);

  const secs = Math.ceil(remaining / 1000);
  const danger = secs <= 10;
  const C = 2 * Math.PI * 60;
  const ref = correctSet(parts, target);
  const allCorrect = SLOTS.every((s) => sel[s] === correctIdx[s]);

  return (
    <motion.div className="puzzle" {...fade}>
      <header className="pz-head">
        <div className="pz-title">
          <h2>בנה את הארכיטקט</h2>
          <span dir="ltr">BUILD YOUR ARCHITECT</span>
        </div>
        <div className="pz-mission">
          המשימה: להרכיב את <strong style={{ color: a.color }}>{a.name}</strong>
        </div>
        <div className={`pz-timer ${danger ? 'danger' : ''} ${secs <= 5 ? 'panic' : ''}`} role="timer" aria-live="off">
          <svg viewBox="0 0 140 140">
            <circle cx="70" cy="70" r="60" className="t-bg" />
            <circle cx="70" cy="70" r="60" className="t-fg" strokeDasharray={C} strokeDashoffset={C * (1 - remaining / (seconds * 1000))} transform="rotate(-90 70 70)" />
          </svg>
          <span>{secs}</span>
        </div>
      </header>

      <aside className="pz-ref">
        <div className="pz-ref-label">תמונת ייחוס</div>
        <div className="pz-ref-frame">
          <Character parts={ref} width={290} fullImage={a.images.full} />
        </div>
        <div className="pz-ref-name">{a.name}</div>
      </aside>

      <div className={`pz-builder ${allCorrect ? 'is-done' : ''}`} style={{ width: VIEW_W }}>
        <div className="pz-pedestal" />
        {SLOTS.map((slot) => (
          <Strip
            key={slot}
            slot={slot}
            part={parts[slot][sel[slot]]}
            dir={dirs[slot]}
            active={active === slot}
            correct={sel[slot] === correctIdx[slot]}
            showHint={showHints}
            onStep={(d) => step(slot, d)}
            onFocus={() => setActive(slot)}
          />
        ))}
      </div>

      <aside className="pz-help">
        <h3>איך משחקים?</h3>
        <ol>
          <li>סובבו כל רצועה בחצים או בהחלקה.</li>
          <li>התאימו ראש, גוף, רגליים ונעליים לתמונת הייחוס.</li>
          <li>אין צורך לאשר. כשהכול תואם, ניצחתם!</li>
        </ol>
        <div className="pz-part-name">
          {SLOTS.map((s) => (
            <div key={s}>
              <span>{SLOT_LABEL[s]}:</span> {parts[s][sel[s]].label}
            </div>
          ))}
        </div>
      </aside>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ RESULT */
export function PuzzleResult({ success }: { success: boolean }) {
  const parts = useParts();
  const result = useGame((s) => s.puzzleResult);
  const outcome = useGame((s) => s.outcome);
  const failTitle = useGame((s) => s.failTitle);
  const tip = useGame((s) => s.tip);
  const reduced = useGame((s) => s.settings.reducedMotion);
  const claim = useGame((s) => s.claimPrize);
  const finish = useGame((s) => s.finishRound);
  const [showTip, setShowTip] = useState(false);

  const built = useMemo(() => {
    const fallback = correctSet(parts, outcome?.architect ?? 0);
    if (!result) return fallback;
    const out = {} as Record<Slot, PartOption>;
    for (const s of SLOTS) out[s] = parts[s].find((p) => p.id === result[s]) ?? fallback[s];
    return out;
  }, [parts, result, outcome]);

  useEffect(() => {
    if (success) {
      sound.success();
      celebrate(reduced, 6);
      return () => stopCelebration();
    }
    const t = window.setTimeout(() => {
      setShowTip(true);
      sound.lose();
    }, 2200);
    const auto = window.setTimeout(() => finish(), 32000);
    return () => {
      window.clearTimeout(t);
      window.clearTimeout(auto);
    };
  }, [success, reduced, finish]);

  if (success) {
    return (
      <motion.div className="overlay overlay-gold" {...fade}>
        <div className="rays" style={{ ['--ray' as string]: '#7CF7FF' }} />
        <motion.h2 className="complete-title" dir="ltr" initial={{ scale: 0.3, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 150, damping: 10 }}>
          ARCHITECTURE COMPLETE!
        </motion.h2>
        <motion.div className="result-char" initial={{ y: 80, scale: 0.8 }} animate={{ y: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 120, damping: 10 }}>
          <div className="char-spot" />
          <Character parts={built} width={262} />
        </motion.div>
        <p className="big-line wide">הראש במקום, הרגליים במקום ואפילו הנעליים תואמות. זכית בפרס!</p>
        <button type="button" className="cta cta-gold" onClick={() => { sound.coin(); claim(); }} autoFocus>
          קבל את הפרס שלך
        </button>
      </motion.div>
    );
  }

  return (
    <motion.div className="overlay overlay-fail" {...fade}>
      <div className="fail-layout">
        <motion.div className="result-char frozen" initial={{ rotate: 0 }} animate={{ rotate: [0, -3, 3, -2, 0] }} transition={{ duration: 0.8 }}>
          <Character parts={built} width={showTip ? 330 : 380} />
          <motion.div className="stamp" initial={{ scale: 3, opacity: 0, rotate: -30 }} animate={{ scale: 1, opacity: 1, rotate: -12 }} transition={{ delay: 0.4, type: 'spring', stiffness: 260, damping: 14 }}>
            {failTitle}
          </motion.div>
        </motion.div>
        {showTip && (
          <motion.div className="fail-side" initial={{ x: -120, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 90 }}>
            <div className="fail-kicker">הזמן נגמר! אבל יצאה לך יצירת מופת.</div>
            <div className="tip-card small">
              <div className="ribbon">טיפ לחיים, על חשבון הבית</div>
              <blockquote className="tip-text">״{tip}״</blockquote>
            </div>
            <button type="button" className="cta" onClick={finish} autoFocus>
              שחקו שוב
            </button>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
