import React from 'react';
import {interpolate} from 'remotion';
import {Spark} from '../components/shapes';
import {backOut, clamp, easeInOut, rnd} from '../lib/anim';
import {C} from '../theme';
import {svgProps, timeline, VisualProps} from './types';

const RED = '#FF6B6B';

const Chair: React.FC<{spin: number; bounce: number}> = ({spin, bounce}) => {
  // spin in turns -> fake 3D by horizontal squash of the backrest
  const a = spin * Math.PI * 2;
  const sx = Math.cos(a);
  const back = Math.sin(a);
  return (
    <g transform={`translate(0 ${-bounce * 30})`}>
      {/* base star */}
      {[0, 1, 2, 3, 4].map((i) => {
        const ang = a + (i / 5) * Math.PI * 2;
        const x = Math.cos(ang) * 90;
        const y = Math.sin(ang) * 26;
        return (
          <g key={i}>
            <line x1={0} y1={160} x2={x} y2={160 + y} stroke="#0A3B5C" strokeWidth={14} strokeLinecap="round" />
            <circle cx={x} cy={172 + y} r={11} fill="#04192B" stroke={C.turq} strokeOpacity={0.4} />
          </g>
        );
      })}
      <rect x={-9} y={60} width={18} height={100} fill="url(#g-blue)" />
      {/* backrest behind seat when facing away */}
      {back < 0 ? <rect x={-80 * Math.abs(sx) - 4} y={-150} width={160 * Math.abs(sx) + 8} height={170} rx={34} fill="url(#g-turq)" opacity={0.95} /> : null}
      {/* seat */}
      <ellipse cx={0} cy={58} rx={110} ry={34} fill="#006E67" />
      <ellipse cx={0} cy={48} rx={110} ry={34} fill="url(#g-turq)" />
      <ellipse cx={-20} cy={40} rx={60} ry={12} fill="#FFFFFF" opacity={0.25} />
      {/* armrests */}
      <path d={`M${-100 * sx},40 Q${-120 * sx},-10 ${-80 * sx},-20`} stroke="#0A3B5C" strokeWidth={10} fill="none" strokeLinecap="round" />
      <path d={`M${100 * sx},40 Q${120 * sx},-10 ${80 * sx},-20`} stroke="#0A3B5C" strokeWidth={10} fill="none" strokeLinecap="round" />
      {back >= 0 ? (
        <g>
          <rect x={-80 * Math.abs(sx) - 4} y={-160} width={160 * Math.abs(sx) + 8} height={180} rx={34} fill="url(#g-turq)" />
          <rect x={-80 * Math.abs(sx) + 10} y={-146} width={Math.max(0, 160 * Math.abs(sx) - 20)} height={40} rx={18} fill="#FFFFFF" opacity={0.22} />
        </g>
      ) : null}
    </g>
  );
};

export const V03SeatScore: React.FC<VisualProps> = ({f, d}) => {
  const {P, at} = timeline(f, d);
  const phoneIn = P(0, 0.1, backOut);
  const alert = P(0.08, 0.16, backOut);
  const shake = f > at(0.16) && f < at(0.26) ? Math.sin(f * 2.4) * 10 * (1 - P(0.16, 0.26)) : 0;
  const reveal = P(0.28, 0.42, easeInOut);
  const spot = P(0.34, 0.44);
  const spin = interpolate(f, [at(0.42), at(0.62)], [0, 2], {...clamp, easing: easeInOut}) + interpolate(f, [at(0.8), at(0.92)], [0, 1], {...clamp, easing: easeInOut});
  const bounce = Math.abs(Math.sin(P(0.42, 0.62) * Math.PI * 2)) * (1 - P(0.55, 0.62));
  const board = P(0.55, 0.66, backOut);
  const score = P(0.64, 0.7, backOut);
  const confetti = P(0.66, 1, (t) => t);

  // phone moves from centre to the top-left corner and turns
  const px = 530 + 380 * reveal;
  const py = 440 + 150 * reveal;
  const ps = (1 - 0.5 * reveal) * phoneIn;
  const tilt = -6 + 22 * reveal;

  return (
    <svg {...svgProps(1060, 940)}>
      {/* spotlight cone onto chair */}
      <g opacity={spot}>
        <polygon points="560,-40 640,-40 860,830 400,830" fill="url(#g-beam)" opacity={0.9} />
        <ellipse cx={630} cy={820} rx={250} ry={60} fill="url(#g-halo)" />
      </g>
      {/* floor disc */}
      <ellipse cx={630} cy={820} rx={330} ry={80} fill="url(#g-floor)" opacity={reveal} />
      <g transform={`translate(630 ${640 + (1 - reveal) * 80}) scale(${0.9 + 0.2 * reveal})`} opacity={reveal}>
        <Chair spin={spin} bounce={bounce} />
      </g>

      {/* phone */}
      <g transform={`translate(${px + shake} ${py}) rotate(${tilt}) scale(${ps}) skewY(${-4 * (1 - reveal)})`}>
        <rect x={-150} y={-280} width={300} height={560} rx={46} fill="#000814" opacity={0.4} transform="translate(16 26)" />
        <rect x={-160} y={-290} width={320} height={580} rx={50} fill="#0B2036" stroke="url(#g-glass-stroke)" strokeWidth={4} />
        <rect x={-142} y={-262} width={284} height={524} rx={36} fill="url(#g-screen)" />
        <rect x={-40} y={-276} width={80} height={14} rx={7} fill="#000" opacity={0.8} />
        <text x={0} y={-200} textAnchor="middle" fontFamily="HeeboHe" fontWeight={700} fontSize={30} fill={C.white} direction="rtl">
          הזמנת עמדה
        </text>
        {/* seat grid all taken */}
        {Array.from({length: 12}).map((_, i) => {
          const cx = -90 + (i % 4) * 60;
          const cy = -140 + Math.floor(i / 4) * 64;
          return (
            <g key={i} transform={`translate(${cx} ${cy})`}>
              <rect x={-22} y={-22} width={44} height={44} rx={10} fill="rgba(255,107,107,0.2)" stroke={RED} strokeOpacity={0.7} strokeWidth={2} />
              <path d="M-8,-8 L8,8 M8,-8 L-8,8" stroke={RED} strokeWidth={4} strokeLinecap="round" />
            </g>
          );
        })}
        {/* alert card */}
        <g transform={`translate(0 ${120}) scale(${alert})`}>
          <rect x={-128} y={-60} width={256} height={128} rx={22} fill="#2A0F1E" stroke={RED} strokeWidth={3} />
          <circle cx={0} cy={-22} r={20} fill={RED} />
          <text x={0} y={-14} textAnchor="middle" fontFamily="HeeboLat" fontWeight={900} fontSize={28} fill="#fff">
            !
          </text>
          <text x={0} y={38} textAnchor="middle" fontFamily="HeeboHe" fontWeight={800} fontSize={34} fill="#FFFFFF" direction="rtl">
            אין מקום פנוי
          </text>
        </g>
      </g>

      {/* scoreboard */}
      <g transform={`translate(640 150) scale(${board})`} opacity={Math.min(1, board * 2)}>
        <rect x={-300} y={-110} width={600} height={220} rx={30} fill="#000814" opacity={0.4} transform="translate(10 18)" />
        <rect x={-300} y={-110} width={600} height={220} rx={30} fill="rgba(10,40,72,0.8)" stroke="url(#g-glass-stroke)" strokeWidth={3} />
        <rect x={-300} y={-110} width={600} height={220} rx={30} fill="url(#g-glass)" />
        <line x1={0} y1={-80} x2={0} y2={80} stroke={C.white} strokeOpacity={0.25} strokeWidth={2} />
        {/* RTL: reality on the right */}
        <text x={150} y={-56} textAnchor="middle" fontFamily="HeeboHe" fontWeight={700} fontSize={34} fill={C.turq} direction="rtl">
          מציאות
        </text>
        <text x={-150} y={-56} textAnchor="middle" fontFamily="HeeboHe" fontWeight={700} fontSize={34} fill={C.white} opacity={0.7} direction="rtl">
          אפליקציה
        </text>
        <g transform={`translate(150 62) scale(${0.4 + 0.6 * score})`} opacity={score}>
          <text textAnchor="middle" fontFamily="HeeboLat" fontWeight={900} fontSize={120} fill="url(#g-gold)" style={{filter: 'drop-shadow(0 0 16px rgba(255,196,92,0.7))'}}>
            1
          </text>
        </g>
        <g transform={`translate(-150 62) scale(${0.4 + 0.6 * score})`} opacity={score * 0.75}>
          <text textAnchor="middle" fontFamily="HeeboLat" fontWeight={900} fontSize={120} fill={C.white}>
            0
          </text>
        </g>
      </g>

      {/* confetti sparks */}
      {confetti > 0
        ? Array.from({length: 40}).map((_, i) => {
            const x0 = 640 + rnd(`c3x${i}`, -60, 60);
            const vx = rnd(`c3vx${i}`, -9, 9);
            const vy = rnd(`c3vy${i}`, -14, -4);
            const t = confetti * 60;
            const x = x0 + vx * t;
            const y = 180 + vy * t + 0.35 * t * t;
            if (y > 940) return null;
            return <Spark key={i} x={x} y={y} r={rnd(`c3r${i}`, 5, 12)} rot={t * 8 + i * 30} fill={i % 3 ? C.gold : i % 2 ? C.turq : C.white} o={1 - confetti * 0.6} />;
          })
        : null}
    </svg>
  );
};
