import { useId } from 'react';

export type VizMode = 'card' | 'hero';
export interface VizProps {
  mode: VizMode;
}

/** SVG-safe unique id prefix (React ids contain colons). */
export function useSvgId() {
  return 'v' + useId().replace(/[^a-zA-Z0-9]/g, '');
}

export function GlowDefs({ id, std = 4 }: { id: string; std?: number }) {
  return (
    <filter id={`${id}-glow`} x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation={std} result="b" />
      <feMerge>
        <feMergeNode in="b" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
  );
}

/** A glowing packet that travels along the path with id `path`. */
export function Packet({
  path,
  dur,
  begin = 0,
  color,
  r = 4,
  reverse = false,
  glow,
}: {
  path: string;
  dur: number;
  begin?: number;
  color: string;
  r?: number;
  reverse?: boolean;
  glow?: string;
}) {
  return (
    <circle r={r} fill={color} filter={glow ? `url(#${glow})` : undefined}>
      <animateMotion
        dur={`${dur}s`}
        begin={`${-begin}s`}
        repeatCount="indefinite"
        keyPoints={reverse ? '1;0' : '0;1'}
        keyTimes="0;1"
        calcMode="linear"
      >
        <mpath href={`#${path}`} />
      </animateMotion>
    </circle>
  );
}

/** Tiny deterministic PRNG so generated maps look identical on every load. */
export function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/* ---------- Simple line icons drawn inside SVG visuals ---------- */

export function PersonIcon({ x, y, s = 1, color }: { x: number; y: number; s?: number; color: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round">
      <circle cx={0} cy={-7} r={6} />
      <path d="M-11 12 C-11 2 11 2 11 12" />
    </g>
  );
}

export function ServerIcon({ x, y, s = 1, color }: { x: number; y: number; s?: number; color: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round">
      <rect x={-11} y={-12} width={22} height={10} rx={2.5} />
      <rect x={-11} y={2} width={22} height={10} rx={2.5} />
      <circle cx={-6} cy={-7} r={1} fill={color} />
      <circle cx={-6} cy={7} r={1} fill={color} />
    </g>
  );
}

export function BotIcon({ x, y, s = 1, color }: { x: number; y: number; s?: number; color: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round">
      <rect x={-11} y={-7} width={22} height={17} rx={5} />
      <path d="M0 -7 V-13" />
      <circle cx={0} cy={-14} r={2} fill={color} />
      <circle cx={-5} cy={1} r={1.8} fill={color} />
      <circle cx={5} cy={1} r={1.8} fill={color} />
    </g>
  );
}

export function HospitalIcon({ x, y, s = 1, color }: { x: number; y: number; s?: number; color: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
      <rect x={-12} y={-10} width={24} height={22} rx={2} />
      <path d="M0 -5 V5 M-5 0 H5" />
    </g>
  );
}

export function HomeIcon({ x, y, s = 1, color }: { x: number; y: number; s?: number; color: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M-12 0 L0 -11 L12 0 M-8 -3 V11 H8 V-3" />
    </g>
  );
}

export function PhoneIcon({ x, y, s = 1, color }: { x: number; y: number; s?: number; color: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round">
      <rect x={-7} y={-12} width={14} height={24} rx={3} />
      <path d="M-2 8 H2" />
    </g>
  );
}

export function LockIcon({ x, y, s = 1, color }: { x: number; y: number; s?: number; color: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round">
      <rect x={-8} y={-2} width={16} height={12} rx={2.5} />
      <path d="M-5 -2 V-6 A5 5 0 0 1 5 -6 V-2" />
    </g>
  );
}

export function ShieldIcon({ x, y, s = 1, color }: { x: number; y: number; s?: number; color: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M0 -13 L11 -8 V0 C11 7 6 11 0 14 C-6 11 -11 7 -11 0 V-8 Z" />
      <path d="M-5 0 L-1 4 L6 -4" />
    </g>
  );
}

export function SparkIcon({ x, y, s = 1, color }: { x: number; y: number; s?: number; color: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" stroke={color} strokeWidth={2.2} strokeLinejoin="round">
      <path d="M0 -12 C1 -4 4 -1 12 0 C4 1 1 4 0 12 C-1 4 -4 1 -12 0 C-4 -1 -1 -4 0 -12 Z" />
    </g>
  );
}
