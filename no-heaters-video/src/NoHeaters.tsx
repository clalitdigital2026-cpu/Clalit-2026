import React, {useEffect, useState} from 'react';
import {
  AbsoluteFill,
  Img,
  continueRender,
  delayRender,
  interpolate,
  random,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  Easing,
} from 'remotion';
import '@fontsource/rubik/700.css';
import '@fontsource/rubik/900.css';

// ---------- Palette (Clalit blue / green + warning red on flat light-blue) ----------
const BG = '#C4E6F8';
const NAVY = '#0A3A72';
const RED = '#E30613';
const GREEN = '#00843D';
const FONT = 'Rubik, sans-serif';
const FLOOR = 940; // y of the "ground line" characters stand on

const A = {
  cold: {src: 'assets/p1_cold.png', w: 518, h: 798},
  hug: {src: 'assets/p2_hug.png', w: 574, h: 812},
  shock: {src: 'assets/p3_shock.png', w: 717, h: 818},
  blanket: {src: 'assets/p4_blanket.png', w: 625, h: 807},
  heater: {src: 'assets/p5b_heater.png', w: 431, h: 635},
};

// ---------- motion helpers ----------
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** damped "boing" used for squash & stretch after an impact */
const impact = (f: number, t0: number, amp: number, decay = 5, freq = 0.75) => {
  if (f < t0) return 0;
  const t = f - t0;
  return amp * Math.exp(-t / decay) * Math.cos(t * freq);
};

const useSpring = (f: number, start: number, cfg: object = {damping: 9, stiffness: 180, mass: 0.7}) => {
  const {fps} = useVideoConfig();
  return spring({frame: f - start, fps, config: cfg});
};

// ---------- building blocks ----------
type CharProps = {
  asset: {src: string; w: number; h: number};
  x: number; // center x
  y?: number; // vertical lift (negative = up)
  height: number; // rendered height
  sx?: number;
  sy?: number;
  rot?: number;
  flip?: boolean;
  opacity?: number;
  shadow?: boolean;
};

const Char: React.FC<CharProps> = ({asset, x, y = 0, height, sx = 1, sy = 1, rot = 0, flip, opacity = 1, shadow = true}) => {
  const width = (asset.w / asset.h) * height;
  const lift = Math.max(0, -y);
  const shScale = Math.max(0.35, 1 - lift / 600);
  return (
    <>
      {shadow && (
        <div
          style={{
            position: 'absolute',
            left: x - width * 0.42 * shScale * sx,
            top: FLOOR - 22,
            width: width * 0.84 * shScale * sx,
            height: 44,
            borderRadius: '50%',
            background: 'radial-gradient(closest-side, rgba(10,58,114,0.22), rgba(10,58,114,0))',
            opacity,
          }}
        />
      )}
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

/** red "no entry" ring with slash, slightly dimensional */
const BanSign: React.FC<{cx: number; cy: number; d: number; scale?: number; rot?: number; opacity?: number}> = ({
  cx,
  cy,
  d,
  scale = 1,
  rot = 0,
  opacity = 1,
}) => (
  <svg
    width={d}
    height={d}
    viewBox="0 0 100 100"
    style={{
      position: 'absolute',
      left: cx - d / 2,
      top: cy - d / 2,
      transform: `scale(${scale}) rotate(${rot}deg)`,
      opacity,
      overflow: 'visible',
      filter: 'drop-shadow(0px 14px 14px rgba(120,0,10,0.35))',
    }}
  >
    <defs>
      <linearGradient id="banG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#FF4A4F" />
        <stop offset="0.55" stopColor={RED} />
        <stop offset="1" stopColor="#B5000C" />
      </linearGradient>
    </defs>
    <circle cx="50" cy="50" r="44" fill="rgba(255,255,255,0.18)" stroke="url(#banG)" strokeWidth="11" />
    <line x1="19" y1="19" x2="81" y2="81" stroke="url(#banG)" strokeWidth="11" strokeLinecap="butt" />
    <circle cx="50" cy="50" r="48.5" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
  </svg>
);

/** Big Hebrew headline that pops in with a spring and pops out */
const Headline: React.FC<{
  text: string;
  cx: number;
  cy: number;
  size: number;
  color: string;
  inAt: number;
  outAt?: number;
  f: number;
  jitter?: number;
  punch?: boolean;
}> = ({text, cx, cy, size, color, inAt, outAt = 99999, f, jitter = 0, punch}) => {
  const sIn = useSpring(f, inAt, punch ? {damping: 11, stiffness: 260, mass: 0.6} : {damping: 8, stiffness: 200, mass: 0.6});
  const sOut = useSpring(f, outAt, {damping: 20, stiffness: 260});
  if (f < inAt || f > outAt + 12) return null;
  const scaleIn = punch ? interpolate(sIn, [0, 1], [2.6, 1]) : sIn;
  const scale = scaleIn * (1 - sOut);
  const rot = punch ? 0 : interpolate(sIn, [0, 1], [-10, 0]);
  const jx = jitter ? (random(`jx${f}${text}`) - 0.5) * jitter : 0;
  const jy = jitter ? (random(`jy${f}${text}`) - 0.5) * jitter : 0;
  const shake = punch ? impact(f, inAt + 5, 14, 4, 1.9) : 0;
  return (
    <div
      style={{
        position: 'absolute',
        left: cx - 1000,
        top: cy - size,
        width: 2000,
        height: size * 2,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        direction: 'rtl',
        fontFamily: FONT,
        fontWeight: 900,
        fontSize: size,
        lineHeight: 1,
        color,
        letterSpacing: -2,
        whiteSpace: 'nowrap',
        opacity: punch ? interpolate(sIn, [0, 0.25], [0, 1], clamp) : 1,
        transform: `translate(${jx + shake}px, ${jy}px) scale(${scale}) rotate(${rot}deg)`,
      }}
    >
      {text}
    </div>
  );
};

// ---------- main composition ----------
export const NoHeaters: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all([document.fonts.load(`900 100px Rubik`, 'אבג'), document.fonts.load(`700 100px Rubik`, 'אבג')]).then(() =>
      continueRender(handle),
    );
  }, [handle]);

  // =========================================================
  // SCENE 1 (0-120): cold penguin jumps in, shivering
  // =========================================================
  const P1X = 520;
  const jumpT = interpolate(f, [0, 15], [0, 1], clamp);
  const s1x = interpolate(jumpT, [0, 1], [-320, P1X], {easing: Easing.out(Easing.quad)});
  const s1y = f < 15 ? -Math.sin(Math.PI * jumpT) * 300 : 0;
  const land1 = impact(f, 15, 0.28, 5, 0.8);
  const inAir1 = f < 15 ? 0.12 : 0;
  // shiver: frame-random jitter, strong
  const shiverOn = f >= 15 && f < 140 ? 1 : 0;
  const shX = shiverOn * ((random(`sx${f}`) - 0.5) * 22);
  const shR = shiverOn * ((random(`sr${f}`) - 0.5) * 7);
  const shSY = shiverOn * (Math.sin(f * 2.3) * 0.018);

  // =========================================================
  // SCENE 2 (120-240): heater zooms in, penguin hugs it in love
  // =========================================================
  const HX = 900; // heater resting x before the hug
  const heaterIn = interpolate(f, [120, 131], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const hx2 = interpolate(heaterIn, [0, 1], [2250, HX]);
  const hStretch = f >= 120 && f < 131 ? 0.25 * (1 - heaterIn) : 0;
  const hLand = impact(f, 131, 0.22, 4.5, 0.9);
  const hTilt = impact(f, 131, -14, 6, 0.55);

  // penguin anticipates (squash) then leaps onto heater
  const antic = f >= 136 && f < 142 ? interpolate(f, [136, 141], [0, 0.18], clamp) : 0;
  const leapT = interpolate(f, [142, 152], [0, 1], clamp);
  const leapX = interpolate(leapT, [0, 1], [P1X, 600]);
  const leapY = f >= 142 && f < 152 ? -Math.sin(Math.PI * leapT) * 180 : 0;

  const HUGX = 620;
  const hugLand = impact(f, 152, 0.3, 5, 0.85);
  const hugPop = useSpring(f, 152, {damping: 7, stiffness: 220, mass: 0.6});
  const heartbeat = f >= 160 ? Math.pow(Math.max(0, Math.sin((f - 160) * 0.42)), 6) * 0.05 : 0;
  const sway = f >= 152 ? Math.sin((f - 152) * 0.16) * 4 : 0;

  // comic zoom on the face (stage camera)
  const zIn = useSpring(f, 172, {damping: 12, stiffness: 160});
  const zOut = useSpring(f, 238, {damping: 16, stiffness: 220});
  const zoom = 1 + 0.28 * zIn * (1 - zOut);
  const zoomOrigin = {x: HUGX - 120, y: FLOOR - 560};

  // =========================================================
  // SCENE 3 (240-360): ban sign slams down, penguin in shock
  // =========================================================
  const SLAM = 252;
  const H3X = 770; // heater x after being knocked out of the hug
  const banDrop = interpolate(f, [240, SLAM], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
  const banLand = impact(f, SLAM, 0.2, 4, 1.0);
  const shake = f >= SLAM && f < SLAM + 16 ? impact(f, SLAM, 22, 4, 2.1) : 0;
  const shakeY = f >= SLAM && f < SLAM + 16 ? impact(f, SLAM, 12, 4, 2.7) : 0;

  const knock = useSpring(f, SLAM, {damping: 10, stiffness: 170, mass: 0.7});
  const heaterX3 = interpolate(knock, [0, 1], [HUGX + 60, H3X]);
  const heaterHop = f >= SLAM && f < SLAM + 14 ? -Math.sin((Math.PI * (f - SLAM)) / 14) * 120 : 0;

  const SHX = 320;
  const shockPop = useSpring(f, SLAM + 1, {damping: 6, stiffness: 240, mass: 0.6});
  const shockJump = f >= SLAM + 1 && f < SLAM + 13 ? -Math.sin((Math.PI * (f - SLAM - 1)) / 12) * 140 : 0;
  const shockLand = impact(f, SLAM + 13, 0.25, 4, 0.9);
  const shockTremble = f > SLAM + 18 && f < 360 ? (random(`st${f}`) - 0.5) * 6 : 0;

  // =========================================================
  // SCENE 4 (360-600): heater leaves, cozy penguin, main message
  // =========================================================
  const heaterExit = interpolate(f, [360, 376], [0, 1], {...clamp, easing: Easing.in(Easing.back(2))});
  const BADGE = {x: 1665, y: 470};
  const badgeT = useSpring(f, 362, {damping: 12, stiffness: 150});
  const badgeHeaterPop = useSpring(f, 378, {damping: 8, stiffness: 200, mass: 0.6});

  const BLX = 360;
  const blanketPop = interpolate(f, [372, 384], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const blanketY = f >= 372 && f < 384 ? interpolate(blanketPop, [0, 1], [700, 0]) : 0;
  const blanketLand = impact(f, 384, 0.24, 5, 0.85);
  const breathe = Math.sin(f * 0.11) * 0.012;
  const hop = f >= 384 ? Math.max(0, Math.sin(((f - 384) % 75) * (Math.PI / 14))) * ((f - 384) % 75 < 14 ? 1 : 0) : 0;

  // loop out (last 8 frames): everything pops away, back to the clean background
  const outro = interpolate(f, [591, 599], [1, 0], {...clamp, easing: Easing.in(Easing.cubic)});

  // ----------------------------- stage layer -----------------------------
  const stage = (
    <AbsoluteFill
      style={{
        transformOrigin: `${zoomOrigin.x}px ${zoomOrigin.y}px`,
        transform: `translate(${shake}px, ${shakeY}px) scale(${zoom})`,
      }}
    >
      {/* SCENE 1 & first half of 2: shivering penguin */}
      {f < 152 && (
        <Char
          asset={A.cold}
          x={f < 142 ? s1x + shX : leapX}
          y={f < 142 ? s1y : leapY}
          height={640}
          sx={1 - inAir1 + land1 * 0.8 + antic * 0.7 + (f >= 142 ? -0.08 : 0)}
          sy={1 + inAir1 - land1 + shSY - antic + (f >= 142 ? 0.1 : 0)}
          rot={shR + (f >= 142 ? 8 : 0)}
        />
      )}

      {/* heater arrives (scene 2) */}
      {f >= 120 && f < 152 && (
        <Char asset={A.heater} x={hx2} height={360} sx={1 + hStretch + hLand * 0.6} sy={1 - hStretch * 0.5 - hLand} rot={hTilt} />
      )}

      {/* hug */}
      {f >= 152 && f < SLAM && (
        <Char
          asset={A.hug}
          x={HUGX}
          height={660 * interpolate(hugPop, [0, 1], [0.85, 1])}
          sx={1 + hugLand * 0.8 + heartbeat}
          sy={1 - hugLand + heartbeat}
          rot={sway}
          flip
        />
      )}

      {/* shock */}
      {f >= SLAM && f < 362 && (
        <Char
          asset={A.shock}
          x={SHX + shockTremble}
          y={shockJump}
          height={540 * interpolate(shockPop, [0, 1], [0.7, 1])}
          sx={1 + shockLand * 0.8 - (shockJump < 0 ? 0.08 : 0)}
          sy={1 - shockLand + (shockJump < 0 ? 0.12 : 0)}
        />
      )}
      {/* shocked penguin leaves quickly before cozy version arrives */}
      {f >= 362 && f < 372 && (
        <Char asset={A.shock} x={SHX} y={interpolate(f, [362, 371], [0, 800], clamp)} height={540} sx={0.9} sy={1.12} />
      )}

      {/* heater knocked out of the hug + exiting */}
      {f >= SLAM && f < 380 && (
        <Char
          asset={A.heater}
          x={heaterX3 + heaterExit * 120}
          y={heaterHop + heaterExit * 900}
          height={330}
          rot={impact(f, SLAM, 18, 6, 0.6) + heaterExit * 40}
          sx={1 + impact(f, SLAM + 14, 0.18, 4, 0.9) * 0.6}
          sy={1 - impact(f, SLAM + 14, 0.18, 4, 0.9)}
          shadow={heaterExit < 0.3}
        />
      )}

      {/* ban sign: falls onto the heater in the penguin's arms, rides with it, then becomes the side badge */}
      {f >= 240 && f < 362 && (
        <BanSign
          cx={f < SLAM ? HUGX + 60 : heaterX3}
          cy={f < SLAM ? interpolate(banDrop, [0, 1], [-400, FLOOR - 330]) : FLOOR - 172 + heaterHop}
          d={f < SLAM ? 380 : 410}
          scale={1 + banLand}
          rot={f < SLAM ? interpolate(banDrop, [0, 1], [-30, 0]) : impact(f, SLAM, 10, 6, 0.6)}
        />
      )}
    </AbsoluteFill>
  );

  // scene 4 (not affected by camera)
  const badgeX = interpolate(badgeT, [0, 1], [H3X, BADGE.x]);
  const badgeY = interpolate(badgeT, [0, 1], [FLOOR - 172, BADGE.y]);
  const badgeD = interpolate(badgeT, [0, 1], [410, 330]);

  const scene4 = f >= 362 && (
    <AbsoluteFill style={{transform: `scale(${outro})`, transformOrigin: '50% 55%', opacity: outro > 0.02 ? 1 : 0}}>
      {/* badge: mini heater inside the ban ring */}
      <div style={{position: 'absolute', left: 0, top: 0}}>
        {f >= 378 && (
          <Img
            src={staticFile(A.heater.src)}
            style={{
              position: 'absolute',
              left: BADGE.x - 75,
              top: BADGE.y - 110,
              width: 150,
              height: 220,
              transform: `scale(${badgeHeaterPop})`,
              opacity: 0.95,
            }}
          />
        )}
        <BanSign cx={badgeX} cy={badgeY} d={badgeD} rot={Math.sin(f * 0.07) * 2} />
      </div>

      {/* cozy penguin */}
      {f >= 372 && (
        <Char
          asset={A.blanket}
          x={BLX}
          y={blanketY - hop * 40}
          height={600}
          sx={1 + blanketLand * 0.8 + breathe - (f < 384 ? 0.08 : 0)}
          sy={1 - blanketLand - breathe + (f < 384 ? 0.12 : 0)}
          rot={Math.sin(f * 0.06) * 1.5}
        />
      )}
    </AbsoluteFill>
  );

  // ----------------------------- message block -----------------------------
  const MSG_CX = 1015;
  const line = (i: number) => {
    const s = spring({frame: f - (384 + i * 7), fps, config: {damping: 9, stiffness: 190, mass: 0.6}});
    return {
      opacity: interpolate(s, [0, 0.3], [0, 1], clamp),
      transform: `translateY(${interpolate(s, [0, 1], [70, 0])}px) scale(${interpolate(s, [0, 1], [0.55, 1])})`,
    };
  };
  const pillS = spring({frame: f - 412, fps, config: {damping: 10, stiffness: 160, mass: 0.7}});

  const message = f >= 380 && (
    <AbsoluteFill style={{transform: `scale(${outro})`, transformOrigin: `${MSG_CX}px 520px`}}>
      <div
        style={{
          position: 'absolute',
          left: MSG_CX - 520,
          top: 150,
          width: 1040,
          direction: 'rtl',
          textAlign: 'center',
          fontFamily: FONT,
          fontWeight: 900,
          color: NAVY,
          lineHeight: 1.02,
          letterSpacing: -2,
        }}
      >
        <div style={{fontSize: 150, ...line(0)}}>
          <span style={{color: RED}}>אסור</span> להשתמש
        </div>
        <div style={{fontSize: 150, ...line(1)}}>במפזרי חום</div>
        <div style={{fontSize: 150, ...line(2)}}>במשרדים!</div>
        <div
          style={{
            marginTop: 44,
            display: 'inline-block',
            background: GREEN,
            color: 'white',
            fontWeight: 700,
            fontSize: 58,
            letterSpacing: 0,
            padding: '18px 54px 24px',
            borderRadius: 999,
            boxShadow: '0 14px 30px rgba(0,80,40,0.25)',
            opacity: interpolate(pillS, [0, 0.3], [0, 1], clamp),
            transform: `scale(${pillS})`,
          }}
        >
          שומרים על הבטיחות של כולנו
        </div>
      </div>
    </AbsoluteFill>
  );

  // ----------------------------- headlines (scenes 1-3) -----------------------------
    return (
    <AbsoluteFill style={{background: BG, overflow: 'hidden'}}>
      {stage}
      {scene4}

      {/* scene 1 */}
      <Headline f={f} text="קר לכם?" cx={1330} cy={480} size={270} color={NAVY} inAt={20} outAt={118} jitter={f > 30 ? 5 : 0} />
      {/* scene 2 */}
      <Headline f={f} text="אל תתלהבו…" cx={1320} cy={470} size={150} color={NAVY} inAt={158} outAt={236} />
      {/* scene 3 */}
      <Headline f={f} text="מפזרי חום?" cx={1450} cy={360} size={135} color={NAVY} inAt={264} outAt={356} />
      <Headline f={f} text="מחוץ לתחום!" cx={1450} cy={590} size={160} color={RED} inAt={292} outAt={356} punch />

      {message}
    </AbsoluteFill>
  );
};
