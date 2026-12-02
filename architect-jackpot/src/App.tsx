import { AnimatePresence, MotionConfig } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useGame } from './store/gameStore';
import { Stage } from './components/Stage';
import { Background } from './components/Background';
import { Controls, Header, Paytable, Roster } from './components/Chrome';
import { SlotMachine } from './components/SlotMachine';
import { ClaimOverlay, IdleOverlay, JackpotOverlay, LoseOverlay } from './screens/Overlays';
import { PuzzleIntro, PuzzleResult, PuzzleScreen } from './screens/Puzzle';
import { AdminScreen } from './admin/AdminScreen';
import { ARCHITECTS, ASSETS } from './config/gameConfig';
import { sound } from './lib/audio';
import { isLite } from './lib/device';

const LITE = isLite();

const ADMIN_HASH = '#operator';

function preload(urls: string[]) {
  return Promise.all(
    urls.map(
      (u) =>
        new Promise<void>((res) => {
          const i = new Image();
          i.onload = i.onerror = () => res();
          i.src = u;
        }),
    ),
  );
}

function useHashAdmin() {
  const [admin, setAdmin] = useState(() => location.hash === ADMIN_HASH);
  useEffect(() => {
    const on = () => setAdmin(location.hash === ADMIN_HASH);
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  const open = () => {
    if (location.hash !== ADMIN_HASH) location.hash = ADMIN_HASH;
    setAdmin(true);
  };
  const close = () => {
    try {
      history.replaceState(null, '', location.pathname + location.search);
    } catch {
      location.hash = '';
    }
    setAdmin(false);
  };
  return { admin, open, close };
}

export default function App() {
  const booted = useGame((s) => s.booted);
  const boot = useGame((s) => s.boot);
  const phase = useGame((s) => s.phase);
  const attract = useGame((s) => s.attract);
  const reduced = useGame((s) => s.settings.reducedMotion);
  const demo = useGame((s) => s.settings.demoMode);
  const prizesLeft = useGame((s) => s.prizesLeft);
  const { admin, open, close } = useHashAdmin();
  const [assetsReady, setAssetsReady] = useState(false);

  useEffect(() => {
    void boot();
    const urls = [ASSETS.logo, ...ARCHITECTS.flatMap((a) => Object.values(a.images).filter(Boolean) as string[])];
    void preload(urls).then(() => setAssetsReady(true));
  }, [boot]);

  // operator shortcut: Ctrl+Shift+A
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && (e.key === 'A' || e.key === 'a' || e.code === 'KeyA')) {
        e.preventDefault();
        open();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  // activity tracking + attract mode (only when nobody is mid-game and no prize is pending)
  useEffect(() => {
    const activity = () => {
      sound.unlock();
      const s = useGame.getState();
      if (!s.attract) s.touch();
    };
    const keyActivity = (e: KeyboardEvent) => {
      const s = useGame.getState();
      // never swallow keys on the operator screen (it lives outside the game stage)
      if (document.querySelector('.adm, .adm-login')) return;
      if (s.attract) {
        // first key press only wakes the machine up
        e.preventDefault();
        e.stopImmediatePropagation();
      }
      s.touch();
    };
    window.addEventListener('pointerdown', activity, true);
    window.addEventListener('keydown', keyActivity, true);
    const id = window.setInterval(() => {
      const s = useGame.getState();
      if (!s.attract && s.phase === 'ready' && Date.now() - s.lastActivity > s.settings.idleSeconds * 1000) s.setAttract(true);
    }, 1000);
    return () => {
      window.removeEventListener('pointerdown', activity, true);
      window.removeEventListener('keydown', keyActivity, true);
      window.clearInterval(id);
    };
  }, []);

  if (!booted || !assetsReady) {
    return (
      <div className="splash">
        <div className="splash-title" dir="ltr">ARCHITECT JACKPOT</div>
        <div className="splash-bar"><span /></div>
      </div>
    );
  }

  if (admin) return <AdminScreen onClose={close} />;

  const inPuzzle = phase === 'puzzle';
  return (
    <MotionConfig reducedMotion={reduced ? 'always' : 'user'}>
      <Stage>
        <div className={`app ${reduced ? 'reduced' : ''} ${LITE ? 'lite' : ''}`} dir="rtl">
          <Background />
          {!inPuzzle && (
            <div className="layout">
              <Header onSecret={open} />
              <Paytable />
              <SlotMachine />
              <Roster />
              {prizesLeft <= 0 && !demo && <div className="sold-out">כל הפרסים חולקו. ממשיכים לשחק בשביל הטיפים!</div>}
            </div>
          )}
          <AnimatePresence>
            {inPuzzle && <PuzzleScreen key="puzzle" />}
            {phase === 'jackpot' && <JackpotOverlay key="jackpot" />}
            {phase === 'lose' && <LoseOverlay key="lose" />}
            {phase === 'puzzle-intro' && <PuzzleIntro key="intro" />}
            {phase === 'puzzle-success' && <PuzzleResult key="ok" success />}
            {phase === 'puzzle-fail' && <PuzzleResult key="fail" success={false} />}
            {phase === 'claim' && <ClaimOverlay key="claim" />}
            {attract && phase === 'ready' && <IdleOverlay key="idle" />}
          </AnimatePresence>
          <Controls />
        </div>
      </Stage>
    </MotionConfig>
  );
}
