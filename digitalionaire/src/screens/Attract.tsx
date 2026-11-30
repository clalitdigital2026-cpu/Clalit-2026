import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { useData } from '../state';
import { ClalitLogo, GameLogo } from '../components/ui';
import { Icon, UiIcon } from '../components/Icons';
import { soundManager } from '../sound/SoundManager';
import { stageFx } from '../components/stageFx';
import { fillTemplate, formatPoints } from '../engine/core';

export function AttractScreen({ onStart }: { onStart: () => void }) {
  const { settings, categories, stats } = useData();
  const active = categories.filter((c) => c.active);
  const [tick, setTick] = useState(0);
  const [soundOn, setSoundOn] = useState(soundManager.unlocked);

  useEffect(() => {
    stageFx.setMood('attract');
    soundManager.setMood('attract');
    const id = setInterval(() => setTick((t) => t + 1), 4200);
    return () => clearInterval(id);
  }, []);

  const tagline = fillTemplate(settings.attractTagline, {
    questions: settings.ladder.length,
    categories: active.length,
  });

  const facts = useMemo(() => {
    const f: { label: string; value: string; icon: 'trophy' | 'user' | 'check' }[] = [];
    if (stats.leader) f.push({ label: 'מוביל/ה כרגע', value: `${stats.leader.name} · ${formatPoints(stats.leader.score)}`, icon: 'trophy' });
    f.push({ label: 'השיא בתחרות', value: formatPoints(stats.topScore), icon: 'trophy' });
    f.push({ label: 'משתתפים עד כה', value: String(stats.participants), icon: 'user' });
    if (stats.millionaires) f.push({ label: 'דיגיטליונרים', value: String(stats.millionaires), icon: 'check' });
    return f;
  }, [stats]);

  const start = () => {
    soundManager.unlock();
    soundManager.setMood('attract');
    soundManager.play('start');
    onStart();
  };

  const enableSound = () => {
    soundManager.unlock();
    soundManager.setMood('off');
    soundManager.setMood('attract');
    setSoundOn(true);
  };

  return (
    <div className="attract" onPointerDown={() => { if (!soundManager.unlocked) enableSound(); }}>
      <header className="attract__top">
        <ClalitLogo height={40} />
        <div className="attract__presents">מחלקת הדיגיטל · חטיבת מערכות מידע ודיגיטל</div>
        <a
          className="board-link"
          href="#leaderboard"
          onClick={() => soundManager.play('click')}
        >
          <UiIcon name="trophy" size={22} />
          <span>לוח המובילים</span>
        </a>
      </header>

      <div className="attract__center">
        <motion.div initial={{ scale: 0.6, opacity: 0, rotateX: 40 }} animate={{ scale: 1, opacity: 1, rotateX: 0 }} transition={{ duration: 1.1, ease: [0.2, 0.8, 0.2, 1] }}>
          <GameLogo size="xl" />
        </motion.div>
        <motion.p className="attract__tagline" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6, duration: 0.7 }}>
          {tagline.split('.').filter((s) => s.trim()).map((s, i) => (
            <span key={i} style={{ '--i': i } as CSSProperties}>{s.trim()}.</span>
          ))}
        </motion.p>
        {settings.gameOpen ? (
          <motion.button
            className="cta"
            onClick={start}
            initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 1, type: 'spring', stiffness: 200, damping: 14 }}
          >
            <span className="cta__glow" aria-hidden="true" />
            <span className="cta__label">יאללה, מתחילים!</span>
          </motion.button>
        ) : (
          <div className="closed-note">{settings.closedMessage}</div>
        )}
      </div>

      <footer className="attract__bottom">
        <div className="attract__cats">
          {active.map((c, i) => (
            <motion.div key={c.id} className={`attract-cat ${tick % active.length === i ? 'is-lit' : ''}`} style={{ '--cat': c.color } as any}
              initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.2 + i * 0.12 }}>
              <span className="attract-cat__icon">{c.imageUrl ? <img src={c.imageUrl} alt="" /> : <Icon name={c.icon} size={26} />}</span>
              <span className="attract-cat__name">{c.name}</span>
            </motion.div>
          ))}
        </div>
        <div className="attract__ticker" aria-live="polite">
          <AnimatePresence mode="wait">
            {facts.length > 0 && (
              <motion.div key={tick % facts.length} className="ticker-item"
                initial={{ opacity: 0, y: 18, rotateX: -60 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} exit={{ opacity: 0, y: -18, rotateX: 60 }} transition={{ duration: 0.5 }}>
                <UiIcon name={facts[tick % facts.length].icon} size={22} />
                <span className="ticker-item__label">{facts[tick % facts.length].label}</span>
                <span className="ticker-item__value tabular">{facts[tick % facts.length].value}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        {!soundOn && <button className="sound-hint" onClick={enableSound}><UiIcon name="volume" size={18} /> נגיעה במסך מפעילה סאונד</button>}
      </footer>
    </div>
  );
}
