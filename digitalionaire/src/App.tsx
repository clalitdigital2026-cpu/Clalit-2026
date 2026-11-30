import { lazy, Suspense, useEffect, useState } from 'react';
import { getBackend, type Backend } from './backend';
import { DataProvider, useData } from './state';
import { Stage } from './components/Stage';
import { CelebrationLayer } from './components/Celebration';
import { Game } from './screens/Game';
import { FitStage } from './components/FitStage';
import { UiIcon } from './components/Icons';
import { soundManager } from './sound/SoundManager';
import { stageFx } from './components/stageFx';

const Leaderboard = lazy(() => import('./leaderboard/Leaderboard').then((m) => ({ default: m.Leaderboard })));
const Admin = lazy(() => import('./admin/Admin').then((m) => ({ default: m.Admin })));

export type Route = 'game' | 'leaderboard' | 'admin';

/** Paths on Firebase Hosting (/admin, /leaderboard) and plain hashes in the Artifact (#admin, #leaderboard). */
function readRoute(): Route {
  const p = location.pathname.replace(/\/+$/, '');
  const h = location.hash.replace(/^#\/?/, '');
  if (p.endsWith('/admin') || h === 'admin') return 'admin';
  if (p.endsWith('/leaderboard') || h === 'leaderboard') return 'leaderboard';
  return 'game';
}

export function App() {
  const [backend, setBackend] = useState<Backend | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [route, setRoute] = useState<Route>(readRoute);

  useEffect(() => {
    getBackend().then(setBackend).catch((e) => setErr(e?.message ?? String(e)));
    const f = () => setRoute(readRoute());
    addEventListener('hashchange', f);
    addEventListener('popstate', f);
    return () => { removeEventListener('hashchange', f); removeEventListener('popstate', f); };
  }, []);

  useEffect(() => {
    document.body.dataset.route = route;
    if (route === 'admin') { stageFx.setMood('admin'); soundManager.setMood('off'); }
    if (route === 'leaderboard') soundManager.setMood('off');
  }, [route]);

  return (
    <>
      {route !== 'admin' && <Stage />}
      <CelebrationLayer />
      {err && <BootError message={err} />}
      {!err && !backend && <Boot />}
      {backend && (
        <DataProvider backend={backend}>
          <Suspense fallback={<Boot />}>
            {route === 'game' && <FitStage><Game /></FitStage>}
            {route === 'leaderboard' && <FitStage><Leaderboard /></FitStage>}
            {route === 'admin' && <Admin />}
          </Suspense>
          {route !== 'admin' && <GlobalControls route={route} />}
          <ConnectionBanner />
        </DataProvider>
      )}
    </>
  );
}

function Boot() {
  return <div className="boot"><div className="spinner" /><span>מדליקים את האורות באולפן…</span></div>;
}
function BootError({ message }: { message: string }) {
  return <div className="boot boot--err"><b>לא ניתן להפעיל את המשחק</b><span>{message}</span><button className="btn btn--primary" onClick={() => location.reload()}>טעינה מחדש</button></div>;
}

function GlobalControls({ route }: { route: Route }) {
  const [muted, setMuted] = useState(route === 'leaderboard' ? true : soundManager.isMuted());
  const [full, setFull] = useState(!!document.fullscreenElement);
  useEffect(() => {
    if (route === 'leaderboard') soundManager.setMuted(true);
    else soundManager.setMuted(false);
    setMuted(soundManager.isMuted());
  }, [route]);
  useEffect(() => {
    const f = () => setFull(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', f);
    return () => document.removeEventListener('fullscreenchange', f);
  }, []);
  const toggleFull = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen({ navigationUI: 'hide' } as FullscreenOptions);
    } catch { /* not allowed here */ }
  };
  const toggleMute = () => {
    soundManager.unlock();
    const m = !muted;
    soundManager.setMuted(m);
    setMuted(m);
  };
  return (
    <div className="global-controls">
      <button className="corner-btn" onClick={toggleFull} aria-label={full ? 'יציאה ממסך מלא' : 'מסך מלא'}>
        <UiIcon name={full ? 'exit' : 'full'} size={16} /> {full ? 'יציאה ממסך מלא' : 'מסך מלא'}
      </button>
      <button className="corner-btn" onClick={toggleMute} aria-label={muted ? 'הפעלת סאונד' : 'השתקה'}>
        <UiIcon name={muted ? 'mute' : 'volume'} size={16} />
      </button>
    </div>
  );
}

function ConnectionBanner() {
  const { connection, backend } = useData();
  return (
    <>
      {!connection.online && <div className="net-banner" role="status">{connection.note ?? 'אין חיבור לאינטרנט – המשחק ימשיך כשהחיבור יחזור'}</div>}
      {backend.kind === 'local' && document.body.dataset.route !== 'game' && null}
    </>
  );
}
