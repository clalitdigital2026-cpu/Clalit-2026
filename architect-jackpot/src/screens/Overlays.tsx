import { motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { IDLE_PHRASES } from '../config/gameConfig';
import { useGame } from '../store/gameStore';
import { correctSet, useArchitects, useParts } from '../characters/registry';
import { Character } from '../characters/Character';
import { ArchitectToken } from '../components/SymbolArt';
import { sound } from '../lib/audio';
import { celebrate, stopCelebration } from '../lib/celebrate';

const fade = { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: 0.35 } };

function Rays({ color = '#FFD54A' }: { color?: string }) {
  return <div className="rays" style={{ ['--ray' as string]: color }} />;
}

/* ------------------------------------------------------------------ JACKPOT */
export function JackpotOverlay() {
  const architects = useArchitects();
  const parts = useParts();
  const outcome = useGame((s) => s.outcome);
  const reduced = useGame((s) => s.settings.reducedMotion);
  const claim = useGame((s) => s.claimPrize);
  const a = architects[outcome?.architect ?? 0];

  useEffect(() => {
    sound.jackpot();
    celebrate(reduced, 6);
    return () => stopCelebration();
  }, [reduced]);

  return (
    <motion.div className="overlay overlay-gold" {...fade}>
      <div className="gold-flash" />
      <Rays />
      <motion.h2
        className="jackpot-title"
        dir="ltr"
        initial={{ scale: 0.2, rotate: -8, opacity: 0 }}
        animate={{ scale: 1, rotate: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 160, damping: 9, delay: 0.15 }}
        data-text="JACKPOT!"
      >
        JACKPOT!
      </motion.h2>
      <div className="jackpot-hero">
        <motion.div initial={{ x: -400, opacity: 0, rotate: -20 }} animate={{ x: 0, opacity: 1, rotate: -6 }} transition={{ delay: 0.5, type: 'spring', stiffness: 90 }}>
          <ArchitectToken a={a} size={150} />
        </motion.div>
        <motion.div
          className="jackpot-char"
          initial={{ y: 500, scale: 0.4 }}
          animate={{ y: 0, scale: 1 }}
          transition={{ delay: 0.35, type: 'spring', stiffness: 110, damping: 12 }}
        >
          <div className="char-spot" />
          <Character parts={correctSet(parts, outcome?.architect ?? 0)} width={250} fullImage={a.images.full} />
          <div className="name-plate">{a.name}</div>
        </motion.div>
        <motion.div initial={{ x: 400, opacity: 0, rotate: 20 }} animate={{ x: 0, opacity: 1, rotate: 6 }} transition={{ delay: 0.6, type: 'spring', stiffness: 90 }}>
          <ArchitectToken a={a} size={150} />
        </motion.div>
      </div>
      <motion.p className="big-line" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1 }}>
        שלושה ארכיטקטים, אפס תקלות. זכית בפרס!
      </motion.p>
      <motion.button
        type="button"
        className="cta cta-gold"
        initial={{ opacity: 0, scale: 0.6 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 1.6, type: 'spring' }}
        onClick={() => { sound.coin(); claim(); }}
        autoFocus
      >
        קבל את הפרס שלך
      </motion.button>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ CLAIM (operator approval) */
export function ClaimOverlay() {
  const confirm = useGame((s) => s.confirmHandout);
  const source = useGame((s) => s.prizeSource);
  const [progress, setProgress] = useState(0);
  const raf = useRef(0);
  const startT = useRef(0);
  const HOLD = 1600;

  const begin = () => {
    sound.unlock();
    startT.current = performance.now();
    const step = (t: number) => {
      const p = Math.min(1, (t - startT.current) / HOLD);
      setProgress(p);
      if (p >= 1) {
        sound.coin();
        confirm();
        return;
      }
      raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  };
  const cancel = () => {
    cancelAnimationFrame(raf.current);
    setProgress(0);
  };
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  // keyboard: holding Enter for the operator
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && !e.repeat) begin();
    };
    const up = (e: KeyboardEvent) => {
      if (e.key === 'Enter') cancel();
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const C = 2 * Math.PI * 92;
  return (
    <motion.div className="overlay overlay-claim" {...fade}>
      <Rays color="#1BB7E6" />
      <div className="trophy" aria-hidden>
        <svg viewBox="0 0 200 220" width="220" height="242">
          <defs>
            <linearGradient id="tg" x1="0" x2="1">
              <stop offset="0" stopColor="#8A5A00" />
              <stop offset=".35" stopColor="#FFE79A" />
              <stop offset=".6" stopColor="#F5B700" />
              <stop offset="1" stopColor="#8A5A00" />
            </linearGradient>
          </defs>
          <path d="M50,20 H150 V70 C150,110 125,130 100,132 C75,130 50,110 50,70Z" fill="url(#tg)" stroke="#5A3A00" strokeWidth="5" />
          <path d="M50,34 C10,30 14,90 56,92 M150,34 C190,30 186,90 144,92" fill="none" stroke="url(#tg)" strokeWidth="12" />
          <rect x="88" y="130" width="24" height="40" fill="url(#tg)" stroke="#5A3A00" strokeWidth="4" />
          <rect x="56" y="168" width="88" height="34" rx="6" fill="url(#tg)" stroke="#5A3A00" strokeWidth="5" />
          <path d="M100,46 l9,18 20,3 -14,14 3,20 -18,-9 -18,9 3,-20 -14,-14 20,-3z" fill="#fff" opacity=".85" />
        </svg>
      </div>
      <h2 className="claim-title">{source === 'puzzle' ? 'הארכיטקט הורכב בהצלחה!' : 'יש לנו זוכה!'}</h2>
      <p className="claim-sub">גשו למפעיל העמדה לקבלת הפרס</p>
      <button
        type="button"
        className="hold-btn"
        onPointerDown={begin}
        onPointerUp={cancel}
        onPointerLeave={cancel}
        onPointerCancel={cancel}
        aria-label="אישור מפעיל: לחיצה ממושכת לאישור מסירת הפרס"
      >
        <svg viewBox="0 0 200 200" className="hold-ring" aria-hidden>
          <circle cx="100" cy="100" r="92" fill="none" stroke="rgba(255,255,255,.15)" strokeWidth="10" />
          <circle cx="100" cy="100" r="92" fill="none" stroke="#FFD54A" strokeWidth="10" strokeDasharray={C} strokeDashoffset={C * (1 - progress)} strokeLinecap="round" transform="rotate(-90 100 100)" />
        </svg>
        <span>
          אישור מפעיל
          <small>לחיצה ממושכת</small>
        </span>
      </button>
      <p className="claim-note">לאחר האישור יתחיל משחק חדש</p>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ LOSE: luxury consolation tip */
export function LoseOverlay() {
  const tip = useGame((s) => s.tip);
  const finish = useGame((s) => s.finishRound);
  const [left, setLeft] = useState(25);
  useEffect(() => {
    sound.lose();
    const id = window.setInterval(() => setLeft((n) => n - 1), 1000);
    return () => window.clearInterval(id);
  }, []);
  useEffect(() => {
    if (left <= 0) finish();
  }, [left, finish]);

  return (
    <motion.div className="overlay overlay-dim" {...fade} onClick={(e) => e.stopPropagation()}>
      <motion.div className="tip-card" initial={{ rotateX: 80, y: 200, opacity: 0 }} animate={{ rotateX: 0, y: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 80, damping: 12, delay: 0.2 }}>
        <div className="ribbon">פרס ניחומים יוקרתי</div>
        <div className="tip-seal" aria-hidden>
          <span>VIP</span>
        </div>
        <p className="tip-kicker">הפעם בלי פרס, אבל עם חוכמת חיים בלעדית:</p>
        <blockquote className="tip-text">״{tip}״</blockquote>
        <div className="tip-meta">
          <span>שווי מוערך: 0 ₪</span>
          <span>תוקף: לנצח</span>
          <span>אחריות יצרן: אין</span>
        </div>
      </motion.div>
      <motion.button type="button" className="cta" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2 }} onClick={finish} autoFocus>
        שחקו שוב <small>({left})</small>
      </motion.button>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ ATTRACT / IDLE */
export function IdleOverlay() {
  const touch = useGame((s) => s.touch);
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setI((n) => (n + 1) % IDLE_PHRASES.length), 3500);
    return () => window.clearInterval(id);
  }, []);
  return (
    <motion.div
      className="overlay overlay-idle"
      {...fade}
      onPointerDown={(e) => {
        e.stopPropagation();
        sound.unlock();
        touch();
      }}
    >
      <motion.div key={i} className="idle-phrase" initial={{ opacity: 0, y: 40, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6 }}>
        {IDLE_PHRASES[i]}
      </motion.div>
      <div className="idle-touch">געו במסך כדי להתחיל</div>
    </motion.div>
  );
}
