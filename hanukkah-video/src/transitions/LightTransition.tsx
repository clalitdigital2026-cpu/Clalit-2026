import React from 'react';
import {AbsoluteFill, interpolate} from 'remotion';
import type {TransitionPresentation, TransitionPresentationComponentProps} from '@remotion/transitions';
import {TransitionKey} from '../data/stories';
import {HEART, SvgOrb, sparkPath} from '../components/shapes';
import {clamp, easeIn, easeInOut, easeOut, rnd} from '../lib/anim';
import {C, FONT} from '../theme';

type Props = {kind: TransitionKey; word?: string};

const CX = 960;
const CY = 540;

/** bell curve 0 -> 1 -> 0 */
const bell = (p: number, a = 0, b = 1) => {
  const t = interpolate(p, [a, b], [0, 1], clamp);
  return Math.sin(t * Math.PI);
};

const Effect: React.FC<{kind: TransitionKey; p: number; word?: string}> = ({kind, p, word}) => {
  const orb = (r = 10, o = 1, x = CX, y = CY, rot = p * 90) => <SvgOrb x={x} y={y} r={r} o={o} rot={rot} />;
  const b = bell(p);

  switch (kind) {
    case 'morph-spark': {
      const heartT = interpolate(p, [0, 0.35, 0.55], [0, 1, 0], {...clamp, easing: easeInOut});
      const sparkT = interpolate(p, [0.45, 0.7, 1], [0, 1, 0.12], {...clamp, easing: easeInOut});
      return (
        <svg width={1920} height={1080}>
          <circle cx={CX} cy={CY} r={300 * b} fill="url(#g-halo)" />
          <g transform={`translate(${CX} ${CY}) scale(${heartT * 3.2}) rotate(${(1 - heartT) * -30})`} opacity={heartT}>
            <path d={HEART} fill="url(#g-gold)" filter="url(#f-glow)" />
          </g>
          <g transform={`translate(${CX} ${CY}) rotate(${p * 180})`} opacity={Math.min(1, sparkT * 2)}>
            <path d={sparkPath(220 * sparkT, 0.12)} fill="#FFF4DA" filter="url(#f-glow)" />
          </g>
          {Array.from({length: 24}).map((_, i) => {
            const a = (i / 24) * Math.PI * 2;
            const r = 80 + b * 340;
            return <circle key={i} cx={CX + Math.cos(a + p * 2) * r} cy={CY + Math.sin(a + p * 2) * r} r={4} fill={i % 2 ? C.gold : C.white} opacity={b * 0.8} />;
          })}
          {orb(10 + 6 * b)}
        </svg>
      );
    }
    case 'spot-drop': {
      const rise = interpolate(p, [0, 0.35], [0, 1], {...clamp, easing: easeInOut});
      const fall = interpolate(p, [0.65, 1], [0, 1], {...clamp, easing: easeInOut});
      const y = CY - 430 * rise + 430 * fall;
      const cone = bell(p, 0.25, 0.85);
      return (
        <svg width={1920} height={1080}>
          <polygon points={`${CX - 30},${y} ${CX + 30},${y} ${CX + 120 + 700 * cone},1080 ${CX - 120 - 700 * cone},1080`} fill="url(#g-beam)" opacity={cone * 0.85} />
          <ellipse cx={CX} cy={1010} rx={150 + 650 * cone} ry={40 + 70 * cone} fill="url(#g-halo)" opacity={cone} />
          {orb(10 + 14 * cone, 1, CX, y)}
        </svg>
      );
    }
    case 'dreidel': {
      const grow = bell(p);
      const spin = p * 5;
      const letters = ['נ', 'ג', 'ה', 'פ'];
      const faces = letters.map((l, i) => {
        const a = (spin + i / 4) * Math.PI * 2;
        return {l, x: Math.sin(a), z: Math.cos(a), i};
      });
      const W = 150;
      return (
        <AbsoluteFill>
          <svg width={1920} height={1080} style={{position: 'absolute'}}>
            <circle cx={CX} cy={CY} r={520 * grow} fill="url(#g-halo)" opacity={0.9} />
          </svg>
          <div style={{position: 'absolute', left: CX, top: CY, scale: `${0.05 + grow * 1.15}`, rotate: `${Math.sin(p * Math.PI * 4) * 12 * grow}deg`}}>
            {/* body faces */}
            {faces
              .sort((a, b2) => a.z - b2.z)
              .map((fc) => {
                if (fc.z < -0.15) return null;
                const w = W * 2 * Math.max(0.02, fc.z);
                const x = fc.x * W;
                const light = 0.55 + 0.45 * fc.z;
                return (
                  <React.Fragment key={fc.i}>
                    <div
                      style={{
                        position: 'absolute',
                        left: x - w / 2,
                        top: -150,
                        width: w,
                        height: 230,
                        background: `linear-gradient(180deg, rgba(255,233,181,${light}), rgba(232,150,46,${light}))`,
                        borderLeft: '2px solid rgba(255,244,218,0.6)',
                        borderRight: '2px solid rgba(255,244,218,0.6)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        overflow: 'hidden',
                      }}
                    >
                      <span style={{fontFamily: FONT, fontWeight: 900, fontSize: 150, color: C.navy, opacity: 0.85, scale: `${Math.max(0.02, fc.z)} 1`}}>{fc.l}</span>
                    </div>
                  </React.Fragment>
                );
              })}
            <svg width={400} height={600} style={{position: 'absolute', left: -200, top: -300, overflow: 'visible'}}>
              <rect x={184} y={36} width={32} height={120} rx={12} fill="url(#g-gold)" />
              <polygon points="50,380 350,380 200,560" fill="url(#g-gold)" />
              <polygon points={`${200 + 150 * Math.sin(spin * Math.PI * 2)},380 350,380 200,560`} fill="#B8731F" opacity={0.6} />
            </svg>
          </div>
          <svg width={1920} height={1080} style={{position: 'absolute'}}>
            {orb(10, 1 - grow * 0.6)}
          </svg>
        </AbsoluteFill>
      );
    }
    case 'light-wave': {
      const x = interpolate(p, [0, 1], [2300, -400], {easing: easeInOut});
      return (
        <svg width={1920} height={1080}>
          <defs>
            <linearGradient id="t-wave" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#FFC45C" stopOpacity="0" />
              <stop offset="0.45" stopColor="#FFC45C" stopOpacity="0.55" />
              <stop offset="0.5" stopColor="#FFF4DA" stopOpacity="0.95" />
              <stop offset="0.55" stopColor="#00B99B" stopOpacity="0.45" />
              <stop offset="1" stopColor="#00B99B" stopOpacity="0" />
            </linearGradient>
          </defs>
          <g transform={`translate(${x} 0) skewX(-14)`}>
            <rect x={-260} y={-100} width={520} height={1300} fill="url(#t-wave)" opacity={0.9} />
          </g>
          {Array.from({length: 22}).map((_, i) => {
            const yy = rnd(`lw${i}`, 60, 1020);
            const len = rnd(`lwl${i}`, 200, 700);
            const xx = x + rnd(`lwx${i}`, -100, 300);
            return <line key={i} x1={xx} y1={yy} x2={xx + len} y2={yy} stroke={i % 3 ? C.gold : C.turq} strokeWidth={rnd(`lww${i}`, 1.5, 4)} strokeLinecap="round" opacity={0.6 * b} />;
          })}
          {orb(10 + 8 * b, 1, CX + Math.sin(p * Math.PI) * -120, CY)}
        </svg>
      );
    }
    case 'tunnel': {
      return (
        <svg width={1920} height={1080}>
          {Array.from({length: 14}).map((_, i) => {
            const t = (p * 2.2 + i / 14) % 1;
            const r = 20 + Math.pow(t, 2.4) * 1500;
            const o = Math.sin(t * Math.PI) * b;
            const sides = 6;
            const ptsArr = Array.from({length: sides}, (_, k) => {
              const a = (k / sides) * Math.PI * 2 + i * 0.2 + p;
              return `${CX + Math.cos(a) * r},${CY + Math.sin(a) * r}`;
            }).join(' ');
            return <polygon key={i} points={ptsArr} fill="none" stroke={i % 2 ? C.gold : C.turq} strokeWidth={2 + t * 10} opacity={o} />;
          })}
          {Array.from({length: 40}).map((_, i) => {
            const a = rnd(`tn${i}`, 0, Math.PI * 2);
            const t = (p * 1.8 + rnd(`tnt${i}`)) % 1;
            const r0 = 60 + Math.pow(t, 2) * 1200;
            const r1 = r0 + 40 + t * 260;
            return <line key={i} x1={CX + Math.cos(a) * r0} y1={CY + Math.sin(a) * r0} x2={CX + Math.cos(a) * r1} y2={CY + Math.sin(a) * r1} stroke={C.white} strokeWidth={2} opacity={0.7 * b} strokeLinecap="round" />;
          })}
          {orb(10 + 10 * b)}
        </svg>
      );
    }
    case 'zoom-through': {
      const g = interpolate(p, [0, 0.5, 1], [0, 1, 0], {...clamp, easing: easeInOut});
      return (
        <svg width={1920} height={1080}>
          <circle cx={CX} cy={CY} r={10 + g * 1400} fill="url(#g-halo)" opacity={0.95} />
          <circle cx={CX} cy={CY} r={10 + g * 700} fill="url(#g-core)" opacity={0.55 * g} />
          {Array.from({length: 30}).map((_, i) => {
            const a = (i / 30) * Math.PI * 2;
            const r0 = 40 + g * 300;
            const r1 = r0 + g * 900;
            return <line key={i} x1={CX + Math.cos(a) * r0} y1={CY + Math.sin(a) * r0} x2={CX + Math.cos(a) * r1} y2={CY + Math.sin(a) * r1} stroke={C.white} strokeOpacity={0.35 * g} strokeWidth={3} />;
          })}
          {orb(10 + 30 * g)}
        </svg>
      );
    }
    case 'whip': {
      const off = interpolate(p, [0, 0.5, 0.5001, 1], [0, -1300, 1300, 0], {easing: easeInOut});
      const stretch = 1 + 8 * b;
      return (
        <svg width={1920} height={1080}>
          {Array.from({length: 30}).map((_, i) => {
            const yy = rnd(`wp${i}`, 40, 1040);
            const len = 300 + 1200 * b * rnd(`wpl${i}`);
            const xx = rnd(`wpx${i}`, -200, 1900) + off * 0.5;
            return <line key={i} x1={xx} y1={yy} x2={xx + len} y2={yy} stroke={i % 4 ? 'rgba(58,178,232,0.6)' : C.gold} strokeWidth={rnd(`wpw${i}`, 1, 3)} opacity={b} strokeLinecap="round" />;
          })}
          <g transform={`translate(${CX + off} ${CY}) scale(${stretch} 1)`}>
            <circle r={50} fill="url(#g-halo)" />
            <circle r={14} fill="url(#g-core)" />
          </g>
          {b < 0.1 ? orb(10, 1 - b * 10) : null}
        </svg>
      );
    }
    case 'cube': {
      const s = 30 + bell(p) * 520;
      const ay = p * Math.PI * 1.5;
      const ax = 0.5 + p * 0.8;
      const V = [-1, 1].flatMap((x) => [-1, 1].flatMap((y) => [-1, 1].map((z) => [x, y, z])));
      const proj = (v: number[]) => {
        let [x, y, z] = v;
        [x, z] = [x * Math.cos(ay) - z * Math.sin(ay), x * Math.sin(ay) + z * Math.cos(ay)];
        [y, z] = [y * Math.cos(ax) - z * Math.sin(ax), y * Math.sin(ax) + z * Math.cos(ax)];
        const k = 3.2 / (3.2 + z);
        return [CX + x * s * k, CY + y * s * k, z];
      };
      const P = V.map(proj);
      const E: [number, number][] = [];
      V.forEach((a, i) => V.forEach((c, j) => {
        if (j > i && a.filter((q, k) => q !== c[k]).length === 1) E.push([i, j]);
      }));
      return (
        <svg width={1920} height={1080}>
          <circle cx={CX} cy={CY} r={s * 1.6} fill="url(#g-halo-t)" opacity={b} />
          {E.map(([i, j], k) => (
            <line key={k} x1={P[i][0]} y1={P[i][1]} x2={P[j][0]} y2={P[j][1]} stroke={k % 3 ? C.turq : C.gold} strokeWidth={4} opacity={b} strokeLinecap="round" />
          ))}
          {P.map((q, i) => (
            <circle key={i} cx={q[0]} cy={q[1]} r={8} fill={C.white} opacity={b} />
          ))}
          {orb(10 + 6 * b)}
        </svg>
      );
    }
    case 'word': {
      const wIn = interpolate(p, [0.05, 0.4], [0, 1], {...clamp, easing: easeOut});
      const wOut = interpolate(p, [0.55, 0.85], [0, 1], {...clamp, easing: easeIn});
      const seed = interpolate(p, [0.7, 0.85, 1], [0, 1, 0], clamp);
      return (
        <AbsoluteFill>
          <svg width={1920} height={1080} style={{position: 'absolute'}}>
            <circle cx={CX} cy={CY} r={600 * b} fill="url(#g-halo)" opacity={0.7} />
          </svg>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: FONT,
              fontWeight: 900,
              fontSize: 300,
              direction: 'rtl',
              letterSpacing: -6,
              backgroundImage: `linear-gradient(180deg, #FFF4DA, ${C.gold} 55%, ${C.goldDeep})`,
              WebkitBackgroundClip: 'text',
              backgroundClip: 'text',
              color: 'transparent',
              opacity: wIn * (1 - wOut),
              scale: `${(0.7 + 0.3 * wIn) * (1 - 0.95 * wOut)} ${(0.7 + 0.3 * wIn) * (1 - 0.7 * wOut)}`,
              filter: `blur(${((1 - wIn) * 16 + wOut * 10).toFixed(1)}px)`,
            }}
          >
            {word ?? ''}
          </div>
          <svg width={1920} height={1080} style={{position: 'absolute'}}>
            <g transform={`translate(${CX} ${CY}) rotate(-20)`} opacity={seed}>
              <ellipse rx={40 * seed + 10} ry={26 * seed + 8} fill="url(#g-gold)" filter="url(#f-glow)" />
            </g>
            {orb(10, p > 0.8 ? 1 : 1 - wIn)}
          </svg>
        </AbsoluteFill>
      );
    }
    case 'burst':
    default: {
      const out = interpolate(p, [0, 0.45], [0, 1], {...clamp, easing: easeOut});
      const back = interpolate(p, [0.5, 1], [0, 1], {...clamp, easing: easeIn});
      const r = 360 * out * (1 - back);
      return (
        <svg width={1920} height={1080}>
          <circle cx={CX} cy={CY} r={40 + r} fill="none" stroke={C.gold} strokeWidth={3} opacity={b * 0.7} />
          {Array.from({length: 36}).map((_, i) => {
            const a = (i / 36) * Math.PI * 2 + p * 1.5;
            const rr = r * (0.7 + 0.3 * rnd(`bu${i}`));
            return <circle key={i} cx={CX + Math.cos(a) * rr} cy={CY + Math.sin(a) * rr} r={3 + 3 * rnd(`bur${i}`)} fill={i % 3 ? C.gold : C.turq} opacity={b} />;
          })}
          {orb(10 + 8 * b)}
        </svg>
      );
    }
  }
};

const LightPresentation: React.FC<TransitionPresentationComponentProps<Props>> = ({children, presentationDirection, presentationProgress, passedProps}) => {
  if (presentationDirection === 'exiting' || presentationProgress <= 0 || presentationProgress >= 1) {
    return <AbsoluteFill>{children}</AbsoluteFill>;
  }
  return (
    <AbsoluteFill>
      {children}
      <AbsoluteFill style={{pointerEvents: 'none'}}>
        <Effect kind={passedProps.kind} p={presentationProgress} word={passedProps.word} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const lightTransition = (props: Props): TransitionPresentation<Props> => ({component: LightPresentation, props});
