import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Img, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, Easing} from 'remotion';
import '@fontsource/rubik/700.css';
import '@fontsource/rubik/900.css';

/* =====================================================================
   "מפזרי חום? מחוץ לתחום!"  –  lobby screen spot, 20s @30fps, loop
   Every visual is a pure function of time `t` (fractional frames),
   which lets us render true sub-frame motion blur (see NoHeaters).
   ===================================================================== */

const FPS = 30;
const W = 1920;

// ---------- design tokens ----------
const C = {
  bgCenter: '#D3EEFB',
  bgEdge: '#BCE2F6',
  navy: '#0A3A72',
  navyDeep: '#052651',
  red: '#E30613',
  redDeep: '#8F0009',
  green: '#00843D',
  greenDeep: '#005A29',
};
const FONT = 'Rubik, sans-serif';
const FLOOR = 930;
const MARGIN_R = 1780; // RTL text start line (right margin 140px)

const A = {
  cold: {src: 'assets/p1_cold.png', w: 518, h: 798},
  hug: {src: 'assets/p2_hug.png', w: 574, h: 812},
  shock: {src: 'assets/p3_shock.png', w: 717, h: 818},
  blanket: {src: 'assets/p4_blanket.png', w: 625, h: 807},
  heater: {src: 'assets/p5b_heater.png', w: 431, h: 635},
  ban: {src: 'assets/ban.png', w: 637, h: 645},
  ground: {src: 'assets/ground.png', w: 1568, h: 288},
};

// ---------- motion helpers ----------
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const SNAPPY = {damping: 14, stiffness: 210, mass: 0.7};
const BOUNCY = {damping: 9, stiffness: 190, mass: 0.6};
const SOFT = {damping: 18, stiffness: 120, mass: 0.9};

const sp = (t: number, start: number, cfg: object = SNAPPY) =>
  t < start ? 0 : spring({frame: t - start, fps: FPS, config: cfg});

/** damped oscillation after an impact – drives squash & stretch */
const impact = (t: number, t0: number, amp: number, decay = 5, freq = 0.75) =>
  t < t0 ? 0 : amp * Math.exp(-(t - t0) / decay) * Math.cos((t - t0) * freq);

const lerp = (t: number, a: number, b: number, from: number, to: number, ease = Easing.inOut(Easing.cubic)) =>
  interpolate(t, [a, b], [from, to], {...clamp, easing: ease});

/** parabolic hop between t0 and t1 (returns negative = up) */
const hop = (t: number, t0: number, t1: number, h: number) =>
  t <= t0 || t >= t1 ? 0 : -Math.sin((Math.PI * (t - t0)) / (t1 - t0)) * h;

// ---------- primitives ----------
const ContactShadow: React.FC<{x: number; width: number; lift: number; opacity?: number}> = ({x, width, lift, opacity = 1}) => {
  const k = Math.max(0.3, 1 - lift / 500);
  return (
    <>
      {/* ambient */}
      <div
        style={{
          position: 'absolute',
          left: x - width * 0.6 * k,
          top: FLOOR - 34,
          width: width * 1.2 * k,
          height: 68,
          borderRadius: '50%',
          background: 'radial-gradient(closest-side, rgba(8,50,100,0.16), rgba(8,50,100,0))',
          opacity: opacity * k,
        }}
      />
      {/* contact */}
      <div
        style={{
          position: 'absolute',
          left: x - width * 0.36 * k,
          top: FLOOR - 12,
          width: width * 0.72 * k,
          height: 24,
          borderRadius: '50%',
          background: 'radial-gradient(closest-side, rgba(5,38,81,0.30), rgba(5,38,81,0))',
          opacity: opacity * k * k,
        }}
      />
    </>
  );
};

type CharProps = {
  asset: {src: string; w: number; h: number};
  x: number;
  y?: number;
  height: number;
  sx?: number;
  sy?: number;
  rot?: number;
  flip?: boolean;
  opacity?: number;
  shadow?: boolean;
};

/** a 3D character/object standing on the floor line, bottom-centre anchored */
const Char: React.FC<CharProps> = ({asset, x, y = 0, height, sx = 1, sy = 1, rot = 0, flip, opacity = 1, shadow = true}) => {
  const width = (asset.w / asset.h) * height;
  return (
    <>
      {shadow && <ContactShadow x={x} width={width * sx} lift={Math.max(0, -y)} opacity={opacity} />}
      <Img
        src={staticFile(asset.src)}
        style={{
          position: 'absolute',
          left: x - width / 2,
          top: FLOOR - height + y,
          width,
          height,
          opacity,
          transformOrigin: '50% 100%',
          transform: `rotate(${rot}deg) scale(${(flip ? -1 : 1) * sx}, ${sy})`,
        }}
      />
    </>
  );
};

const Ban: React.FC<{cx: number; cy: number; d: number; scale?: number; rot?: number; opacity?: number}> = ({
  cx,
  cy,
  d,
  scale = 1,
  rot = 0,
  opacity = 1,
}) => (
  <Img
    src={staticFile(A.ban.src)}
    style={{
      position: 'absolute',
      left: cx - d / 2,
      top: cy - d / 2,
      width: d,
      height: d,
      opacity,
      transform: `rotate(${rot}deg) scale(${scale})`,
      filter: 'drop-shadow(0 18px 22px rgba(110,0,8,0.30))',
    }}
  />
);

/** 3D-extruded campaign type */
const depth = (deep: string, px: number, size: number) => {
  const layers: string[] = [];
  const n = Math.max(3, Math.round(size / 26));
  for (let i = 1; i <= n; i++) layers.push(`0 ${(i * px).toFixed(1)}px 0 ${deep}`);
  layers.push(`0 ${n * px + 10}px ${size * 0.16}px rgba(5,38,81,0.28)`);
  return layers.join(', ');
};

type WordsProps = {
  t: number;
  words: string[];
  inAt: number;
  outAt?: number;
  size: number;
  color: string;
  deep: string;
  y: number; // vertical centre
  right?: number; // RTL anchor (right edge)
  cx?: number; // or centre anchor
  stagger?: number;
  wordColors?: (string | undefined)[];
  wordDeeps?: (string | undefined)[];
};

/** words rise in from behind a mask one by one; exit upward through the mask */
const Words: React.FC<WordsProps> = ({t, words, inAt, outAt = 1e9, size, color, deep, y, right, cx, stagger = 5, wordColors, wordDeeps}) => {
  if (t < inAt - 1 || t > outAt + 20) return null;
  const pad = size * 0.32;
  const anchor: React.CSSProperties =
    right !== undefined
      ? {right: W - right, justifyContent: 'flex-start'}
      : {left: (cx ?? 960) - 1200, width: 2400, justifyContent: 'center'};
  return (
    <div
      style={{
        position: 'absolute',
        top: y - size * 0.62 - pad * 0.4,
        display: 'flex',
        direction: 'rtl',
        gap: size * 0.24,
        ...anchor,
      }}
    >
      {words.map((w, i) => {
        const sIn = sp(t, inAt + i * stagger, SNAPPY);
        const sOut = sp(t, outAt + i * 2, {damping: 20, stiffness: 240, mass: 0.6});
        const ty = (1 - sIn) * 118 - sOut * 125;
        const col = wordColors?.[i] ?? color;
        const dp = wordDeeps?.[i] ?? deep;
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              overflow: 'hidden',
              padding: `${pad * 0.4}px ${size * 0.06}px ${pad}px`,
              margin: `0 -${size * 0.06}px -${pad}px`,
            }}
          >
            <span
              style={{
                display: 'inline-block',
                fontFamily: FONT,
                fontWeight: 900,
                fontSize: size,
                lineHeight: 1.05,
                letterSpacing: -size * 0.012,
                whiteSpace: 'nowrap',
                color: col,
                textShadow: depth(dp, size / 120, size),
                transform: `translateY(${ty}%) rotate(${(1 - sIn) * 6}deg)`,
              }}
            >
              {w}
            </span>
          </span>
        );
      })}
    </div>
  );
};

/* ---------- layered backdrop: sky -> far hills -> near hills (parallax) ---------- */
const GROUND_W = 2200;
const GROUND_H = (GROUND_W * 288) / 1568;
const GROUND_TOP = FLOOR - GROUND_H * 0.42; // characters stand on the snow surface

const Backdrop: React.FC<{t: number; zoom: number; zo: {x: number; y: number}; sx: number; sy: number}> = ({t, zoom, zo, sx, sy}) => {
  const drift = Math.sin((2 * Math.PI * t) / 600); // seamless over the loop
  const layer = (depthK: number, dx: number): React.CSSProperties => ({
    transformOrigin: `${zo.x}px ${zo.y}px`,
    transform: `translate(${sx * depthK + dx}px, ${sy * depthK}px) scale(${1 + (zoom - 1) * depthK})`,
  });
  return (
    <>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, #A6D4F0 0%, #C3E4F7 42%, #DDF1FC 72%, #E6F5FD 100%)'}} />
      {/* soft sun glow, high and far */}
      <AbsoluteFill style={{background: 'radial-gradient(circle at 78% 8%, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0) 32%)'}} />
      <AbsoluteFill style={layer(0.25, drift * 14)}>
        <svg width={2400} height={520} viewBox="0 0 2400 520" style={{position: 'absolute', left: -240, top: 520}}>
          <defs>
            <linearGradient id="farH" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#BFDFF4" />
              <stop offset="1" stopColor="#D3EBF9" />
            </linearGradient>
          </defs>
          <path
            d="M0 260 C 200 140, 380 120, 560 200 C 720 270, 860 150, 1080 140 C 1300 130, 1400 240, 1600 220 C 1800 200, 1900 110, 2100 150 C 2250 180, 2350 230, 2400 240 L2400 520 L0 520 Z"
            fill="url(#farH)"
          />
        </svg>
      </AbsoluteFill>
      <AbsoluteFill style={layer(0.5, drift * 28)}>
        <svg width={2400} height={520} viewBox="0 0 2400 520" style={{position: 'absolute', left: -240, top: 560}}>
          <defs>
            <linearGradient id="nearH" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#E9F6FE" />
              <stop offset="1" stopColor="#D6EBF8" />
            </linearGradient>
          </defs>
          <path
            d="M0 330 C 250 250, 450 260, 650 300 C 850 340, 1000 250, 1250 260 C 1500 270, 1650 330, 1850 300 C 2050 270, 2250 280, 2400 310 L2400 520 L0 520 Z"
            fill="url(#nearH)"
          />
        </svg>
      </AbsoluteFill>
    </>
  );
};

const Ground: React.FC = () => (
  <Img
    src={staticFile(A.ground.src)}
    style={{
      position: 'absolute',
      left: 960 - GROUND_W / 2,
      top: GROUND_TOP,
      width: GROUND_W,
      height: GROUND_H,
      filter: 'drop-shadow(0 -6px 18px rgba(255,255,255,0.6))',
    }}
  />
);

/* =====================================================================
   TIMELINE
   S1 0-120   cold penguin + "קר לכם?"
   S2 120-240 heater arrives, love hug + face zoom, "אל תתלהבו…"
   S3 240-360 ban sign slams, shock, "מפזרי חום?" / "מחוץ לתחום!"
   S4 360-600 heater leaves, cozy penguin, main message held to the end
   ===================================================================== */
const Scene: React.FC<{t: number}> = ({t}) => {
  // ---------------- S1 ----------------
  const P1X = 560;
  const P1H = 700;
  const j1 = lerp(t, 0, 16, 0, 1, Easing.out(Easing.quad));
  const s1x = interpolate(j1, [0, 1], [-320, P1X]);
  const s1y = hop(t, 0, 16, 300);
  const land1 = impact(t, 16, 0.26, 5, 0.8);
  const air1 = t < 16 ? 0.12 : 0;
  const shiver = t >= 16 && t < 141 ? 1 : 0;
  const shX = shiver * (Math.sin(t * 1.75) * 6 + Math.sin(t * 1.1) * 2);
  const shR = shiver * (Math.sin(t * 1.9 + 1) * 2.2);
  const shS = shiver * Math.sin(t * 2.1) * 0.012;

  // ---------------- S2 ----------------
  const HX = 1040;
  const hIn = lerp(t, 118, 130, 0, 1, Easing.out(Easing.cubic));
  const hx2 = interpolate(hIn, [0, 1], [2250, HX]);
  const hStretch = t >= 118 && t < 130 ? 0.22 * (1 - hIn) : 0;
  const hLand = impact(t, 130, 0.2, 4.5, 0.9);
  const hTilt = impact(t, 130, -12, 6, 0.55);

  const antic = t >= 134 && t < 141 ? lerp(t, 134, 140, 0, 0.17) : 0;
  const leapT = lerp(t, 141, 151, 0, 1, Easing.inOut(Easing.quad));
  const leapX = interpolate(leapT, [0, 1], [P1X, 640]);
  const leapY = hop(t, 141, 151, 170);

  const HUGX = 620;
  const HUGH = 690;
  const hugLand = impact(t, 151, 0.28, 5, 0.85);
  const hugPop = sp(t, 151, BOUNCY);
  const beat = t >= 160 ? Math.pow(Math.max(0, Math.sin((t - 160) * 0.42)), 6) * 0.045 : 0;
  const sway = t >= 151 ? Math.sin((t - 151) * 0.16) * 3.5 : 0;

  const zIn = sp(t, 170, SOFT);
  const zOut = sp(t, 236, {damping: 18, stiffness: 220});
  const zoom = 1 + 0.24 * zIn * (1 - zOut);
  const ZO = {x: HUGX - 80, y: FLOOR - HUGH * 0.72};

  // ---------------- S3 ----------------
  const SLAM = 252;
  const H3X = 1260;
  const H3H = 300;
  const banDrop = lerp(t, 240, SLAM, 0, 1, Easing.in(Easing.cubic));
  const banLand = impact(t, SLAM, 0.16, 4, 1.0);
  const shakeX = t >= SLAM && t < SLAM + 18 ? impact(t, SLAM, 20, 4, 2.1) : 0;
  const shakeY = t >= SLAM && t < SLAM + 18 ? impact(t, SLAM, 11, 4, 2.7) : 0;

  const knock = sp(t, SLAM, {damping: 12, stiffness: 150, mass: 0.8});
  const heaterX3 = interpolate(knock, [0, 1], [HUGX + 50, H3X]);
  const heaterHop = hop(t, SLAM, SLAM + 16, 150);
  const heaterLand = impact(t, SLAM + 16, 0.18, 4, 0.9);

  const SHX = 640;
  const SHH = 520;
  const shockPop = sp(t, SLAM + 1, BOUNCY);
  const shockJump = hop(t, SLAM + 1, SLAM + 13, 130);
  const shockLand = impact(t, SLAM + 13, 0.24, 4, 0.9);
  const tremble = t > SLAM + 18 && t < 356 ? Math.sin(t * 3.1) * 2.5 : 0;

  // ---------------- S4 ----------------
  const heaterExit = lerp(t, 357, 374, 0, 1, Easing.in(Easing.cubic));
  const BADGE = {x: 1715, y: 450, d: 270};
  const badgeT = sp(t, 358, {damping: 15, stiffness: 140, mass: 0.8});
  const miniHeater = sp(t, 372, BOUNCY);

  const BLX = 430;
  const BLH = 640;
  const blUp = lerp(t, 362, 374, 0, 1, Easing.in(Easing.quad));
  const blY = t < 374 ? interpolate(blUp, [0, 1], [-1000, 0]) : 0;
  const blLand = impact(t, 374, 0.22, 5, 0.85);
  const breathe = Math.sin(t * 0.11) * 0.012;

  // loop-out: soft fade back to the clean background
  const outro = lerp(t, 586, 598, 1, 0, Easing.in(Easing.quad));
  const outroScale = interpolate(outro, [0, 1], [0.97, 1]);

  // ---------------- stage (camera: zoom + shake) ----------------
  const stage = (
    <AbsoluteFill
      style={{
        transformOrigin: `${ZO.x}px ${ZO.y}px`,
        transform: `translate(${shakeX}px, ${shakeY}px) scale(${zoom})`,
      }}
    >
      <Ground />
      {t < 151 && (
        <Char
          asset={A.cold}
          x={t < 141 ? s1x + shX : leapX}
          y={t < 141 ? s1y : leapY}
          height={P1H}
          sx={1 - air1 + land1 * 0.8 + antic * 0.7 + (t >= 141 ? -0.07 : 0)}
          sy={1 + air1 - land1 + shS - antic + (t >= 141 ? 0.1 : 0)}
          rot={shR + (t >= 141 ? 8 : 0)}
        />
      )}

      {t >= 118 && t < 151 && (
        <Char asset={A.heater} x={hx2} height={330} sx={1 + hStretch + hLand * 0.6} sy={1 - hStretch * 0.5 - hLand} rot={hTilt} />
      )}

      {t >= 151 && t < SLAM && (
        <Char
          asset={A.hug}
          x={HUGX}
          height={HUGH * interpolate(hugPop, [0, 1], [0.88, 1])}
          sx={1 + hugLand * 0.8 + beat}
          sy={1 - hugLand + beat}
          rot={sway}
          flip
        />
      )}

      {t >= SLAM && t < 356 && (
        <Char
          asset={A.shock}
          x={SHX + tremble}
          y={shockJump}
          height={SHH * interpolate(shockPop, [0, 1], [0.8, 1])}
          sx={1 + shockLand * 0.8 - (shockJump < 0 ? 0.07 : 0)}
          sy={1 - shockLand + (shockJump < 0 ? 0.1 : 0)}
        />
      )}
      {t >= 356 && t < 368 && (
        <Char asset={A.shock} x={SHX - lerp(t, 356, 367, 0, 300, Easing.in(Easing.quad))} y={lerp(t, 356, 367, 0, -1150, Easing.in(Easing.back(1.8)))} height={SHH} sx={0.9} sy={1.14} rot={-lerp(t, 356, 367, 0, 25)} />
      )}


      {t >= SLAM && t < 375 && (
        <Char
          asset={A.heater}
          x={heaterX3 + heaterExit * 420}
          y={heaterHop - heaterExit * 1150}
          height={H3H}
          rot={impact(t, SLAM, 16, 6, 0.6) + heaterExit * 70}
          sx={1 + heaterLand * 0.6}
          sy={1 - heaterLand}
          shadow={heaterExit < 0.25}
        />
      )}

      {t >= 240 && t < 358 && (
        <Ban
          cx={t < SLAM ? HUGX + 50 : heaterX3}
          cy={t < SLAM ? interpolate(banDrop, [0, 1], [-320, FLOOR - HUGH * 0.48]) : FLOOR - H3H * 0.5 + heaterHop}
          d={t < SLAM ? 380 : 400}
          scale={1 + banLand}
          rot={t < SLAM ? interpolate(banDrop, [0, 1], [-35, 0]) : impact(t, SLAM, 8, 6, 0.6)}
        />
      )}
    </AbsoluteFill>
  );

  // ---------------- S4 elements (no camera) ----------------
  const bx = interpolate(badgeT, [0, 1], [H3X, BADGE.x]);
  const by = interpolate(badgeT, [0, 1], [FLOOR - H3H * 0.5, BADGE.y]);
  const bd = interpolate(badgeT, [0, 1], [400, BADGE.d]);
  const badgeFloat = t > 380 ? Math.sin((t - 380) * 0.07) * 8 : 0;

  const scene4 =
    t >= 358 ? (
      <AbsoluteFill style={{opacity: outro, transform: `scale(${outroScale})`}}>
        {t >= 372 && (
          <Img
            src={staticFile(A.heater.src)}
            style={{
              position: 'absolute',
              left: BADGE.x - 62,
              top: BADGE.y - 92 + badgeFloat,
              width: 124,
              height: 183,
              transform: `scale(${miniHeater})`,
            }}
          />
        )}
        <Ban cx={bx} cy={by + badgeFloat} d={bd} rot={Math.sin(t * 0.06) * 2} />

        {t >= 362 && (
          <Char
            asset={A.blanket}
            x={BLX}
            y={blY}
            height={BLH}
            sx={1 + blLand * 0.8 + breathe - (t < 374 ? 0.07 : 0)}
            sy={1 - blLand - breathe + (t < 374 ? 0.1 : 0)}
            rot={Math.sin(t * 0.05) * 1.4}
          />
        )}
      </AbsoluteFill>
    ) : null;

  // ---------------- main message ----------------
  const MSG_CX = 1110;
  const pill = sp(t, 400, BOUNCY);
  const message =
    t >= 368 ? (
      <AbsoluteFill style={{opacity: outro, transform: `scale(${outroScale})`}}>
        <Words
          t={t}
          words={['אסור', 'להשתמש']}
          wordColors={[C.red]}
          wordDeeps={[C.redDeep]}
          inAt={370}
          size={138}
          color={C.navy}
          deep={C.navyDeep}
          y={250}
          cx={MSG_CX}
          stagger={4}
        />
        <Words t={t} words={['במפזרי', 'חום']} inAt={378} size={138} color={C.navy} deep={C.navyDeep} y={410} cx={MSG_CX} stagger={4} />
        <Words t={t} words={['במשרדים!']} inAt={386} size={138} color={C.navy} deep={C.navyDeep} y={570} cx={MSG_CX} />
        <div
          style={{
            position: 'absolute',
            left: MSG_CX - 450,
            width: 900,
            top: 700,
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              direction: 'rtl',
              fontFamily: FONT,
              fontWeight: 700,
              fontSize: 54,
              color: 'white',
              background: `linear-gradient(180deg, #0E9A4C 0%, ${C.green} 100%)`,
              padding: '16px 56px 22px',
              borderRadius: 999,
              boxShadow: `0 7px 0 ${C.greenDeep}, 0 20px 34px rgba(0,70,35,0.28)`,
              opacity: interpolate(pill, [0, 0.25], [0, 1], clamp),
              transform: `translateY(${(1 - pill) * 40}px) scale(${interpolate(pill, [0, 1], [0.6, 1])})`,
            }}
          >
            שומרים על הבטיחות של כולנו
          </div>
        </div>
      </AbsoluteFill>
    ) : null;

  // ---------------- headlines S1-S3 ----------------
  const s1Shiver = t > 30 && t < 112 ? Math.sin(t * 1.8) * 0.6 : 0;
  const punch = sp(t, 288, {damping: 12, stiffness: 300, mass: 0.6});
  const punchOut = sp(t, 352, {damping: 20, stiffness: 260});
  const punchShake = impact(t, 293, 12, 4, 1.9);

  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <Backdrop t={t} zoom={zoom} zo={ZO} sx={shakeX} sy={shakeY} />
      {stage}
      {scene4}

      {/* S1 */}
      <div style={{position: 'absolute', inset: 0, transform: `rotate(${s1Shiver}deg)`, transformOrigin: `${MARGIN_R - 450}px 470px`}}>
        <Words t={t} words={['קר', 'לכם?']} inAt={22} outAt={112} size={260} color={C.navy} deep={C.navyDeep} y={470} right={MARGIN_R} stagger={6} />
      </div>
      {/* S2 */}
      <Words t={t} words={['אל', 'תתלהבו…']} inAt={160} outAt={232} size={138} color={C.navy} deep={C.navyDeep} y={230} right={MARGIN_R} stagger={6} />
      {/* S3 – top-centred poster layout */}
      <Words t={t} words={['מפזרי', 'חום?']} inAt={262} outAt={350} size={112} color={C.navy} deep={C.navyDeep} y={140} cx={960} stagger={5} />
      {t >= 288 && t < 372 && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            width: W,
            top: 205,
            display: 'flex',
            justifyContent: 'center',
            direction: 'rtl',
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: 196,
            lineHeight: 1.05,
            letterSpacing: -3,
            color: C.red,
            textShadow: depth(C.redDeep, 1.7, 196),
            opacity: interpolate(punch, [0, 0.2], [0, 1], clamp) * (1 - punchOut),
            transform: `translateX(${punchShake}px) scale(${interpolate(punch, [0, 1], [2.4, 1]) * (1 - punchOut * 0.3)})`,
          }}
        >
          מחוץ לתחום!
        </div>
      )}

      {message}
    </AbsoluteFill>
  );
};

// ---------------- footer (constant, quiet brand sign-off) ----------------
const Footer: React.FC = () => (
  <div
    style={{
      position: 'absolute',
      right: 140,
      bottom: 38,
      direction: 'rtl',
      display: 'flex',
      alignItems: 'center',
      gap: 18,
      fontFamily: FONT,
      color: C.navy,
      opacity: 0.8,
    }}
  >
    <span style={{fontWeight: 900, fontSize: 30, color: C.green}}>כללית</span>
    <span style={{width: 3, height: 28, background: C.navy, opacity: 0.35, borderRadius: 2}} />
    <span style={{fontWeight: 700, fontSize: 28}}>חטיבת מערכות מידע ודיגיטל</span>
  </div>
);

// ---------------- motion-blurred output ----------------
const SAMPLES = 12;
const SHUTTER = 0.5; // fraction of a frame (180° shutter)

export const NoHeaters: React.FC = () => {
  const f = useCurrentFrame();
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all([document.fonts.load('900 100px Rubik', 'אבג'), document.fonts.load('700 100px Rubik', 'אבג')]).then(() =>
      continueRender(handle),
    );
  }, [handle]);

  return (
    <AbsoluteFill style={{background: C.bgEdge}}>
      {Array.from({length: SAMPLES}).map((_, i) => {
        const t = f + (i / (SAMPLES - 1) - 0.5) * SHUTTER;
        // equal-weight average via successive opacities 1, 1/2, 1/3 ...
        return (
          <AbsoluteFill key={i} style={{opacity: 1 / (i + 1)}}>
            <Scene t={Math.max(0, Math.min(599.4, t))} />
          </AbsoluteFill>
        );
      })}
      <Footer />
    </AbsoluteFill>
  );
};
