import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {rnd} from '../lib/anim';
import {C} from '../theme';

const BOKEH = Array.from({length: 46}, (_, i) => ({
  x: rnd(`bx${i}`, 0, 1920),
  y: rnd(`by${i}`, 0, 1080),
  r: rnd(`br${i}`, 3, 26),
  depth: rnd(`bd${i}`, 0.2, 1),
  hue: rnd(`bh${i}`) > 0.62 ? C.turq : rnd(`bh2${i}`) > 0.5 ? C.gold : '#3AA6DA',
  k: 1 + Math.floor(rnd(`bk${i}`, 0, 3)),
  ph: rnd(`bp${i}`, 0, Math.PI * 2),
}));

const DUST = Array.from({length: 140}, (_, i) => ({
  x: rnd(`dx${i}`, 0, 1920),
  y: rnd(`dy${i}`, 0, 1080),
  r: rnd(`dr${i}`, 0.6, 2.2),
  tw: rnd(`dt${i}`, 0, Math.PI * 2),
  k: 1 + Math.floor(rnd(`dk${i}`, 0, 4)),
}));

/**
 * Persistent deep-space background. Every motion is periodic in the total
 * duration, so the last frame matches the first one for a seamless loop.
 */
export const Background: React.FC = () => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const T = (frame / durationInFrames) * Math.PI * 2;

  return (
    <AbsoluteFill style={{background: `radial-gradient(120% 90% at 50% 45%, #0B2A4E 0%, ${C.navy} 45%, ${C.navyDeep} 100%)`, overflow: 'hidden'}}>
      {/* volumetric colour fields */}
      <div
        style={{
          position: 'absolute',
          width: 1500,
          height: 1100,
          left: 760 + Math.sin(T * 2) * 160,
          top: -380 + Math.cos(T * 3) * 80,
          background: `radial-gradient(closest-side, rgba(7,93,135,0.55), rgba(7,93,135,0) )`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: 1300,
          height: 1000,
          left: -420 + Math.cos(T * 2) * 140,
          top: 380 + Math.sin(T * 4) * 70,
          background: `radial-gradient(closest-side, rgba(0,185,155,0.20), rgba(0,185,155,0))`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: 900,
          height: 700,
          left: 520 + Math.sin(T * 5) * 90,
          top: 520,
          background: `radial-gradient(closest-side, rgba(255,196,92,0.10), rgba(255,196,92,0))`,
        }}
      />
      {/* perspective tech grid floor */}
      <div style={{position: 'absolute', inset: 0, perspective: 900, perspectiveOrigin: '50% 30%'}}>
        <div
          style={{
            position: 'absolute',
            left: -1200,
            right: -1200,
            top: 640,
            height: 1600,
            transformOrigin: '50% 0%',
            transform: 'rotateX(78deg)',
            backgroundImage:
              'linear-gradient(rgba(58,178,232,0.22) 2px, transparent 2px), linear-gradient(90deg, rgba(58,178,232,0.22) 2px, transparent 2px)',
            backgroundSize: '120px 120px',
            backgroundPosition: `0px ${(((frame / durationInFrames) * Math.round(durationInFrames / 100) * 120) % 120).toFixed(2)}px`,
            maskImage: 'linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,0.9) 35%, rgba(0,0,0,0.0) 100%)',
            WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,0.9) 35%, rgba(0,0,0,0.0) 100%)',
            opacity: 0.55,
          }}
        />
      </div>
      {/* light rays */}
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        {[0, 1, 2, 3].map((i) => {
          const a = -28 + i * 14 + Math.sin(T * (i + 1) + i) * 4;
          return (
            <rect
              key={i}
              x={1180 + i * 90}
              y={-200}
              width={90 + i * 30}
              height={1600}
              fill="url(#g-beam)"
              opacity={0.05 + 0.025 * Math.sin(T * 3 + i * 2)}
              transform={`rotate(${a} 1300 -100)`}
            />
          );
        })}
        {DUST.map((d, i) => {
          const tw = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(T * d.k * 6 + d.tw));
          return <circle key={i} cx={(d.x + Math.sin(T * d.k + d.tw) * 20) % 1920} cy={d.y + Math.cos(T * d.k + d.tw) * 14} r={d.r} fill={C.white} opacity={tw} />;
        })}
        {BOKEH.map((b, i) => {
          const x = b.x + Math.sin(T * b.k + b.ph) * 90 * b.depth;
          const y = b.y + Math.cos(T * b.k + b.ph) * 50 * b.depth;
          return <circle key={`b${i}`} cx={x} cy={y} r={b.r * (0.6 + b.depth)} fill={b.hue} opacity={0.07 + 0.12 * b.depth} />;
        })}
      </svg>
      {/* vignette */}
      <AbsoluteFill style={{background: 'radial-gradient(130% 100% at 50% 50%, rgba(0,0,0,0) 55%, rgba(1,6,14,0.75) 100%)'}} />
    </AbsoluteFill>
  );
};
