import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {copy} from '../data/stories';
import {Flame, Spark, SvgOrb} from '../components/shapes';
import {backOut, clamp, easeIn, easeInOut, easeOut, rnd} from '../lib/anim';
import {C, FONT} from '../theme';

const CX = 960;
const CY = 540;

/** keyframed flight path of the light point (frame, x, y) */
const KEYS: [number, number, number][] = [
  [0, CX, CY],
  [16, 1180, 470],
  [34, 1420, 640],
  [54, 1080, 820],
  [74, 640, 760],
  [94, 420, 470],
  [118, 700, 230],
  [140, 1180, 210],
  [160, 1450, 330],
  [176, 1290, 400],
  [190, CX + 40, 410],
];

const catmull = (p0: number, p1: number, p2: number, p3: number, t: number) =>
  0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t);

const orbAt = (f: number): [number, number] => {
  if (f <= 0) return [CX, CY];
  if (f >= KEYS[KEYS.length - 1][0]) return [KEYS[KEYS.length - 1][1], KEYS[KEYS.length - 1][2]];
  let i = 0;
  while (KEYS[i + 1][0] < f) i++;
  const k0 = KEYS[Math.max(0, i - 1)];
  const k1 = KEYS[i];
  const k2 = KEYS[i + 1];
  const k3 = KEYS[Math.min(KEYS.length - 1, i + 2)];
  const t = (f - k1[0]) / (k2[0] - k1[0]);
  return [catmull(k0[1], k1[1], k2[1], k3[1], t), catmull(k0[2], k1[2], k2[2], k3[2], t)];
};

const HEXES = Array.from({length: 7}, (_, i) => ({x: rnd(`ih${i}`, 120, 1800), y: rnd(`ihy${i}`, 100, 980), r: rnd(`ihr${i}`, 40, 130), depth: rnd(`ihd${i}`, 0.3, 1)}));
const CIRCUITS = Array.from({length: 12}, (_, i) => {
  const side = i % 4;
  const s = rnd(`ic${i}`, 0.1, 0.9);
  const start: [number, number] = side === 0 ? [0, s * 1080] : side === 1 ? [1920, s * 1080] : side === 2 ? [s * 1920, 0] : [s * 1920, 1080];
  const mid1: [number, number] = side < 2 ? [start[0] + (side === 0 ? 1 : -1) * rnd(`icm${i}`, 160, 420), start[1]] : [start[0], start[1] + (side === 2 ? 1 : -1) * rnd(`icm${i}`, 120, 300)];
  const mid2: [number, number] = side < 2 ? [mid1[0] + (side === 0 ? 1 : -1) * 80, mid1[1] + (s > 0.5 ? -80 : 80)] : [mid1[0] + (s > 0.5 ? -80 : 80), mid1[1] + (side === 2 ? 1 : -1) * 80];
  const end: [number, number] = side < 2 ? [mid2[0] + (side === 0 ? 1 : -1) * rnd(`ice${i}`, 80, 260), mid2[1]] : [mid2[0], mid2[1] + (side === 2 ? 1 : -1) * rnd(`ice${i}`, 60, 160)];
  return [start, mid1, mid2, end];
});
const SPARKS = Array.from({length: 46}, (_, i) => ({x: rnd(`is${i}`, 60, 1860), y: rnd(`isy${i}`, 60, 1020), r: rnd(`isr${i}`, 3, 10), t: rnd(`ist${i}`, 18, 90), depth: rnd(`isd${i}`, 0.3, 1.2)}));

const Word: React.FC<{w: string; f: number; at: number; gold?: boolean; size: number}> = ({w, f, at, gold, size}) => {
  const t = interpolate(f, [at, at + 22], [0, 1], {...clamp, easing: backOut});
  const shine = interpolate(f, [at + 14, at + 60], [130, -30], clamp);
  return (
    <span
      style={{
        display: 'inline-block',
        fontSize: size,
        fontWeight: 900,
        letterSpacing: -2,
        padding: '0 10px',
        backgroundImage: gold
          ? `linear-gradient(100deg, ${C.gold} 0%, ${C.gold} ${shine - 16}%, #FFFFFF ${shine}%, ${C.gold} ${shine + 16}%, ${C.goldDeep} 100%)`
          : `linear-gradient(100deg, ${C.white} 0%, ${C.white} ${shine - 16}%, #FFFFFF ${shine}%, #FFE3A3 ${shine + 8}%, ${C.white} ${shine + 18}%, ${C.white} 100%)`,
        WebkitBackgroundClip: 'text',
        backgroundClip: 'text',
        color: 'transparent',
        opacity: Math.min(1, t * 1.6),
        scale: `${1.5 - 0.5 * t}`,
        filter: `blur(${((1 - Math.min(1, t)) * 18).toFixed(1)}px) drop-shadow(0 0 ${gold ? 26 : 14}px rgba(255,196,92,${gold ? 0.55 : 0.3}))`,
      }}
    >
      {w}
    </span>
  );
};

export const Intro: React.FC<{body: number}> = ({body}) => {
  const f = useCurrentFrame();
  if (f > body) return null;

  const dark = interpolate(f, [0, 70], [0.85, 0], {...clamp, easing: easeInOut});
  const cam = interpolate(f, [0, 120], [1.7, 1], {...clamp, easing: easeOut});
  const deco = interpolate(f, [14, 70], [0, 1], clamp);
  const exit = interpolate(f, [body - 36, body - 14], [0, 1], {...clamp, easing: easeIn});
  const absorb = interpolate(f, [182, 196], [0, 1], clamp);
  const [ox, oy] = orbAt(f);
  const trail = Array.from({length: 26}, (_, i) => orbAt(f - i * 1.1));

  // gather back to centre for the hand-off to story 1
  const g0 = body - 30;
  const orbR = interpolate(f, [g0 + 4, body], [0, 10], {...clamp, easing: easeOut});

  return (
    <AbsoluteFill>
      {/* decorative world, cinematic pull-back */}
      <AbsoluteFill style={{scale: `${cam}`, opacity: deco * (1 - exit), filter: exit > 0 ? `blur(${exit * 12}px)` : undefined}}>
        <svg width={1920} height={1080}>
          {CIRCUITS.map((c, i) => {
            const t = interpolate(f, [20 + i * 4, 70 + i * 4], [0, 1], clamp);
            return (
              <g key={i} opacity={0.55}>
                <polyline points={c.map((p) => p.join(',')).join(' ')} fill="none" stroke={i % 3 ? '#3AB2E8' : C.turq} strokeWidth={2} pathLength={100} strokeDasharray={`${t * 100} 100`} />
                {t >= 1 ? <circle cx={c[3][0]} cy={c[3][1]} r={6} fill={C.turq} stroke={C.white} strokeWidth={1.5} /> : null}
              </g>
            );
          })}
          {HEXES.map((h, i) => {
            const t = interpolate(f, [24 + i * 6, 60 + i * 6], [0, 1], {...clamp, easing: easeOut});
            const pts = Array.from({length: 6}, (_, k) => {
              const a = (k / 6) * Math.PI * 2 + f / (90 + i * 10);
              return `${h.x + Math.cos(a) * h.r * t},${h.y + Math.sin(a) * h.r * t}`;
            }).join(' ');
            return <polygon key={i} points={pts} fill="rgba(7,93,135,0.08)" stroke={i % 2 ? C.gold : C.turq} strokeOpacity={0.4 * h.depth} strokeWidth={2} />;
          })}
          {/* abstract Hanukkah motifs: wireframe dreidels & candle flames */}
          {[
            {x: 300, y: 260, s: 0.9, r: -16},
            {x: 1640, y: 780, s: 1.1, r: 14},
            {x: 1580, y: 200, s: 0.6, r: 8},
          ].map((dd, i) => {
            const t = interpolate(f, [30 + i * 10, 70 + i * 10], [0, 1], {...clamp, easing: easeOut});
            return (
              <g key={i} transform={`translate(${dd.x} ${dd.y + Math.sin(f / 20 + i) * 12}) rotate(${dd.r + Math.sin(f / 30 + i) * 8}) scale(${dd.s * t})`} opacity={0.7}>
                <path d="M-8,-130 h16 v44 h-16 Z M-50,-86 H50 V20 L0,96 L-50,20 Z M0,-86 V96 M-50,20 H50" fill="none" stroke={C.gold} strokeWidth={3} strokeLinejoin="round" />
              </g>
            );
          })}
          {[
            {x: 240, y: 840},
            {x: 1730, y: 470},
            {x: 520, y: 140},
          ].map((p, i) => {
            const t = interpolate(f, [40 + i * 8, 70 + i * 8], [0, 1], clamp);
            return <Flame key={i} x={p.x} y={p.y} s={0.8 * t} f={f} seed={i} o={0.7 * t} />;
          })}
          {SPARKS.map((s, i) => {
            const t = interpolate(f, [s.t, s.t + 20], [0, 1], clamp);
            return <Spark key={i} x={s.x} y={s.y} r={s.r * t} o={t * (0.4 + 0.5 * Math.sin(f / 6 + i))} rot={f * 2 + i * 30} fill={i % 3 ? C.gold : C.white} />;
          })}
        </svg>
      </AbsoluteFill>

      {/* title block */}
      <AbsoluteFill
        style={{
          direction: 'rtl',
          fontFamily: FONT,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          paddingBottom: 40,
          scale: `${interpolate(f, [70, 200], [1.08, 1], clamp)}`,
          opacity: 1 - exit,
          filter: exit > 0 ? `blur(${exit * 16}px)` : undefined,
        }}
      >
        <div style={{lineHeight: 1.08, textAlign: 'center', filter: absorb > 0 ? `brightness(${1 + 0.6 * Math.sin(absorb * Math.PI)})` : undefined}}>
          <div>
            {copy.introTitle[0].split(' ').map((w, i) => (
              <Word key={i} w={w} f={f} at={74 + i * 6} size={138} />
            ))}
          </div>
          <div>
            {copy.introTitle[1].split(' ').map((w, i) => (
              <Word key={i} w={w} f={f} at={92 + i * 6} size={138} gold />
            ))}
          </div>
        </div>
        <div
          style={{
            marginTop: 34,
            display: 'flex',
            alignItems: 'center',
            gap: 26,
            fontSize: 42,
            fontWeight: 500,
            color: C.white,
            letterSpacing: 1,
            opacity: interpolate(f, [112, 132], [0, 1], clamp),
            translate: `0px ${interpolate(f, [112, 132], [20, 0], {...clamp, easing: easeOut})}px`,
          }}
        >
          <span style={{width: interpolate(f, [112, 140], [0, 120], clamp), height: 2, background: `linear-gradient(90deg, rgba(255,196,92,0), ${C.gold})`}} />
          {copy.introSub}
          <span style={{width: interpolate(f, [112, 140], [0, 120], clamp), height: 2, background: `linear-gradient(270deg, rgba(255,196,92,0), ${C.gold})`}} />
        </div>
        <div
          style={{
            marginTop: 46,
            fontSize: 56,
            fontWeight: 700,
            color: C.turq,
            textShadow: '0 0 24px rgba(0,185,155,0.5)',
            opacity: interpolate(f, [138, 156], [0, 1], clamp),
            letterSpacing: interpolate(f, [138, 170], [10, 0.5], {...clamp, easing: easeOut}),
          }}
        >
          {copy.introLine}
        </div>
      </AbsoluteFill>

      {/* opening darkness (matches the very last frame of the finale for a seamless loop) */}
      <AbsoluteFill style={{background: C.navyDeep, opacity: dark, pointerEvents: 'none'}} />
      {/* the light point with its trail */}
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        {f < 196
          ? trail.map((p, i) =>
              i === 0 ? null : (
                <line key={i} x1={trail[i - 1][0]} y1={trail[i - 1][1]} x2={p[0]} y2={p[1]} stroke={i < 4 ? C.white : C.gold} strokeWidth={Math.max(1, 12 - i * 0.45)} strokeLinecap="round" opacity={(1 - i / 26) * 0.85 * (1 - absorb)} />
              ),
            )
          : null}
        {f < 196 ? <SvgOrb x={ox} y={oy} r={10 + 2 * Math.sin(f / 4) * Math.min(1, f / 10)} o={1 - absorb} rot={f * 3} /> : null}
        {/* absorbed flash ring inside the letters */}
        {absorb > 0 && absorb < 1 ? <circle cx={CX} cy={410} r={60 + absorb * 600} fill="none" stroke={C.gold} strokeWidth={4 * (1 - absorb)} opacity={1 - absorb} /> : null}
        {/* particles of the title gathering into one point */}
        {f >= g0
          ? Array.from({length: 90}).map((_, i) => {
              const x0 = rnd(`ig${i}`, 380, 1540);
              const y0 = rnd(`igy${i}`, 300, 740);
              const st = g0 + rnd(`igs${i}`, 0, 10);
              const t = interpolate(f, [st, st + 18], [0, 1], {...clamp, easing: easeIn});
              if (t <= 0 || t >= 1) return null;
              return <circle key={i} cx={x0 + (CX - x0) * t} cy={y0 + (CY - y0) * t} r={rnd(`igr${i}`, 2, 5)} fill={i % 4 ? C.gold : C.turq} opacity={Math.min(1, (1 - t) * 3)} />;
            })
          : null}
        {orbR > 0 ? <SvgOrb x={CX} y={CY} r={orbR} rot={(f - body) * 3} /> : null}
      </svg>
    </AbsoluteFill>
  );
};
