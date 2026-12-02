import { memo, useId } from 'react';
import type { ArchitectDef, SymbolId } from '../config/types';
import { architectHead } from '../characters/svgParts';
import { shade } from '../characters/color';
import { isLite } from '../lib/device';

const LITE = isLite();

export function PuzzleSymbol({ size }: { size: number }) {
  const u = 'pz' + useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" aria-label="סמל פאזל">
      <defs>
        <linearGradient id={`${u}g`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF3B0" />
          <stop offset="35%" stopColor="#FFD54A" />
          <stop offset="70%" stopColor="#E09A00" />
          <stop offset="100%" stopColor="#8A5A00" />
        </linearGradient>
        <linearGradient id={`${u}t`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#7CF7FF" />
          <stop offset="100%" stopColor="#0A8FB8" />
        </linearGradient>
        <filter id={`${u}f`} x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="6" stdDeviation="5" floodColor="#000" floodOpacity="0.45" />
        </filter>
      </defs>
      <g filter={LITE ? undefined : `url(#${u}f)`}>
        <path
          d="M40,52 H80 C76,40 74,26 92,22 C110,18 118,34 112,52 H152 V92 C164,88 178,90 180,106 C182,124 166,130 152,124 V164 H112 C116,152 114,138 96,136 C78,134 74,152 80,164 H40 V124 C30,128 16,124 16,108 C16,92 30,88 40,92Z"
          fill={`url(#${u}g)`}
          stroke="#5A3A00"
          strokeWidth="5"
          strokeLinejoin="round"
        />
        <path d="M54,64 H76 M126,64 H140" stroke="#FFFBE0" strokeWidth="7" strokeLinecap="round" opacity=".8" />
        <circle cx="96" cy="100" r="26" fill={`url(#${u}t)`} stroke="#063A4A" strokeWidth="4" />
        <path d="M84,100 L94,110 L110,90" stroke="#fff" strokeWidth="7" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

/** Round "token" face of an architect: supplied face image, or the illustrated head. */
export const ArchitectToken = memo(function ArchitectToken({ a, size, ring = true }: { a: ArchitectDef; size: number; ring?: boolean }) {
  const u = 'tk' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const head = architectHead(a.look);
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        position: 'relative',
        overflow: 'hidden',
        background: `radial-gradient(circle at 35% 30%, ${shade(a.color, 0.45)}, ${a.color} 55%, ${shade(a.color, -0.55)})`,
        boxShadow: LITE ? (ring ? '0 0 0 3px #FFD54A' : undefined) : ring ? `0 0 0 ${Math.max(2, size * 0.035)}px #FFD54A, 0 ${size * 0.06}px ${size * 0.12}px rgba(0,0,0,.5), inset 0 -${size * 0.08}px ${size * 0.15}px rgba(0,0,0,.35)` : undefined,
      }}
    >
      {a.images.face ? (
        <img src={a.images.face} alt={a.name} draggable={false} style={{ position: 'absolute', inset: '6% 4% -4% 4%', width: '92%', height: '100%', objectFit: 'contain', objectPosition: 'center bottom' }} />
      ) : (
        <svg viewBox="80 0 240 250" width="100%" height="100%" style={{ position: 'absolute', inset: 0, transform: 'translateY(6%)' }} aria-label={a.name}>
          {head(u)}
        </svg>
      )}
      <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: 'linear-gradient(160deg, rgba(255,255,255,.35) 0%, rgba(255,255,255,0) 40%)', pointerEvents: 'none' }} />
    </div>
  );
});

export function SymbolArt({ id, architects, size }: { id: SymbolId; architects: ArchitectDef[]; size: number }) {
  if (id === 'puzzle') return <PuzzleSymbol size={size} />;
  const a = architects[Number(id.slice(1))];
  return <ArchitectToken a={a} size={size * 0.92} />;
}
