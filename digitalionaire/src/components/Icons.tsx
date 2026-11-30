import type { IconKey } from '../engine/types';

const PATHS: Record<IconKey, string> = {
  globe: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 0c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9m0-18C9.5 5.6 8.2 8.6 8.2 12s1.3 6.4 3.8 9M3.6 9h16.8M3.6 15h16.8',
  sparkles: 'M12 3l1.8 4.9L18.7 9.7 13.8 11.5 12 16.4 10.2 11.5 5.3 9.7l4.9-1.8L12 3Zm6.5 10.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2ZM5 15l.6 1.6 1.6.6-1.6.6L5 19.4l-.6-1.6-1.6-.6 1.6-.6L5 15Z',
  chat: 'M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4v-4h0A2.5 2.5 0 0 1 4 13.5v-8ZM8 8.5h8M8 11.5h5',
  cube: 'M12 2.8 20 7.2v9.6L12 21.2 4 16.8V7.2L12 2.8Zm0 0v0M4 7.2l8 4.5 8-4.5M12 11.7v9.5',
  heart: 'M12 20s-7.5-4.4-7.5-10A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 7.5 3c0 5.6-7.5 10-7.5 10ZM7.5 12h2.2l1.3-2.2 2 4.4 1.3-2.2h2.2',
  shield: 'M12 3 19 6v5.5c0 4.5-3 8-7 9.5-4-1.5-7-5-7-9.5V6l7-3Zm-3 9 2.2 2.2L15.5 10',
  chip: 'M8 8h8v8H8V8ZM5 6.5A1.5 1.5 0 0 1 6.5 5h11A1.5 1.5 0 0 1 19 6.5v11a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 17.5v-11ZM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3',
  phone: 'M8 2.5h8A1.5 1.5 0 0 1 17.5 4v16a1.5 1.5 0 0 1-1.5 1.5H8A1.5 1.5 0 0 1 6.5 20V4A1.5 1.5 0 0 1 8 2.5ZM11 18.5h2',
  cloud: 'M7 18.5a4.5 4.5 0 0 1-.6-9A6 6 0 0 1 18 8.6a4.9 4.9 0 0 1-.9 9.9H7Z',
  chart: 'M4 20h16M6.5 16.5v-4M11 16.5V8M15.5 16.5v-6M20 16.5V5',
  bolt: 'M13.5 2.5 5 13.5h6.5L10.5 21.5 19 10.5h-6.5l1-8Z',
  stethoscope: 'M6 3v6a4 4 0 0 0 8 0V3M10 13v2.5a4.5 4.5 0 0 0 9 0V13m0 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z',
  calendar: 'M4.5 6.5A1.5 1.5 0 0 1 6 5h12a1.5 1.5 0 0 1 1.5 1.5V19A1.5 1.5 0 0 1 18 20.5H6A1.5 1.5 0 0 1 4.5 19V6.5ZM4.5 10h15M8.5 3v4m7-4v4',
  code: 'M9 7 4 12l5 5m6-10 5 5-5 5M13.5 4.5l-3 15',
  rocket: 'M14.5 4.5c2.8-1 5-1 5-1s0 2.2-1 5L12 15l-3-3 5.5-7.5ZM9 12l-4 1 2.5-3.5H11M12 15l-1 4 3.5-2.5V13M6 16.5 4 20l3.5-2',
  pill: 'M9 4.5a4.6 4.6 0 0 1 6.5 0l4 4a4.6 4.6 0 0 1-6.5 6.5l-4-4A4.6 4.6 0 0 1 9 4.5Zm-4.5 9 6 6M11.3 6.8l6 6',
};

export const ICON_KEYS = Object.keys(PATHS) as IconKey[];

export function Icon({ name, size = 24, className = '', stroke = 1.7 }: { name: IconKey | string; size?: number; className?: string; stroke?: number }) {
  const d = PATHS[name as IconKey] ?? PATHS.cube;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke}
      strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

export function UiIcon({ name, size = 20 }: { name: 'volume' | 'mute' | 'full' | 'exit' | 'trophy' | 'check' | 'x' | 'clock' | 'user' | 'replay' | 'search' | 'pause' | 'play'; size?: number }) {
  const P: Record<string, string> = {
    volume: 'M4 9.5h3.5L12 5.5v13l-4.5-4H4v-5ZM15.5 9a4 4 0 0 1 0 6m2.5-8.5a7.5 7.5 0 0 1 0 11',
    mute: 'M4 9.5h3.5L12 5.5v13l-4.5-4H4v-5ZM16 9.5l5 5m0-5-5 5',
    full: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5',
    exit: 'M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5',
    trophy: 'M7.5 4h9v5a4.5 4.5 0 0 1-9 0V4ZM7.5 6H4.5a3 3 0 0 0 3 4M16.5 6h3a3 3 0 0 1-3 4M12 13.5V17m-3.5 3.5h7L14.5 17h-5l-1 3.5Z',
    check: 'M5 12.5 10 17.5 19.5 7',
    x: 'M6 6l12 12M18 6 6 18',
    clock: 'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17ZM12 7.5V12l3 2',
    user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7.5 8.5c.9-3.5 3.9-5.5 7.5-5.5s6.6 2 7.5 5.5',
    replay: 'M4.5 12a7.5 7.5 0 1 0 2.2-5.3L4.5 9M4.5 4.5V9H9',
    search: 'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13ZM20 20l-4.8-4.8',
    pause: 'M8 5v14M16 5v14',
    play: 'M7 4.5v15l12-7.5-12-7.5Z',
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={P[name]} />
    </svg>
  );
}
