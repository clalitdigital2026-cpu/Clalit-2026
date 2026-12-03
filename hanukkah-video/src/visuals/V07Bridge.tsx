import React from 'react';
import {interpolate} from 'remotion';
import {Bubble, Person, Spark} from '../components/shapes';
import {backOut, clamp, easeInOut, rnd} from '../lib/anim';
import {C} from '../theme';
import {svgProps, timeline, VisualProps} from './types';

const TOP = 400;
const Cliff: React.FC<{x0: number; x1: number}> = ({x0, x1}) => (
  <g>
    <polygon points={`${x0},${TOP} ${x1},${TOP} ${x1 - 40},${TOP + 60} ${x0 - 40},${TOP + 60}`} fill="url(#g-blue)" />
    <polygon points={`${x0},${TOP} ${x1},${TOP} ${x1 - 40},${TOP + 60} ${x0 - 40},${TOP + 60}`} fill="url(#g-glass)" stroke="url(#g-glass-stroke)" strokeWidth={2} />
    <polygon points={`${x0 - 40},${TOP + 60} ${x1 - 40},${TOP + 60} ${x1 - 80},660 ${x0 - 20},660`} fill="#062744" />
    <polygon points={`${x1},${TOP} ${x1 - 40},${TOP + 60} ${x1 - 80},660 ${x1 - 30},660`} fill="#04182C" />
  </g>
);

/** a figure facing a gap; two colleagues join, advise and build a bridge of light */
export const V07Bridge: React.FC<VisualProps> = ({f, d}) => {
  const {P} = timeline(f, d);
  const scene = P(0, 0.12);
  const join = P(0.12, 0.34, easeInOut);
  const talk = P(0.3, 0.42, backOut);
  const build = P(0.4, 0.68, (t) => t);
  const cross = P(0.68, 0.92, easeInOut);
  const heroX = interpolate(cross, [0, 1], [1010, 400]);
  const heroY = TOP + 40 - (cross > 0 && cross < 1 ? 6 * Math.abs(Math.sin(cross * 20)) : 0);
  const helper1 = interpolate(join, [0, 1], [1560, 1130]);
  const helper2 = interpolate(join, [0, 1], [1660, 1250]);
  const planks = 9;

  return (
    <svg {...svgProps(1500, 660)}>
      {/* the gap: deep mist */}
      <rect x={540} y={TOP + 20} width={420} height={240} fill="#010812" opacity={0.85 * scene} />
      {Array.from({length: 14}).map((_, i) => (
        <circle key={i} cx={560 + rnd(`m7${i}`, 0, 380)} cy={600 - ((f * rnd(`m7s${i}`, 0.3, 0.9) + rnd(`m7y${i}`, 0, 200)) % 200)} r={rnd(`m7r${i}`, 2, 5)} fill={C.turq} opacity={0.35 * scene} />
      ))}
      <g opacity={scene}>
        <Cliff x0={60} x1={560} />
        <Cliff x0={960} x1={1470} />
      </g>
      {/* bridge of light planks (built right to left) */}
      {Array.from({length: planks}).map((_, i) => {
        const t = interpolate(build, [i / planks, (i + 1) / planks], [0, 1], clamp);
        const x = 960 - (i + 1) * (420 / planks);
        return (
          <g key={i} opacity={t} transform={`translate(0 ${(1 - t) * -80})`}>
            <polygon points={`${x + 4},${TOP} ${x + 420 / planks - 4},${TOP} ${x + 420 / planks - 18},${TOP + 34} ${x - 10},${TOP + 34}`} fill="url(#g-gold)" />
            <polygon points={`${x - 10},${TOP + 34} ${x + 420 / planks - 18},${TOP + 34} ${x + 420 / planks - 18},${TOP + 46} ${x - 10},${TOP + 46}`} fill="#9A5F17" />
          </g>
        );
      })}
      {build > 0 ? <ellipse cx={750} cy={TOP + 20} rx={260 * build} ry={60} fill="url(#g-halo)" opacity={build} /> : null}
      {/* rails of light */}
      <path d={`M960,${TOP - 60} Q750,${TOP - 110} 540,${TOP - 60}`} stroke={C.gold} strokeWidth={3} fill="none" strokeDasharray={`${build * 460} 460`} opacity={0.7} />

      {/* helpers */}
      <Person x={helper1} y={TOP + 40} s={1.15} tone="blue" pose={talk > 0.5 && build < 1 ? 'reach-l' : 'walk'} step={join < 1 ? f / 3 : 0} />
      <Person x={helper2} y={TOP + 40} s={1.15} tone="turq" pose={talk > 0.5 && build < 1 ? 'present' : 'walk'} step={join < 1 ? f / 3 + 1 : 0} />
      <Bubble x={helper1 - 120} y={110} w={170} h={74} s={talk} o={talk * (1 - cross)} tone="glass" tail="r" />
      <Bubble x={helper2 - 40} y={60} w={170} h={74} s={talk} o={talk * (1 - cross)} tone="gold" tail="l" />
      {/* hero */}
      <Person x={heroX} y={heroY} s={1.15} tone="gold" pose={cross >= 1 ? 'up' : cross > 0 ? 'walk' : 'stand'} step={cross * 40} flip glow={cross >= 1} />
      {cross >= 0.98
        ? Array.from({length: 12}).map((_, i) => {
            const a = (i / 12) * Math.PI * 2;
            return <Spark key={i} x={400 + Math.cos(a + f / 20) * 140} y={TOP - 120 + Math.sin(a + f / 20) * 100} r={7} rot={f * 3} />;
          })
        : null}
    </svg>
  );
};
