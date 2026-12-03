import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {copy, stories} from '../data/stories';
import {Flame, Spark, SvgOrb} from '../components/shapes';
import {backOut, clamp, easeIn, easeInOut, easeOut, qbez, rnd} from '../lib/anim';
import {C, FONT} from '../theme';

const CX = 960;
const CY = 540;

// ---------- hanukkiah geometry ----------
const ARM_DX = 92;
const CUP_Y = 470;
const SHAMASH_Y = 392;
const CANDLE_H = 66;
/** 9 flame positions: 8 branches right-to-left, then the shamash (centre) */
const FLAMES: [number, number][] = [
  ...[4, 3, 2, 1].map((k) => [CX + k * ARM_DX, CUP_Y - CANDLE_H] as [number, number]),
  ...[1, 2, 3, 4].map((k) => [CX - k * ARM_DX, CUP_Y - CANDLE_H] as [number, number]),
  [CX, SHAMASH_Y - CANDLE_H],
];
const CUPS: [number, number][] = [...FLAMES.slice(0, 8).map(([x]) => [x, CUP_Y] as [number, number]), [CX, SHAMASH_Y]];
const BASE_PTS: [number, number][] = [
  [CX, 760],
  [CX - 150, 768],
  [CX + 150, 768],
  [CX, 640],
  [CX - 200, 560],
  [CX + 200, 560],
];

/** constellation positions for the 15 lights */
const STAR_POS: [number, number][] = stories.map((_, i) => {
  const a = (i / stories.length) * Math.PI * 2 - Math.PI / 2 + 0.2;
  return [CX + Math.cos(a) * (700 + rnd(`fj${i}`, -60, 60)), CY + 10 + Math.sin(a) * (350 + rnd(`fjy${i}`, -40, 40))];
});

const Hanukkiah: React.FC<{draw: number; f: number; lit: number[]; glow: number}> = ({draw, f, lit, glow}) => {
  const arm = (k: number) => `M${CX - k * ARM_DX},${CUP_Y} A${k * ARM_DX},${k * 62} 0 0 0 ${CX + k * ARM_DX},${CUP_Y}`;
  return (
    <g>
      {/* floor reflection */}
      <ellipse cx={CX} cy={790} rx={520} ry={90} fill="url(#g-halo)" opacity={(0.35 + 0.5 * glow) * draw} />
      {/* base */}
      <g opacity={draw}>
        <ellipse cx={CX} cy={778} rx={210} ry={40} fill="#7A4310" />
        <rect x={CX - 210} y={752} width={420} height={26} fill="#9A5F17" />
        <ellipse cx={CX} cy={752} rx={210} ry={40} fill="url(#g-gold)" />
        <ellipse cx={CX} cy={752} rx={150} ry={26} fill="none" stroke="#FFF4DA" strokeOpacity={0.6} strokeWidth={2} />
      </g>
      {/* stem */}
      <line x1={CX + 4} y1={752} x2={CX + 4} y2={SHAMASH_Y} stroke="#9A5F17" strokeWidth={22} strokeLinecap="round" pathLength={100} strokeDasharray={`${draw * 100} 100`} />
      <line x1={CX} y1={752} x2={CX} y2={SHAMASH_Y} stroke="#F2B24E" strokeWidth={18} strokeLinecap="round" pathLength={100} strokeDasharray={`${draw * 100} 100`} />
      <line x1={CX - 4} y1={752} x2={CX - 4} y2={SHAMASH_Y} stroke="#FFF4DA" strokeWidth={3} strokeLinecap="round" opacity={0.7} pathLength={100} strokeDasharray={`${draw * 100} 100`} />
      {/* arms */}
      {[4, 3, 2, 1].map((k) => (
        <g key={k}>
          <path d={arm(k)} fill="none" stroke="#9A5F17" strokeWidth={18} transform="translate(3 5)" pathLength={100} strokeDasharray={`${draw * 100} 100`} />
          <path d={arm(k)} fill="none" stroke="url(#g-gold)" strokeWidth={15} pathLength={100} strokeDasharray={`${draw * 100} 100`} />
          <path d={arm(k)} fill="none" stroke="#FFF4DA" strokeWidth={3} transform="translate(-2 -4)" opacity={0.6} pathLength={100} strokeDasharray={`${draw * 100} 100`} />
        </g>
      ))}
      {/* cups & glass candles */}
      {CUPS.map(([x, y], i) => {
        const t = interpolate(draw, [0.5 + (i % 8) * 0.04, 0.8 + (i % 8) * 0.04], [0, 1], clamp);
        return (
          <g key={i} opacity={t}>
            <path d={`M${x - 30},${y - 14} L${x + 30},${y - 14} L${x + 18},${y + 8} L${x - 18},${y + 8} Z`} fill="url(#g-gold)" />
            <ellipse cx={x} cy={y - 14} rx={30} ry={8} fill="#FFE3A3" />
            <rect x={x - 13} y={y - 14 - CANDLE_H} width={26} height={CANDLE_H} rx={8} fill="rgba(255,244,218,0.18)" stroke="rgba(255,244,218,0.55)" strokeWidth={2} />
            <rect x={x - 13} y={y - 14 - CANDLE_H} width={26} height={CANDLE_H} rx={8} fill="url(#g-gold)" opacity={0.25 + 0.35 * lit[i]} />
            <line x1={x} y1={y - 14 - CANDLE_H} x2={x} y2={y - 4 - CANDLE_H} stroke={C.white} strokeWidth={3} />
          </g>
        );
      })}
      {/* flames */}
      {FLAMES.map(([x, y], i) => (
        <Flame key={i} x={x} y={y - 14} s={(i === 8 ? 1.05 : 0.9) * lit[i]} f={f} seed={i * 1.7} o={lit[i]} />
      ))}
    </g>
  );
};

const BigWord: React.FC<{w: string; f: number; at: number; dock: [number, number]; idx: number}> = ({w, f, at, dock, idx}) => {
  const tin = interpolate(f, [at, at + 16], [0, 1], {...clamp, easing: backOut});
  const tdock = interpolate(f, [at + 24, at + 40], [0, 1], {...clamp, easing: easeInOut});
  const x = CX + (dock[0] - CX) * tdock;
  const y = CY + (dock[1] - CY) * tdock;
  const size = 150 - 108 * tdock;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        translate: '-50% -50%',
        fontFamily: FONT,
        direction: 'rtl',
        whiteSpace: 'nowrap',
        fontWeight: 900,
        fontSize: size,
        color: idx % 2 ? C.gold : C.white,
        textShadow: `0 0 ${30 - 20 * tdock}px rgba(255,196,92,0.6)`,
        opacity: Math.min(1, tin * 1.5),
        scale: `${1.3 - 0.3 * Math.min(1, tin)}`,
        filter: tin < 1 ? `blur(${((1 - tin) * 14).toFixed(1)}px)` : undefined,
        letterSpacing: -1,
      }}
    >
      {w}
    </div>
  );
};

export const Finale: React.FC<{lead: number; body: number}> = ({lead, body}) => {
  const f = useCurrentFrame() - lead;
  if (f < 0) return null;

  // phase timings (local frames)
  const SPLIT = [0, 34];
  const WORDS0 = 44;
  const WORD_GAP = 34;
  const FORM = [262, 330];
  const LIGHT0 = 312;
  const HEAD = 360;
  const GREET = 440;
  const PUSH = [body - 58, body - 16];
  const END = [body - 20, body - 1];

  const split = interpolate(f, SPLIT, [0, 1], {...clamp, easing: easeOut});
  const form = interpolate(f, FORM, [0, 1], {...clamp, easing: easeInOut});
  const draw = interpolate(f, [FORM[0] + 20, FORM[1] + 10], [0, 1], {...clamp, easing: easeInOut});
  const lit = FLAMES.map((_, i) => interpolate(f, [LIGHT0 + i * 5, LIGHT0 + i * 5 + 12], [0, 1], {...clamp, easing: easeOut}));
  const allLit = interpolate(f, [LIGHT0 + 40, LIGHT0 + 70], [0, 1], clamp);
  const wordsDocked = interpolate(f, [GREET - 20, GREET], [1, 0], clamp);
  const push = interpolate(f, PUSH, [0, 1], {...clamp, easing: easeIn});
  const zoom = 1 + push * push * 40;
  const endT = interpolate(f, END, [0, 1], {...clamp, easing: easeInOut});
  const flameFocus: [number, number] = [CX, FLAMES[8][1] - 40];

  const docks = copy.finaleWords.map((_, i) => [CX + (2.5 - i) * 230, 112] as [number, number]);

  return (
    <AbsoluteFill>
      {/* everything that the camera pushes into */}
      <AbsoluteFill
        style={{
          transformOrigin: `${flameFocus[0]}px ${flameFocus[1]}px`,
          transform: `translate(0px, ${(CY - flameFocus[1]) * push}px) scale(${zoom})`,
          opacity: 1 - endT,
        }}
      >
        {/* 3D hanukkiah */}
        <AbsoluteFill style={{perspective: 1400}}>
          <AbsoluteFill style={{transform: `rotateY(${(Math.sin(f / 70) * 7 * (1 - push)).toFixed(2)}deg) rotateX(${(4 - 4 * form).toFixed(2)}deg)`, transformOrigin: '960px 600px'}}>
            {draw > 0 ? (
              <svg width={1920} height={1080}>
                <Hanukkiah draw={draw} f={f} lit={lit} glow={allLit} />
              </svg>
            ) : null}
          </AbsoluteFill>
        </AbsoluteFill>

        {/* the 15 lights */}
        <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
          {/* constellation threads */}
          {STAR_POS.map((p, i) => {
            const q = STAR_POS[(i + 1) % STAR_POS.length];
            const t = interpolate(f, [WORDS0 + i * 8, WORDS0 + 30 + i * 8], [0, 1], clamp) * (1 - form);
            return <line key={`c${i}`} x1={p[0]} y1={p[1]} x2={p[0] + (q[0] - p[0]) * t} y2={p[1] + (q[1] - p[1]) * t} stroke={C.gold} strokeOpacity={0.3} strokeWidth={2} />;
          })}
          {stories.map((s, i) => {
            const drift: [number, number] = [Math.sin(f / 40 + i) * 14, Math.cos(f / 50 + i * 2) * 10];
            const star: [number, number] = [STAR_POS[i][0] + drift[0], STAR_POS[i][1] + drift[1]];
            const target = i < 9 ? FLAMES[i] : BASE_PTS[i - 9];
            const ti = interpolate(form, [(i % 9) * 0.04, 0.6 + (i % 9) * 0.04], [0, 1], {...clamp, easing: easeInOut});
            const p0 = qbez([CX, CY], [CX + (star[0] - CX) * 0.4, star[1] - 160], star, split);
            const pos = ti > 0 ? qbez(star, [(star[0] + target[0]) / 2, Math.min(star[1], target[1]) - 200], target, ti) : p0;
            const isFlame = i < 9;
            const o = isFlame ? (ti >= 1 ? 1 - lit[i] : 1) : 1 - interpolate(ti, [0.75, 1], [0, 1], clamp);
            if (o <= 0.01) return null;
            const label = interpolate(f, [SPLIT[1], SPLIT[1] + 20], [0, 1], clamp) * (1 - interpolate(form, [0, 0.2], [0, 1], clamp));
            return (
              <g key={i}>
                <SvgOrb x={pos[0]} y={pos[1]} r={split < 1 ? 6 + 4 * split : 9 + Math.sin(f / 6 + i) * 1.5} o={o} rot={f * 2 + i * 10} flare={0.7} />
                {label > 0 ? (
                  <text x={pos[0]} y={pos[1] + 54} textAnchor="middle" direction="rtl" fontFamily="HeeboHe" fontWeight={600} fontSize={30} fill={C.white} opacity={label * 0.85}>
                    {s.name.split(' ')[0]}
                  </text>
                ) : null}
              </g>
            );
          })}
          {/* sparkle field when the hanukkiah is complete */}
          {allLit > 0
            ? Array.from({length: 40}).map((_, i) => (
                <Spark key={i} x={rnd(`fs${i}`, 200, 1720)} y={rnd(`fsy${i}`, 160, 820) - ((f * 0.5 + i * 37) % 80)} r={rnd(`fsr${i}`, 3, 8)} o={allLit * (0.3 + 0.5 * Math.sin(f / 7 + i))} rot={f * 2} fill={i % 3 ? C.gold : C.white} />
              ))
            : null}
        </svg>

        {/* value words: centre stage, then docked as a row at the top */}
        <AbsoluteFill style={{opacity: wordsDocked}}>
          {copy.finaleWords.map((w, i) => (
            <BigWord key={i} w={w} f={f} at={WORDS0 + i * WORD_GAP} dock={docks[i]} idx={i} />
          ))}
        </AbsoluteFill>

        {/* closing typography */}
        <AbsoluteFill style={{direction: 'rtl', fontFamily: FONT, textAlign: 'center'}}>
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 850,
              fontSize: 68,
              fontWeight: 800,
              color: C.white,
              textShadow: '0 4px 30px rgba(0,0,0,0.5)',
              opacity: interpolate(f, [HEAD, HEAD + 20, GREET - 14, GREET], [0, 1, 1, 0], clamp),
              translate: `0px ${interpolate(f, [HEAD, HEAD + 26], [30, 0], {...clamp, easing: easeOut}) - interpolate(f, [GREET - 14, GREET], [0, 30], clamp)}px`,
              letterSpacing: interpolate(f, [HEAD, HEAD + 40], [6, 0], {...clamp, easing: easeOut}),
            }}
          >
            {copy.finaleHeadline.split(' ').map((w, i) => (
              <span key={i} style={{display: 'inline-block', margin: '0 9px', opacity: interpolate(f, [HEAD + i * 3, HEAD + i * 3 + 14], [0, 1], clamp), color: w.startsWith('באנשים') || w.startsWith('האור') ? C.gold : undefined}}>
                {w}
              </span>
            ))}
          </div>
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 820,
              fontSize: 120,
              fontWeight: 900,
              lineHeight: 1,
              backgroundImage: `linear-gradient(180deg, #FFF4DA, ${C.gold} 55%, ${C.goldDeep})`,
              WebkitBackgroundClip: 'text',
              backgroundClip: 'text',
              color: 'transparent',
              filter: 'drop-shadow(0 0 26px rgba(255,196,92,0.5))',
              opacity: interpolate(f, [GREET, GREET + 16], [0, 1], clamp),
              scale: `${interpolate(f, [GREET, GREET + 22], [0.7, 1], {...clamp, easing: backOut})}`,
            }}
          >
            {copy.finaleGreeting}
          </div>
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 960,
              fontSize: 42,
              fontWeight: 500,
              color: C.white,
              letterSpacing: 1,
              opacity: interpolate(f, [GREET + 14, GREET + 30], [0, 1], clamp),
            }}
          >
            {copy.finaleSign}
          </div>
          {/* official Clalit logo on a warm glass plate */}
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: 70,
              translate: `-50% ${interpolate(f, [GREET + 8, GREET + 30], [-30, 0], {...clamp, easing: easeOut})}px`,
              opacity: interpolate(f, [GREET + 8, GREET + 28], [0, 1], clamp),
              padding: '18px 44px',
              borderRadius: 26,
              background: 'linear-gradient(160deg, rgba(255,250,238,0.97), rgba(255,244,218,0.9))',
              boxShadow: '0 20px 60px rgba(0,0,0,0.4), 0 0 40px rgba(255,196,92,0.35)',
            }}
          >
            <Img src={staticFile('brand/clalit-logo.png')} style={{width: 300, display: 'block'}} />
          </div>
        </AbsoluteFill>
      </AbsoluteFill>

      {/* the flame light swallows the frame, then contracts into the tiny point of the opening */}
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        <circle cx={CX} cy={CY} r={interpolate(f, [PUSH[0] + 20, PUSH[1], END[1]], [0, 1700, 0], {...clamp, easing: easeInOut})} fill="url(#g-halo)" opacity={interpolate(f, [PUSH[0] + 20, PUSH[1]], [0, 1], clamp)} />
      </svg>
      <AbsoluteFill style={{background: C.navyDeep, opacity: 0.85 * endT, pointerEvents: 'none'}} />
      {endT > 0 ? (
        <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
          <SvgOrb x={CX} y={CY} r={10} rot={(f - body) * 3} o={endT} />
        </svg>
      ) : null}
      {/* split: the incoming orb at the very start */}
      {split < 1 ? (
        <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
          <SvgOrb x={CX} y={CY} r={10 * (1 - split)} o={1 - split} rot={f * 3} />
        </svg>
      ) : null}
    </AbsoluteFill>
  );
};
