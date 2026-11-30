import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { useData } from '../state';
import { soundManager } from '../sound/SoundManager';
import { stageFx, GOLD } from '../components/stageFx';
import { celebrate } from '../components/Celebration';
import { CountUp, ClalitLogo } from '../components/ui';
import { Icon } from '../components/Icons';
import { DIFFICULTY_LABEL, type PublicGame } from '../engine/types';
import { formatPoints } from '../engine/core';

const hexToRgb = (hex: string): [number, number, number] => {
  const m = hex.replace('#', '').match(/.{2}/g);
  return m ? (m.map((x) => parseInt(x, 16)) as [number, number, number]) : [90, 220, 255];
};

/**
 * The cinematic moment before every question: a category roulette that slows down and lands,
 * the question number / prize / score revealed inside the countdown.
 */
export function TransitionScreen({ game, index, score, onDone }: { game: PublicGame; index: number; score: number; onDone: () => void }) {
  const { settings, categories } = useData();
  const q = game.questions[index];
  const isMillion = index === game.total - 1;
  const prevDiff = index > 0 ? game.questions[index - 1].difficulty : null;
  const levelUp = prevDiff && prevDiff !== q.difficulty;
  const T = Math.max(3, settings.transitionSeconds);
  const prelude = isMillion ? 4.2 : 0;
  const cats = useMemo(() => {
    const act = categories.filter((c) => c.active);
    return act.length ? act : categories;
  }, [categories]);
  const target = categories.find((c) => c.id === q.categoryId) ?? cats[0];

  const [t, setT] = useState(0);
  const [rollIdx, setRollIdx] = useState(0);
  const startRef = useRef(performance.now());
  const doneRef = useRef(false);
  const counted = useRef(new Set<number>());

  // mood + music for the coming level
  useEffect(() => {
    const mood = isMillion ? 'million' : q.difficulty;
    stageFx.setMood(isMillion ? 'million' : q.difficulty);
    soundManager.setIntensity(index / Math.max(1, game.total - 1));
    if (isMillion) {
      soundManager.setMood('off');
      soundManager.play('millionSting');
      celebrate.rain(3.5);
      stageFx.pulse(GOLD, 0.5, 0.45, 1.6);
    } else {
      soundManager.setMood(mood as any);
      if (levelUp) soundManager.play('levelUp');
      else soundManager.play('whoosh');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // timeline driver
  useEffect(() => {
    let raf = 0;
    let lastRoll = 0;
    let rollGap = 55;
    const loop = (now: number) => {
      const el = (now - startRef.current) / 1000;
      setT(el);
      const local = el - prelude;
      if (isMillion && local > -0.2 && soundManager.getMood() !== 'million') soundManager.setMood('million');
      // roulette: decelerating category cycling until 42% of T
      if (local >= 0 && local < T * 0.42 && cats.length > 1) {
        if (now - lastRoll > rollGap) {
          lastRoll = now;
          rollGap = 55 + Math.pow(local / (T * 0.42), 2.2) * 330;
          setRollIdx((i) => i + 1);
          soundManager.play('rouletteTick', local / (T * 0.42));
        }
      }
      // countdown beeps
      const n = Math.ceil(T);
      for (let k = 0; k < n; k++) {
        const at = k * (T / n);
        if (local >= at && !counted.current.has(k)) {
          counted.current.add(k);
          if (k > 0) soundManager.play('countdown');
        }
      }
      if (local >= T * 0.42 && !counted.current.has(-1)) {
        counted.current.add(-1);
        soundManager.play('reveal');
        stageFx.pulse(hexToRgb(target?.color ?? '#5ADCFF'), 0.5, 0.3, 1.2);
      }
      if (local >= T && !doneRef.current) {
        doneRef.current = true;
        soundManager.play('countdownGo');
        onDone();
        return;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const local = t - prelude;
  const landed = local >= T * 0.42;
  const shown = landed || cats.length <= 1 ? target : cats[rollIdx % cats.length];
  const n = Math.ceil(T);
  const digit = Math.max(1, n - Math.floor(Math.max(0, local) / (T / n)));
  const digitProgress = (Math.max(0, local) % (T / n)) / (T / n);

  if (isMillion && local < 0) return <MillionPrelude t={t} />;

  return (
    <div className={`transition ${isMillion ? 'is-million' : ''}`} style={{ '--cat': shown?.color ?? '#5ADCFF' } as CSSProperties}>
      <div className="transition__brand"><ClalitLogo height={28} /></div>
      {levelUp && !isMillion && (
        <motion.div className="levelup" initial={{ scaleX: 0, opacity: 0 }} animate={{ scaleX: 1, opacity: 1 }} transition={{ duration: 0.5 }}>
          עולים שלב! · שאלות ברמת קושי {DIFFICULTY_LABEL[q.difficulty]}
        </motion.div>
      )}
      <div className="transition__label">{landed ? 'הקטגוריה הבאה' : 'מגרילים קטגוריה…'}</div>
      <div className={`roulette ${landed ? 'is-landed' : ''}`}>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={landed ? 'final' : rollIdx}
            className="roulette__item"
            initial={{ y: landed ? 0 : 70, rotateX: landed ? 0 : -70, opacity: 0, scale: landed ? 1.25 : 1 }}
            animate={{ y: 0, rotateX: 0, opacity: 1, scale: 1 }}
            exit={{ y: -70, rotateX: 70, opacity: 0 }}
            transition={landed ? { type: 'spring', stiffness: 260, damping: 16 } : { duration: 0.09 }}
          >
            <span className="roulette__icon">{shown?.imageUrl ? <img src={shown.imageUrl} alt="" /> : <Icon name={shown?.icon ?? 'cube'} size={56} />}</span>
            <span className="roulette__name">{shown?.name}</span>
          </motion.div>
        </AnimatePresence>
        {landed && <span className="roulette__flare" aria-hidden="true" />}
      </div>

      <div className="countdown" aria-live="assertive">
        <svg viewBox="0 0 120 120" className="countdown__ring" aria-hidden="true">
          <circle cx="60" cy="60" r="54" className="countdown__track" />
          <circle cx="60" cy="60" r="54" className="countdown__bar" strokeDasharray={2 * Math.PI * 54} strokeDashoffset={2 * Math.PI * 54 * digitProgress} />
        </svg>
        <AnimatePresence mode="popLayout">
          <motion.span key={digit} className="countdown__digit tabular"
            initial={{ scale: 2.4, opacity: 0, filter: 'blur(8px)' }} animate={{ scale: 1, opacity: 1, filter: 'blur(0px)' }} exit={{ scale: 0.4, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.2, 0.9, 0.3, 1] }}>
            {digit}
          </motion.span>
        </AnimatePresence>
      </div>

      <div className="transition__facts">
        <Fact show={local >= T * 0.5} label="שאלה" value={<><b className="tabular">{index + 1}</b> מתוך {game.total}</>} />
        <Fact show={local >= T * 0.6} label="משחקים על" value={<><CountUp value={local >= T * 0.6 ? q.prize : 0} duration={700} /> <small>נקודות</small></>} big />
        <Fact show={local >= T * 0.72} label="הניקוד שלך" value={<span className="tabular">{formatPoints(score)}</span>} />
      </div>
    </div>
  );
}

function Fact({ show, label, value, big }: { show: boolean; label: string; value: React.ReactNode; big?: boolean }) {
  return (
    <motion.div className={`fact ${big ? 'fact--big' : ''}`} initial={false} animate={show ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 24, scale: 0.9 }} transition={{ type: 'spring', stiffness: 240, damping: 18 }}>
      <span className="fact__label">{label}</span>
      <span className="fact__value">{value}</span>
    </motion.div>
  );
}

/** Gold "million question" prelude: beams converge and 1,000,000 builds digit by digit. */
function MillionPrelude({ t }: { t: number }) {
  const digits = '1,000,000'.split('');
  return (
    <div className="million-prelude">
      <motion.div className="million-prelude__kicker" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.2 }}>
        הרגע שחיכינו לו
      </motion.div>
      <div className="million-digits" aria-label="מיליון נקודות">
        {digits.map((d, i) => (
          <motion.span key={i} className={d === ',' ? 'comma' : 'digit'}
            initial={{ rotateX: -90, opacity: 0, y: 30 }} animate={t > 0.5 + i * 0.16 ? { rotateX: 0, opacity: 1, y: 0 } : {}}
            transition={{ type: 'spring', stiffness: 200, damping: 14 }}>
            {d}
          </motion.span>
        ))}
      </div>
      <motion.div className="million-prelude__title" initial={{ scale: 3, opacity: 0, filter: 'blur(20px)' }} animate={t > 2 ? { scale: 1, opacity: 1, filter: 'blur(0px)' } : {}} transition={{ duration: 0.7, ease: [0.2, 0.9, 0.2, 1] }}>
        שאלת המיליון
      </motion.div>
    </div>
  );
}
