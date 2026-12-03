import React from 'react';

/** Global SVG gradients & filters, referenced by url(#id) from every illustration */
export const SharedDefs: React.FC = () => (
  <svg width={0} height={0} style={{position: 'absolute'}} aria-hidden>
    <defs>
      <radialGradient id="g-core">
        <stop offset="0" stopColor="#FFFFFF" />
        <stop offset="0.35" stopColor="#FFF4DA" />
        <stop offset="0.72" stopColor="#FFC45C" />
        <stop offset="1" stopColor="#FFC45C" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="g-halo">
        <stop offset="0" stopColor="#FFC45C" stopOpacity="0.6" />
        <stop offset="0.35" stopColor="#FFC45C" stopOpacity="0.2" />
        <stop offset="1" stopColor="#FFC45C" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="g-halo-t">
        <stop offset="0" stopColor="#00B99B" stopOpacity="0.55" />
        <stop offset="0.4" stopColor="#00B99B" stopOpacity="0.15" />
        <stop offset="1" stopColor="#00B99B" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="g-halo-b">
        <stop offset="0" stopColor="#1C8CC4" stopOpacity="0.55" />
        <stop offset="0.4" stopColor="#075D87" stopOpacity="0.2" />
        <stop offset="1" stopColor="#075D87" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="g-gold" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#FFE9B5" />
        <stop offset="0.45" stopColor="#FFC45C" />
        <stop offset="1" stopColor="#D9862A" />
      </linearGradient>
      <linearGradient id="g-gold-h" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#D9862A" />
        <stop offset="0.5" stopColor="#FFE3A3" />
        <stop offset="1" stopColor="#FFC45C" />
      </linearGradient>
      <linearGradient id="g-turq" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#5CF5DA" />
        <stop offset="0.5" stopColor="#00B99B" />
        <stop offset="1" stopColor="#006E67" />
      </linearGradient>
      <linearGradient id="g-blue" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#3AB2E8" />
        <stop offset="0.5" stopColor="#0A73A6" />
        <stop offset="1" stopColor="#053A57" />
      </linearGradient>
      <linearGradient id="g-white" x1="0" y1="0" x2="0.4" y2="1">
        <stop offset="0" stopColor="#FFFFFF" />
        <stop offset="0.5" stopColor="#FFF4DA" />
        <stop offset="1" stopColor="#CDBF9F" />
      </linearGradient>
      <linearGradient id="g-glass" x1="0" y1="0" x2="0.6" y2="1">
        <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.26" />
        <stop offset="0.5" stopColor="#9FD8F0" stopOpacity="0.09" />
        <stop offset="1" stopColor="#FFFFFF" stopOpacity="0.04" />
      </linearGradient>
      <linearGradient id="g-glass-stroke" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.7" />
        <stop offset="0.5" stopColor="#FFFFFF" stopOpacity="0.12" />
        <stop offset="1" stopColor="#FFC45C" stopOpacity="0.45" />
      </linearGradient>
      <linearGradient id="g-screen" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#0E3A62" />
        <stop offset="1" stopColor="#061529" />
      </linearGradient>
      <linearGradient id="g-beam" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#FFF4DA" stopOpacity="0.75" />
        <stop offset="0.6" stopColor="#FFC45C" stopOpacity="0.18" />
        <stop offset="1" stopColor="#FFC45C" stopOpacity="0" />
      </linearGradient>
      <linearGradient id="g-beam-up" x1="0" y1="1" x2="0" y2="0">
        <stop offset="0" stopColor="#FFF4DA" stopOpacity="0.6" />
        <stop offset="1" stopColor="#FFC45C" stopOpacity="0" />
      </linearGradient>
      <radialGradient id="g-shadow">
        <stop offset="0" stopColor="#000814" stopOpacity="0.65" />
        <stop offset="1" stopColor="#000814" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="g-floor">
        <stop offset="0" stopColor="#0B6E9C" stopOpacity="0.45" />
        <stop offset="0.6" stopColor="#075D87" stopOpacity="0.12" />
        <stop offset="1" stopColor="#075D87" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="g-sphere-t" cx="0.35" cy="0.3" r="0.75">
        <stop offset="0" stopColor="#B8FFF0" />
        <stop offset="0.35" stopColor="#00B99B" />
        <stop offset="1" stopColor="#043B3E" />
      </radialGradient>
      <radialGradient id="g-sphere-b" cx="0.35" cy="0.3" r="0.75">
        <stop offset="0" stopColor="#A8E4FF" />
        <stop offset="0.35" stopColor="#1580B5" />
        <stop offset="1" stopColor="#04223A" />
      </radialGradient>
      <radialGradient id="g-sphere-g" cx="0.35" cy="0.3" r="0.75">
        <stop offset="0" stopColor="#FFFBEF" />
        <stop offset="0.35" stopColor="#FFC45C" />
        <stop offset="1" stopColor="#7A4310" />
      </radialGradient>
      <radialGradient id="g-sphere-w" cx="0.35" cy="0.3" r="0.75">
        <stop offset="0" stopColor="#FFFFFF" />
        <stop offset="0.45" stopColor="#FFF4DA" />
        <stop offset="1" stopColor="#8C7E66" />
      </radialGradient>
      <filter id="f-glow" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="6" result="b" />
        <feMerge>
          <feMergeNode in="b" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
      <filter id="f-glow-l" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="14" result="b" />
        <feMerge>
          <feMergeNode in="b" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
      <filter id="f-blur" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="10" />
      </filter>
    </defs>
  </svg>
);
