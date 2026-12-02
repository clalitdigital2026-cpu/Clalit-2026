import { useRef } from 'react';
import { ASSETS, EVENT_LINE, GAME_SLOGAN, GAME_TITLE } from '../config/gameConfig';
import { useGame } from '../store/gameStore';
import { useArchitects } from '../characters/registry';
import { ArchitectToken, PuzzleSymbol } from './SymbolArt';
import { sound } from '../lib/audio';

/** Header: logo (long-press 3s opens the operator screen), title and slogan. */
export function Header({ onSecret }: { onSecret: () => void }) {
  const timer = useRef<number>();
  const start = () => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(onSecret, 3000);
  };
  const cancel = () => window.clearTimeout(timer.current);
  return (
    <header className="hdr">
      <div className="hdr-logo" onPointerDown={start} onPointerUp={cancel} onPointerLeave={cancel} onPointerCancel={cancel}>
        <img src={ASSETS.logo} alt="כללית" draggable={false} />
      </div>
      <div className="hdr-title">
        <h1 dir="ltr" className="title-3d" data-text={GAME_TITLE}>
          {GAME_TITLE}
        </h1>
        <p className="slogan">{GAME_SLOGAN}</p>
      </div>
      <div className="hdr-event">{EVENT_LINE}</div>
    </header>
  );
}

/** Left panel: how to win. */
export function Paytable() {
  const architects = useArchitects();
  return (
    <aside className="panel paytable">
      <h2 className="panel-title">טבלת זכיות</h2>
      <div className="pay-row">
        <div className="pay-icons" dir="ltr">
          {[0, 1, 2].map((i) => <ArchitectToken key={i} a={architects[(i + 1) % architects.length]} size={58} />)}
        </div>
        <div className="pay-text">
          <strong>3 ארכיטקטים זהים</strong>
          <span className="laurel-badge">
            <svg viewBox="0 0 120 60" aria-hidden>
              {[0, 1, 2, 3, 4].map((i) => (
                <g key={i}>
                  <ellipse cx={18 + i * 3} cy={48 - i * 9} rx="7" ry="3.2" transform={`rotate(${-60 + i * 14} ${18 + i * 3} ${48 - i * 9})`} />
                  <ellipse cx={102 - i * 3} cy={48 - i * 9} rx="7" ry="3.2" transform={`rotate(${60 - i * 14} ${102 - i * 3} ${48 - i * 9})`} />
                </g>
              ))}
            </svg>
            <b>פרס!</b>
          </span>
        </div>
      </div>
      <div className="pay-row">
        <div className="pay-icons" dir="ltr">
          {[0, 1, 2].map((i) => <PuzzleSymbol key={i} size={60} />)}
        </div>
        <div className="pay-text">
          <strong>3 פאזלים</strong>
          <span className="pay-prize teal">משימת הרכבה</span>
        </div>
      </div>
      <div className="pay-row">
        <div className="pay-icons pay-mixed" dir="ltr">
          <ArchitectToken a={architects[0]} size={58} />
          <PuzzleSymbol size={60} />
          <ArchitectToken a={architects[3]} size={58} />
        </div>
        <div className="pay-text">
          <strong>כל שילוב אחר</strong>
          <span className="pay-prize">טיפ יוקרתי לחיים</span>
        </div>
      </div>
      <p className="panel-foot">משחק לשם הנאה בלבד. ללא כסף וללא הימורים.</p>
    </aside>
  );
}

/** Right panel: the architect team. */
export function Roster() {
  const architects = useArchitects();
  return (
    <aside className="panel roster">
      <h2 className="panel-title">צוות הארכיטקטים</h2>
      <ul>
        {architects.map((a) => (
          <li key={a.id}>
            <ArchitectToken a={a} size={70} />
            <div>
              <strong>{a.name}</strong>
              <span>{a.role ?? 'ארכיטקט'}</span>
            </div>
          </li>
        ))}
      </ul>
    </aside>
  );
}

function Icon({ name }: { name: 'sound' | 'mute' | 'full' | 'motion' }) {
  const p = { fill: 'none', stroke: 'currentColor', strokeWidth: 2.2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden>
      {name === 'sound' && (
        <>
          <path {...p} d="M4 9h4l5-4v14l-5-4H4z" />
          <path {...p} d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11" />
        </>
      )}
      {name === 'mute' && (
        <>
          <path {...p} d="M4 9h4l5-4v14l-5-4H4z" />
          <path {...p} d="M17 9l5 6M22 9l-5 6" />
        </>
      )}
      {name === 'full' && <path {...p} d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />}
      {name === 'motion' && (
        <>
          <circle {...p} cx="12" cy="12" r="8" />
          <path {...p} d="M8 12h8" />
        </>
      )}
    </svg>
  );
}

/** Small accessible controls: mute, fullscreen, reduce motion. */
export function Controls() {
  const settings = useGame((s) => s.settings);
  const update = useGame((s) => s.updateSettings);
  const fullscreen = async () => {
    sound.unlock();
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      /* not allowed here (e.g. inside a frame) — F11 works too */
    }
  };
  return (
    <div className="controls">
      <button type="button" className="ctl" onClick={() => { sound.unlock(); update({ muted: !settings.muted }); }} aria-label={settings.muted ? 'הפעלת סאונד' : 'השתקת סאונד'} aria-pressed={settings.muted}>
        <Icon name={settings.muted ? 'mute' : 'sound'} />
      </button>
      <button type="button" className="ctl" onClick={fullscreen} aria-label="מסך מלא">
        <Icon name="full" />
      </button>
      <button type="button" className={`ctl ${settings.reducedMotion ? 'on' : ''}`} onClick={() => update({ reducedMotion: !settings.reducedMotion })} aria-label="הפחתת אנימציות" aria-pressed={settings.reducedMotion}>
        <Icon name="motion" />
      </button>
    </div>
  );
}
