import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useData } from '../state';
import { soundManager } from '../sound/SoundManager';
import { stageFx, GOLD } from '../components/stageFx';
import { celebrate } from '../components/Celebration';
import { ClalitLogo, CountUp, GameLogo } from '../components/ui';
import { UiIcon } from '../components/Icons';
import type { AnswerResult, GameSummary, PublicGame } from '../engine/types';
import { firstName, formatDuration, formatPoints } from '../engine/core';
import type { Player } from './Game';

function useIdle(seconds: number, onIdle: () => void) {
  const [left, setLeft] = useState(seconds);
  useEffect(() => {
    let last = Date.now();
    const reset = () => { last = Date.now(); };
    const id = setInterval(() => {
      const l = Math.max(0, seconds - Math.floor((Date.now() - last) / 1000));
      setLeft(l);
      if (l <= 0) { clearInterval(id); onIdle(); }
    }, 500);
    addEventListener('pointerdown', reset); addEventListener('keydown', reset);
    return () => { clearInterval(id); removeEventListener('pointerdown', reset); removeEventListener('keydown', reset); };
  }, [seconds, onIdle]);
  return left;
}

function goLeaderboard() {
  if (location.pathname.endsWith('/leaderboard')) return;
  location.hash = 'leaderboard';
}

function Actions({ onReplay, onNewPlayer, gold }: { onReplay: () => void; onNewPlayer: () => void; gold?: boolean }) {
  return (
    <div className="end-actions">
      <button className={`cta cta--md ${gold ? 'cta--gold' : ''}`} onClick={() => { soundManager.play('click'); onReplay(); }}>
        <span className="cta__glow" aria-hidden="true" /><span className="cta__label"><UiIcon name="replay" /> בא לי עוד סיבוב</span>
      </button>
      <button className="btn btn--glass" onClick={() => { soundManager.play('click'); onNewPlayer(); }}><UiIcon name="user" /> משתתף חדש</button>
      <button className="btn btn--glass" onClick={() => { soundManager.play('click'); goLeaderboard(); }}><UiIcon name="trophy" /> ללוח המובילים</button>
    </div>
  );
}

export function GameOverScreen({ player, game, summary, lastResult, score, onReplay, onNewPlayer, onIdle }: {
  player: Player; game: PublicGame; summary: GameSummary | null; lastResult: AnswerResult | null; score: number;
  onReplay: () => void; onNewPlayer: () => void; onIdle: () => void;
}) {
  const { settings } = useData();
  const left = useIdle(settings.idleReturnSeconds, onIdle);
  const s = summary;
  const correct = s?.correctCount ?? lastResult?.correctCount ?? 0;
  const first = !!s?.isFirstPlace;

  useEffect(() => {
    stageFx.setMood(first ? 'win' : 'attract');
    soundManager.setMood(first ? 'win' : 'attract');
    soundManager.play('gameOver');
    if (s?.isNewPersonalBest) setTimeout(() => soundManager.play('record'), 1400);
    if (first) {
      setTimeout(() => { soundManager.play('firstPlace'); celebrate.confetti(1.2); stageFx.pulse(GOLD, 0.5, 0.4, 1.5); }, 1600);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="end">
      <header className="end__top"><ClalitLogo height={34} /><GameLogo size="sm" /></header>
      <motion.h1 className="end__title" initial={{ opacity: 0, y: -30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>{settings.endTitle}</motion.h1>
      <motion.div className="end__card" initial={{ opacity: 0, scale: 0.9, rotateX: 25 }} animate={{ opacity: 1, scale: 1, rotateX: 0 }} transition={{ delay: 0.2, duration: 0.7, ease: [0.2, 0.9, 0.2, 1] }}>
        <div className="end__name">{firstName(player.name)}, סיימת עם</div>
        <div className="end__score"><CountUp value={score} duration={1600} /><small>נקודות!</small></div>
        {first && (
          <motion.div className="badge-burst badge-burst--gold" initial={{ scale: 0, rotate: -10 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: 1.6, type: 'spring', stiffness: 220, damping: 12 }}>
            מקום ראשון! את/ה מוביל/ה את הטבלה
          </motion.div>
        )}
        {s?.isNewPersonalBest && !first && (
          <motion.div className="badge-burst" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 1.4, type: 'spring', stiffness: 220, damping: 12 }}>שיא אישי חדש!</motion.div>
        )}
        <div className="end__stats">
          <Stat label="תשובות נכונות" value={`${correct} מתוך ${game.total}`} />
          <Stat label="הגעת לשלב" value={`שאלה ${s?.reached ?? correct + 1}`} />
          <Stat label="מקום בתחרות" value={s ? `${s.rank} מתוך ${s.totalPlayers}` : 'מחשבים…'} />
          <Stat label="זמן מענה כולל" value={s ? formatDuration(s.totalTimeMs) : '—'} />
          <Stat label="מחלקה" value={game.departmentName} />
        </div>
        {s && !s.isNewPersonalBest && s.previousBest !== null && s.previousBest > s.score && (
          <div className="end__pb">השיא האישי שלך: <b className="tabular">{formatPoints(s.previousBest)}</b> נקודות</div>
        )}
        {!s && <div className="end__pb">שומרים את התוצאה…</div>}
      </motion.div>
      <Actions onReplay={onReplay} onNewPlayer={onNewPlayer} />
      <div className="idle-note">חוזרים למסך הפתיחה בעוד {left} שניות</div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return <div className="stat"><span className="stat__label">{label}</span><span className="stat__value tabular">{value}</span></div>;
}

/** The biggest moment of the game. */
export function WinScreen({ player, summary, onReplay, onNewPlayer, onIdle }: {
  player: Player; summary: GameSummary | null; onReplay: () => void; onNewPlayer: () => void; onIdle: () => void;
}) {
  const { settings } = useData();
  const [phase, setPhase] = useState(0);
  const left = useIdle(settings.idleReturnSeconds + 15, onIdle);

  useEffect(() => {
    soundManager.setMood('off');
    stageFx.setMood('million');
    const t = [
      setTimeout(() => { setPhase(1); stageFx.setMood('win'); stageFx.pulse(GOLD, 0.5, 0.45, 2.2); soundManager.play('millionSting'); }, 700),
      setTimeout(() => { setPhase(2); soundManager.play('winFanfare'); celebrate.fireworks(6); celebrate.rain(6); }, 1500),
      setTimeout(() => { soundManager.setMood('win'); setPhase(3); }, 3200),
    ];
    return () => t.forEach(clearTimeout);
  }, []);
  useEffect(() => {
    if (!summary || phase < 3) return;
    if (summary.isFirstPlace) setTimeout(() => { soundManager.play('firstPlace'); celebrate.confetti(1.5, ['#FFD36B', '#FFFFFF', '#3DFFA2']); }, 900);
    if (summary.brokeRecord) setTimeout(() => soundManager.play('record'), 1800);
  }, [summary, phase]);

  const digits = '1,000,000'.split('');
  return (
    <div className={`win win--p${phase}`}>
      <div className="win__blackout" aria-hidden="true" />
      <div className="win__flash" aria-hidden="true" />
      {phase >= 1 && (
        <div className="win__content">
          <motion.div className="trophy" initial={{ scale: 0, rotateY: 180, y: 60 }} animate={{ scale: 1, rotateY: 0, y: 0 }} transition={{ type: 'spring', stiffness: 120, damping: 12 }}>
            <Trophy />
          </motion.div>
          <motion.div className="win__kicker" initial={{ opacity: 0, scale: 2 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.4, duration: 0.6 }}>יש לנו דיגיטליונר!</motion.div>
          <div className="million-digits million-digits--3d" aria-label="מיליון">
            {digits.map((d, i) => (
              <motion.span key={i} className={d === ',' ? 'comma' : 'digit'} initial={{ rotateX: -120, opacity: 0, z: -200 }} animate={phase >= 2 ? { rotateX: 0, opacity: 1, z: 0 } : {}}
                transition={{ delay: i * 0.09, type: 'spring', stiffness: 160, damping: 12 }}>{d}</motion.span>
            ))}
          </div>
          {phase >= 3 && (
            <>
              <motion.div className="win__name" initial={{ opacity: 0, y: 40, letterSpacing: '0.4em' }} animate={{ opacity: 1, y: 0, letterSpacing: '0em' }} transition={{ duration: 0.8 }}>
                {player.name} – עשית את זה!
              </motion.div>
              <motion.div className="win__badges" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
                {summary?.isFirstPlace && <div className="badge-burst badge-burst--gold">מקום ראשון! כבשת את פסגת הדיגיטל!</div>}
                {summary?.brokeRecord && <div className="badge-burst badge-burst--green">שיא חדש!</div>}
                {summary && <div className="win__rank">מקום <b className="tabular">{summary.rank}</b> מתוך {summary.totalPlayers} · זמן מענה {formatDuration(summary.totalTimeMs)}</div>}
                {!summary && <div className="win__rank">שומרים את התוצאה…</div>}
              </motion.div>
              <motion.div className="win__logo" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 1 }}>
                <GameLogo size="sm" gold />
              </motion.div>
              <Actions onReplay={onReplay} onNewPlayer={onNewPlayer} gold />
              <div className="idle-note">חוזרים למסך הפתיחה בעוד {left} שניות</div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

function Trophy() {
  return (
    <svg viewBox="0 0 200 220" width="100%" height="100%" aria-hidden="true">
      <defs>
        <linearGradient id="tg" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#FFF4C8" />
          <stop offset=".35" stopColor="#FFCF4D" />
          <stop offset=".7" stopColor="#E89A10" />
          <stop offset="1" stopColor="#FFE48A" />
        </linearGradient>
        <linearGradient id="tg2" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#FFE48A" /><stop offset="1" stopColor="#B8730A" />
        </linearGradient>
      </defs>
      <path d="M52 22h96v52c0 30-21 54-48 54S52 104 52 74V22Z" fill="url(#tg)" />
      <path d="M52 36H24c0 30 14 46 34 50M148 36h28c0 30-14 46-34 50" fill="none" stroke="url(#tg)" strokeWidth="10" strokeLinecap="round" />
      <path d="M88 126h24v30H88z" fill="url(#tg2)" />
      <path d="M60 160h80l8 22H52l8-22Z" fill="url(#tg)" />
      <rect x="44" y="182" width="112" height="20" rx="4" fill="url(#tg2)" />
      <path d="M72 30v42c0 16 10 30 22 34" stroke="#FFFBE6" strokeWidth="6" strokeLinecap="round" opacity=".55" fill="none" />
      <text x="100" y="86" textAnchor="middle" fontFamily="Rubik, sans-serif" fontWeight="900" fontSize="34" fill="#8A5200">1M</text>
    </svg>
  );
}
