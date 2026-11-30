import { forwardRef, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import logoUrl from '../assets/clalit-logo.png';
import { formatPoints } from '../engine/core';
import type { Category } from '../engine/types';
import { Icon } from './Icons';

/** The original Clalit logo, unmodified, on a white plate (as the brand is used on dark backgrounds). */
export function ClalitLogo({ height = 44, plate = true }: { height?: number; plate?: boolean }) {
  return (
    <div className={plate ? 'clalit-plate' : ''} style={{ height: plate ? height + 18 : height }}>
      <img src={logoUrl} alt="כללית" style={{ height, width: 'auto', display: 'block' }} draggable={false} />
    </div>
  );
}

/** Original game logo: "מי רוצה להיות / דיגיטליונר?" on a glowing trivia plate with a data-ring emblem. */
export function GameLogo({ size = 'xl', gold = false }: { size?: 'sm' | 'md' | 'xl'; gold?: boolean }) {
  return (
    <div className={`game-logo game-logo--${size} ${gold ? 'is-gold' : ''}`} role="img" aria-label="מי רוצה להיות דיגיטליונר?">
      <svg className="game-logo__emblem" viewBox="0 0 400 400" aria-hidden="true">
        <defs>
          <linearGradient id="lgA" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="var(--logo-a)" />
            <stop offset="1" stopColor="var(--logo-b)" />
          </linearGradient>
        </defs>
        <g className="spin-slow" style={{ transformOrigin: '200px 200px' }}>
          <circle cx="200" cy="200" r="188" fill="none" stroke="url(#lgA)" strokeWidth="2" strokeDasharray="4 10" opacity=".7" />
        </g>
        <g className="spin-rev" style={{ transformOrigin: '200px 200px' }}>
          <circle cx="200" cy="200" r="168" fill="none" stroke="url(#lgA)" strokeWidth="6" strokeDasharray="120 60 30 60" opacity=".55" />
        </g>
        <circle cx="200" cy="200" r="146" fill="none" stroke="url(#lgA)" strokeWidth="1.5" opacity=".6" />
        <g opacity=".5" stroke="url(#lgA)" strokeWidth="1.4" fill="none">
          <path d="M200 54v34m0 224v34M54 200h34m224 0h34" />
          <path d="M96 96l24 24m160 160 24 24M304 96l-24 24M120 280l-24 24" />
        </g>
      </svg>
      <div className="game-logo__plate">
        <div className="game-logo__kicker"><span>מי רוצה להיות</span></div>
        <div className="game-logo__title" data-text="דיגיטליונר?">דיגיטליונר?</div>
      </div>
    </div>
  );
}

/** Animated number (count-up) */
export function CountUp({ value, duration = 900, className = '' }: { value: number; duration?: number; className?: string }) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    const start = performance.now();
    const a = from.current;
    let raf = 0;
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const e = 1 - Math.pow(1 - t, 3);
      setShown(Math.round(a + (value - a) * e));
      if (t < 1) raf = requestAnimationFrame(step); else from.current = value;
    };
    raf = requestAnimationFrame(step);
    return () => { cancelAnimationFrame(raf); from.current = value; };
  }, [value, duration]);
  return <span className={`tabular ${className}`}>{formatPoints(shown)}</span>;
}

export function TimerRing({ remaining, total, size = 96, frozen }: { remaining: number; total: number; size?: number; frozen?: boolean }) {
  const r = 42, c = 2 * Math.PI * r;
  const frac = total > 0 ? Math.max(0, Math.min(1, remaining / total)) : 1;
  const secs = Math.ceil(remaining);
  const state = secs <= 5 ? 'danger' : secs <= 10 ? 'warn' : 'ok';
  return (
    <div className={`timer timer--${state} ${frozen ? 'is-frozen' : ''}`} style={{ width: size, height: size }} role="timer" aria-label={`נותרו ${secs} שניות`}>
      <svg viewBox="0 0 100 100">
        <circle cx="50" cy="50" r={r} className="timer__track" />
        <circle cx="50" cy="50" r={r} className="timer__bar" strokeDasharray={c} strokeDashoffset={c * (1 - frac)} />
        {Array.from({ length: 30 }, (_, i) => {
          const a = (i / 30) * Math.PI * 2 - Math.PI / 2;
          return <line key={i} x1={50 + Math.cos(a) * 47} y1={50 + Math.sin(a) * 47} x2={50 + Math.cos(a) * 49.5} y2={50 + Math.sin(a) * 49.5} className="timer__tick" />;
        })}
      </svg>
      <div className="timer__num tabular" key={secs}>{Math.max(0, secs)}</div>
      <div className="timer__label">שניות</div>
    </div>
  );
}

export function CategoryBadge({ cat, size = 'md' }: { cat?: Category; size?: 'sm' | 'md' | 'lg' }) {
  if (!cat) return null;
  return (
    <span className={`cat-badge cat-badge--${size}`} style={{ '--cat': cat.color } as CSSProperties}>
      {cat.imageUrl ? <img src={cat.imageUrl} alt="" /> : <Icon name={cat.icon} size={size === 'lg' ? 26 : 18} />}
      <span>{cat.name}</span>
    </span>
  );
}

export function Pill({ children, tone = 'cyan' }: { children: ReactNode; tone?: 'cyan' | 'green' | 'gold' | 'red' }) {
  return <span className={`pill pill--${tone}`}>{children}</span>;
}

/** Horizontal progress segments: passed (green), current (pulsing cyan), remaining (dim), million (gold) */
export function ProgressSegments({ total, current, results }: { total: number; current: number; results: (boolean | null)[] }) {
  return (
    <div className="segments" aria-label={`שאלה ${current + 1} מתוך ${total}`}>
      {Array.from({ length: total }, (_, i) => {
        const r = results[i];
        const cls = r === true ? 'ok' : r === false ? 'bad' : i === current ? 'cur' : 'todo';
        return <span key={i} className={`seg seg--${cls} ${i === total - 1 ? 'seg--last' : ''}`} />;
      })}
    </div>
  );
}

export function PrizeLadder({ prizes, current, passed, failedAt }: { prizes: number[]; current: number; passed: number; failedAt?: number | null }) {
  return (
    <ol className="ladder" aria-label="סולם הפרסים">
      {prizes.map((p, i) => ({ p, i })).reverse().map(({ p, i }) => {
        const state = failedAt === i ? 'failed' : i < passed ? 'passed' : i === current ? 'current' : 'todo';
        return (
          <li key={i} className={`ladder__row ladder__row--${state} ${i === prizes.length - 1 ? 'is-top' : ''}`}>
            <span className="ladder__n tabular">{i + 1}</span>
            <span className="ladder__v tabular">{formatPoints(p)}</span>
            {state === 'passed' && <span className="ladder__mark" aria-label="נענתה נכון">✓</span>}
          </li>
        );
      })}
    </ol>
  );
}

export const Hex = forwardRef<HTMLElement, { children: ReactNode; className?: string; style?: CSSProperties; as?: any; [k: string]: any }>(
  function Hex({ children, className = '', style, as: As = 'div', ...rest }, ref) {
    return (
      <As ref={ref} className={`hex ${className}`} style={style} {...rest}>
        <span className="hex__border" aria-hidden="true" />
        <span className="hex__fill" aria-hidden="true" />
        <span className="hex__shine" aria-hidden="true" />
        <span className="hex__content">{children}</span>
      </As>
    );
  },
);
