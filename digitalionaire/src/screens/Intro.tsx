import { motion } from 'framer-motion';
import { useEffect } from 'react';
import { useData } from '../state';
import { soundManager } from '../sound/SoundManager';
import { stageFx } from '../components/stageFx';
import { fillTemplate, firstName } from '../engine/core';

/** Short cinematic opening (~4.4s, skippable): lights converge and the lines appear one by one. */
export function IntroScreen({ name, total, onDone }: { name: string; total: number; onDone: () => void }) {
  const { settings } = useData();
  const lines = settings.introLines.map((l) => fillTemplate(l, { name: firstName(name), questions: total }));
  const step = 0.85;
  const duration = 0.6 + lines.length * step + 0.8;

  useEffect(() => {
    stageFx.setMood('intro');
    stageFx.doConverge();
    soundManager.setMood('intro');
    const ts = lines.map((_, i) => setTimeout(() => soundManager.play(i === 0 ? 'reveal' : 'whoosh'), (0.4 + i * step) * 1000));
    const done = setTimeout(onDone, duration * 1000);
    return () => { ts.forEach(clearTimeout); clearTimeout(done); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="intro" onClick={onDone} role="button" tabIndex={0} aria-label="דילוג לשאלה הראשונה" onKeyDown={(e) => e.key === 'Enter' && onDone()}>
      <div className="intro__lines">
        {lines.map((l, i) => (
          <motion.div
            key={i}
            className={`intro__line intro__line--${i === 0 ? 'hero' : i === lines.length - 1 ? 'final' : 'mid'}`}
            initial={{ opacity: 0, y: 40, scale: 0.9, filter: 'blur(12px)' }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            transition={{ delay: 0.4 + i * step, duration: 0.55, ease: [0.2, 0.8, 0.2, 1] }}
          >
            {l}
          </motion.div>
        ))}
      </div>
      <div className="intro__skip">נגיעה במסך – דילוג</div>
    </div>
  );
}
