import { useCallback, useEffect, useRef, useState } from 'react';
import type { SymbolId } from '../config/types';
import { ASSETS, IDLE_PHRASES } from '../config/gameConfig';
import { useGame } from '../store/gameStore';
import { useArchitects } from '../characters/registry';
import { sound } from '../lib/audio';
import { Reel } from './Reel';
import { Lever, type LeverHandle } from './Lever';

const TOP_BULBS = 23;
const SIDE_BULBS = 11;

export function SlotMachine() {
  const architects = useArchitects();
  const phase = useGame((s) => s.phase);
  const outcome = useGame((s) => s.outcome);
  const attract = useGame((s) => s.attract);
  const reduced = useGame((s) => s.settings.reducedMotion);
  const demo = useGame((s) => s.settings.demoMode);
  const spin = useGame((s) => s.spin);
  const spinFinished = useGame((s) => s.spinFinished);

  const [token, setToken] = useState(0);
  const [targets, setTargets] = useState<SymbolId[]>(() => outcome?.reels ?? ['a0', 'puzzle', 'a1']);
  const [durations, setDurations] = useState([2, 2.7, 3.4]);
  const [stopped, setStopped] = useState(3);
  const [ticker, setTicker] = useState('משכו את הידית!');
  const lever = useRef<LeverHandle>(null);
  const finishTimer = useRef<number>();

  const startSpin = useCallback(() => {
    sound.unlock();
    const o = spin();
    if (!o) return;
    const tease = o.reels[0] === o.reels[1];
    const base = reduced ? [0.7, 0.9, 1.1] : [2.0, 2.7, 3.4];
    if (tease && !reduced) base[2] += 1.5;
    setDurations(base);
    setTargets(o.reels);
    setStopped(0);
    setTicker('הגלגלים מסתובבים...');
    setToken((t) => t + 1);
  }, [spin, reduced]);

  const pressSpin = useCallback(() => {
    if (useGame.getState().phase !== 'ready') return;
    sound.unlock();
    if (lever.current) lever.current.pull();
    else startSpin();
  }, [startSpin]);

  // keyboard: Space / Enter spins
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.code === 'Space' || e.code === 'Enter') && useGame.getState().phase === 'ready' && !useGame.getState().attract) {
        const t = e.target as HTMLElement;
        if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
        e.preventDefault();
        pressSpin();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [pressSpin]);

  const onReelStop = useCallback(
    (i: number) => {
      setStopped((n) => n + 1);
      if (i === 1 && targets[0] === targets[1]) {
        sound.tension();
        setTicker(targets[0] === 'puzzle' ? 'עוד פאזל אחד...' : 'עוד אחד... עוד אחד...');
      }
      if (i === 2) {
        window.clearTimeout(finishTimer.current);
        finishTimer.current = window.setTimeout(() => spinFinished(), 650);
      }
    },
    [targets, spinFinished],
  );

  // restore after refresh mid-spin: store resolves the phase, here we only align the reels
  useEffect(() => {
    if (outcome && phase !== 'spinning') setTargets(outcome.reels);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (phase === 'ready') {
      setTicker('משכו את הידית!');
    } else if (phase === 'jackpot') setTicker('JACKPOT! JACKPOT! JACKPOT!');
    else if (phase === 'puzzle-intro') setTicker('אזהרה: תקלה בארכיטקטורה');
    else if (phase === 'lose') setTicker('כמעט! ובינתיים, טיפ יוקרתי...');
  }, [phase]);

  // attract-mode ticker phrases
  const [phraseIdx, setPhraseIdx] = useState(0);
  useEffect(() => {
    if (!attract) return;
    const id = window.setInterval(() => setPhraseIdx((i) => (i + 1) % IDLE_PHRASES.length), 3500);
    return () => window.clearInterval(id);
  }, [attract]);

  const spinning = phase === 'spinning';
  const isWin = phase === 'jackpot' || (phase === 'spinning' && stopped === 3 && outcome?.kind === 'jackpot');
  const isPuzzle = outcome?.kind === 'puzzle' && stopped === 3 && (phase === 'spinning' || phase === 'puzzle-intro');
  const canSpin = phase === 'ready';
  const lightMode = isWin ? 'win' : spinning ? 'fast' : attract ? 'attract' : 'idle';

  return (
    <div className={`machine-wrap lights-${lightMode}`}>
      <div className="floor-rings" aria-hidden>
        <span />
        <span />
        <span />
      </div>
      <div className="machine">
        {/* ---------- crown / marquee ---------- */}
        <div className="crown">
          <div className="crown-bulbs">
            {Array.from({ length: TOP_BULBS }, (_, i) => {
              const a = Math.PI + (i / (TOP_BULBS - 1)) * Math.PI;
              const x = 50 + Math.cos(a) * 47;
              const y = 96 + Math.sin(a) * 86;
              return <span key={i} className="bulb" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${i * 0.08}s` }} />;
            })}
          </div>
          <div className="marquee">
            <div className={`marquee-text ${isWin ? 'is-win' : ''}`}>JACKPOT</div>
            <div className="marquee-dots" />
          </div>
          <div className="crown-sub">ARCHITECT EDITION</div>
        </div>

        {/* ---------- cabinet ---------- */}
        <div className="cabinet">
          <div className="cab-pillar pillar-left" />
          <div className="cab-pillar pillar-right" />
          <div className="side-bulbs side-left">
            {Array.from({ length: SIDE_BULBS }, (_, i) => <span key={i} className="bulb" style={{ animationDelay: `${i * 0.1}s` }} />)}
          </div>
          <div className="side-bulbs side-right">
            {Array.from({ length: SIDE_BULBS }, (_, i) => <span key={i} className="bulb" style={{ animationDelay: `${(SIDE_BULBS - i) * 0.1}s` }} />)}
          </div>

          <div className={`reel-bay ${isWin ? 'bay-win' : ''} ${isPuzzle ? 'bay-glitch' : ''}`}>
            <div className="payline payline-l" />
            <div className="payline payline-r" />
            <div className="reels" dir="ltr">
              {[0, 1, 2].map((i) => (
                <Reel
                  key={i}
                  index={i}
                  architects={architects}
                  spinToken={token}
                  target={targets[i]}
                  duration={durations[i]}
                  reduced={reduced}
                  highlight={isWin}
                  dim={phase === 'lose'}
                  drift={attract && !reduced}
                  onStop={onReelStop}
                />
              ))}
            </div>
            <div className="payline-line" />
            <div className="reel-glass" />
          </div>

          <div className="ticker" aria-live="polite">
            <span className="chev chev-r" aria-hidden>
              <svg viewBox="0 0 24 24"><path d="M6 5l7 7-7 7M12 5l7 7-7 7" /></svg>
            </span>
            <span className="chev chev-l" aria-hidden>
              <svg viewBox="0 0 24 24"><path d="M18 5l-7 7 7 7M12 5l-7 7 7 7" /></svg>
            </span>
            <span key={attract ? `p${phraseIdx}` : ticker} className="ticker-text">
              {attract ? IDLE_PHRASES[phraseIdx] : ticker}
            </span>
          </div>

          {demo && <div className="demo-badge">מצב הדגמה</div>}
        </div>
        <div className="machine-base">
          <span className="neon-strip strip-l" />
          <span className="neon-strip strip-r" />
          <div className="logo-plate">
            <img src={ASSETS.logo} alt="כללית" draggable={false} />
          </div>
        </div>
        <div className="pedestal" />
      </div>
      <Lever ref={lever} disabled={!canSpin} onPull={startSpin} reduced={reduced} />
      {canSpin && !attract && (
        <div className="pull-hint" aria-hidden>
          <span>משכו!</span>
          <svg viewBox="0 0 24 24"><path d="M12 3v15M5 12l7 7 7-7" /></svg>
        </div>
      )}
    </div>
  );
}
