const s = { fill: 'none', stroke: 'currentColor', strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

export const IconArrowNext = () => (
  <svg viewBox="0 0 24 24" width="1em" height="1em" {...s}>
    <path d="M19 12H5M11 6l-6 6 6 6" />
  </svg>
);
export const IconArrowPrev = () => (
  <svg viewBox="0 0 24 24" width="1em" height="1em" {...s}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);
export const IconGrid = () => (
  <svg viewBox="0 0 24 24" width="1em" height="1em" {...s}>
    <rect x="3" y="3" width="7" height="7" rx="1.5" />
    <rect x="14" y="3" width="7" height="7" rx="1.5" />
    <rect x="3" y="14" width="7" height="7" rx="1.5" />
    <rect x="14" y="14" width="7" height="7" rx="1.5" />
  </svg>
);
export const IconExpand = () => (
  <svg viewBox="0 0 24 24" width="1em" height="1em" {...s}>
    <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
  </svg>
);
export const IconCollapse = () => (
  <svg viewBox="0 0 24 24" width="1em" height="1em" {...s}>
    <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" />
  </svg>
);
export const IconTap = () => (
  <svg viewBox="0 0 24 24" width="1em" height="1em" {...s}>
    <path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V11m0-1.5a1.5 1.5 0 0 1 3 0V11m0-.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-1a6 6 0 0 1-4.6-2.2L4.6 15.4a1.5 1.5 0 0 1 2.3-1.9L9 16" />
  </svg>
);
