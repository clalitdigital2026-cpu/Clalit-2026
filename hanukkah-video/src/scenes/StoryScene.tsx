import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {Story, LayoutKey} from '../data/stories';
import {StoryText} from '../components/StoryText';
import {SvgOrb} from '../components/shapes';
import {clamp, easeIn, easeInOut, easeOut, qbez, rnd} from '../lib/anim';
import {ORB_IN, OUTRO} from '../timeline';
import {VISUALS} from '../visuals';
import {C} from '../theme';

type Box = {x: number; y: number; w: number; h: number};

export const VISUAL_BOX: Record<LayoutKey, Box> = {
  right: {x: 30, y: 70, w: 960, h: 940},
  left: {x: 930, y: 70, w: 960, h: 940},
  bottom: {x: 210, y: 20, w: 1500, h: 640},
  top: {x: 210, y: 400, w: 1500, h: 660},
  card: {x: 30, y: 40, w: 1160, h: 1000},
};

const CX = 960;
const CY = 540;

/** golden orb arriving from the centre of the screen and bursting into the illustration */
const OrbArrival: React.FC<{f: number; target: [number, number]; seed: number}> = ({f, target, seed}) => {
  if (f > ORB_IN + 26) return null;
  const fly = interpolate(f, [0, ORB_IN], [0, 1], {...clamp, easing: easeInOut});
  const ctrl: [number, number] = [(CX + target[0]) / 2 + (seed % 2 ? 160 : -160), Math.min(CY, target[1]) - 220];
  const pos = qbez([CX, CY], ctrl, target, fly);
  const trail = Array.from({length: 12}, (_, i) => {
    const t = interpolate(f - i * 1.2, [0, ORB_IN], [0, 1], {...clamp, easing: easeInOut});
    return qbez([CX, CY], ctrl, target, t);
  });
  const burst = interpolate(f, [ORB_IN - 2, ORB_IN + 24], [0, 1], {...clamp, easing: easeOut});
  const orbO = interpolate(f, [ORB_IN, ORB_IN + 10], [1, 0], clamp);
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
      {fly > 0 && fly < 1
        ? trail.map((p, i) =>
            i === 0 ? null : (
              <line key={i} x1={trail[i - 1][0]} y1={trail[i - 1][1]} x2={p[0]} y2={p[1]} stroke={C.gold} strokeWidth={10 - i * 0.7} strokeLinecap="round" opacity={(1 - i / 12) * 0.8} />
            ),
          )
        : null}
      <SvgOrb x={pos[0]} y={pos[1]} r={10 + 3 * Math.sin((f / ORB_IN) * Math.PI)} o={orbO} rot={f * 3} />
      {burst > 0 && burst < 1 ? (
        <g transform={`translate(${target[0]} ${target[1]})`}>
          <circle r={40 + burst * 420} fill="none" stroke={C.gold} strokeWidth={6 * (1 - burst)} opacity={1 - burst} />
          <circle r={20 + burst * 260} fill="none" stroke={C.white} strokeWidth={3 * (1 - burst)} opacity={0.8 * (1 - burst)} />
          {Array.from({length: 18}).map((_, i) => {
            const a = (i / 18) * Math.PI * 2 + seed;
            const r1 = 30 + burst * rnd(`br${seed}${i}`, 200, 380);
            const r0 = r1 * 0.75;
            return (
              <line
                key={i}
                x1={Math.cos(a) * r0}
                y1={Math.sin(a) * r0}
                x2={Math.cos(a) * r1}
                y2={Math.sin(a) * r1}
                stroke={i % 3 ? C.gold : C.turq}
                strokeWidth={3}
                strokeLinecap="round"
                opacity={1 - burst}
              />
            );
          })}
        </g>
      ) : null}
    </svg>
  );
};

/** At the end of each story the illustration dissolves into light particles that converge into one orb */
const Gather: React.FC<{f: number; d: number; box: Box; seed: number}> = ({f, d, box, seed}) => {
  const s = d - OUTRO;
  if (f < s) return null;
  const N = 80;
  const orbR = interpolate(f, [s + 6, d], [0, 10], {...clamp, easing: easeOut});
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
      {Array.from({length: N}).map((_, i) => {
        const x0 = box.x + box.w * (0.1 + 0.8 * rnd(`gx${seed}${i}`));
        const y0 = box.y + box.h * (0.1 + 0.8 * rnd(`gy${seed}${i}`));
        const st = s + rnd(`gs${seed}${i}`, 0, 10);
        const t = interpolate(f, [st, st + 18], [0, 1], {...clamp, easing: easeIn});
        const tp = interpolate(f - 2, [st, st + 18], [0, 1], {...clamp, easing: easeIn});
        if (t <= 0 || t >= 1) return null;
        const swirl = (1 - t) * 0.9;
        const rot = (p: [number, number], k: number): [number, number] => {
          const dx = p[0] - CX;
          const dy = p[1] - CY;
          const a = k * swirl;
          return [CX + dx * Math.cos(a) - dy * Math.sin(a), CY + dx * Math.sin(a) + dy * Math.cos(a)];
        };
        const p = rot([x0 + (CX - x0) * t, y0 + (CY - y0) * t], 1);
        const pp = rot([x0 + (CX - x0) * tp, y0 + (CY - y0) * tp], 1);
        const col = i % 4 === 0 ? C.turq : i % 3 === 0 ? C.white : C.gold;
        return (
          <g key={i} opacity={Math.min(1, (1 - t) * 3, t * 6)}>
            <line x1={pp[0]} y1={pp[1]} x2={p[0]} y2={p[1]} stroke={col} strokeWidth={3} strokeLinecap="round" opacity={0.7} />
            <circle cx={p[0]} cy={p[1]} r={rnd(`gr${seed}${i}`, 2, 5)} fill={col} />
          </g>
        );
      })}
      {orbR > 0 ? <SvgOrb x={CX} y={CY} r={orbR + Math.sin(f / 2.5) * 1.2 * ((d - f) / OUTRO)} rot={(f - d) * 3} /> : null}
    </svg>
  );
};

export const StoryScene: React.FC<{story: Story; index: number; lead: number; body: number}> = ({story, index, lead, body}) => {
  const f = useCurrentFrame() - lead;
  const d = body;
  if (f < 0 || f > d) return null;
  const box = VISUAL_BOX[story.layout];
  const Visual = VISUALS[story.visual] ?? VISUALS.generic;
  const target: [number, number] = [box.x + box.w / 2, box.y + box.h / 2];

  // cinematic camera: 3D swing-in, slow push and drift, then implode
  const dir = story.layout === 'left' ? -1 : story.layout === 'right' ? 1 : index % 2 ? 1 : -1;
  const enter = interpolate(f, [ORB_IN - 6, ORB_IN + 70], [0, 1], {...clamp, easing: easeOut});
  const push = interpolate(f, [ORB_IN, d - OUTRO], [0, 1], clamp);
  const exit = interpolate(f, [d - OUTRO, d - OUTRO + 20], [0, 1], {...clamp, easing: easeIn});
  const slow = story.gentle ? 0.6 : 1;

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{perspective: 1600, perspectiveOrigin: `${target[0]}px ${target[1]}px`}}>
        <div
          style={{
            position: 'absolute',
            left: box.x,
            top: box.y,
            width: box.w,
            height: box.h,
            opacity: interpolate(f, [ORB_IN - 6, ORB_IN + 10], [0, 1], clamp) * (1 - exit),
            transform: `rotateY(${(dir * 16 * (1 - enter)).toFixed(2)}deg) rotateX(${(6 * (1 - enter)).toFixed(2)}deg)`,
            scale: `${(0.86 + 0.14 * enter + 0.05 * push * slow) * (1 - 0.25 * exit)}`,
            translate: `${(dir * -14 * push).toFixed(1)}px ${(-8 * push).toFixed(1)}px`,
            filter: exit > 0 ? `blur(${(exit * 14).toFixed(1)}px) brightness(${1 + exit * 1.2})` : undefined,
          }}
        >
          <Visual f={f} d={d} />
        </div>
      </AbsoluteFill>
      <StoryText story={story} f={f} d={d} layout={story.layout} startAt={ORB_IN + 2} />
      <OrbArrival f={f} target={target} seed={index} />
      <Gather f={f} d={d} box={box} seed={index} />
    </AbsoluteFill>
  );
};
