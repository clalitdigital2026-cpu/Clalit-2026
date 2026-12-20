import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { SmartImage } from '../components/SmartImage';
import { GlowDefs, ServerIcon, seeded, useSvgId } from '../visuals/common';

/* ------------------------------------------------------------------ */
/* Shared clock                                                        */
/* ------------------------------------------------------------------ */

function useClock(running = true) {
  const [t, setT] = useState(0);
  useEffect(() => {
    if (!running) return;
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      setT((now - t0) / 1000);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [running]);
  return t;
}

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/* ------------------------------------------------------------------ */
/* Scene: a southern clinic linked to the systems through the sky      */
/* ------------------------------------------------------------------ */

const VW = 1600;
const VH = 560;
const HORIZON = 372;
const CLINIC = { x: 1170, y: 452 };
const DISH = { x: 1196, y: 380 };
const STATION = { x: 560, y: 418 };
const DC = { x: 190, y: 452 };
const GROUND_Y = 496;

/** Satellites travel right to left along a shallow arc. */
const SAT_COUNT = 7;
const SAT_GAP = 1880 / SAT_COUNT;
const SAT_SPEED = 46;
function satPos(i: number, t: number) {
  const raw = (i * SAT_GAP + 2000 - t * SAT_SPEED) % 1880;
  const x = raw - 140;
  const u = (x - 880) / 980;
  return { x, y: 92 + u * u * 230 };
}

function Satellite({ x, y, s = 1, active }: { x: number; y: number; s?: number; active?: boolean }) {
  const col = active ? '#eafcff' : '#9fd8ff';
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(-12)`}>
      <rect x={-34} y={-7} width={24} height={14} rx={2} fill="#123a7a" stroke={col} strokeWidth={1.6} />
      <rect x={10} y={-7} width={24} height={14} rx={2} fill="#123a7a" stroke={col} strokeWidth={1.6} />
      <path d="M-28 -7 V7 M-22 -7 V7 M-16 -7 V7 M16 -7 V7 M22 -7 V7 M28 -7 V7" stroke={col} strokeOpacity={0.45} strokeWidth={1} />
      <rect x={-9} y={-9} width={18} height={18} rx={4} fill="#0b1f45" stroke={col} strokeWidth={2} />
      <circle r={3} fill={active ? '#6fe04c' : '#5aa9ff'} />
    </g>
  );
}

/** Desert ridges drawn as glowing wireframe contours. */
function useRidges() {
  return useMemo(() => {
    const rnd = seeded(41);
    return [0, 1, 2].map((layer) => {
      const base = HORIZON + layer * 16;
      const amp = 44 - layer * 12;
      const ph = rnd() * 10;
      let d = `M0 ${VH}`;
      for (let x = 0; x <= VW; x += 20) {
        const y = base - Math.max(0, Math.sin(x / 210 + ph) * amp + Math.sin(x / 77 + ph * 2) * amp * 0.25);
        d += ` L${x} ${y.toFixed(1)}`;
      }
      d += ` L${VW} ${VH} Z`;
      return d;
    });
  }, []);
}

function useStars() {
  return useMemo(() => {
    const rnd = seeded(7);
    return Array.from({ length: 90 }, () => ({ x: rnd() * VW, y: rnd() * (HORIZON - 60), r: rnd() * 1.4 + 0.3, ph: rnd() * 6 }));
  }, []);
}

/** Polyline helper: point at fraction f of a list of points. */
function along(pts: { x: number; y: number }[], f: number) {
  const segs = pts.slice(1).map((p, i) => Math.hypot(p.x - pts[i].x, p.y - pts[i].y));
  const total = segs.reduce((s, v) => s + v, 0);
  let d = (((f % 1) + 1) % 1) * total;
  for (let i = 0; i < segs.length; i++) {
    if (d <= segs[i]) {
      const k = segs[i] ? d / segs[i] : 0;
      return { x: lerp(pts[i].x, pts[i + 1].x, k), y: lerp(pts[i].y, pts[i + 1].y, k) };
    }
    d -= segs[i];
  }
  return pts[pts.length - 1];
}

function Ecg({ x, y, w, t, color }: { x: number; y: number; w: number; t: number; color: string }) {
  const pts: string[] = [];
  for (let i = 0; i <= 80; i++) {
    const px = (i / 80) * w;
    const ph = ((px / w) * 3 - t * 0.9) % 1;
    const q = ph < 0 ? ph + 1 : ph;
    const py = q < 0.06 ? -Math.sin((q / 0.06) * Math.PI) * 14 : q < 0.1 ? Math.sin(((q - 0.06) / 0.04) * Math.PI) * 6 : 0;
    pts.push(`${(x + px).toFixed(1)},${(y + py).toFixed(1)}`);
  }
  return <polyline points={pts.join(' ')} fill="none" stroke={color} strokeWidth={2.2} strokeLinejoin="round" />;
}

export function StarlinkScene({ compact = false, groundDown = false }: { compact?: boolean; groundDown?: boolean }) {
  const id = useSvgId();
  const t = useClock();
  const ridges = useRidges();
  const stars = useStars();

  const sats = Array.from({ length: SAT_COUNT }, (_, i) => satPos(i, t));
  // the link uses the satellite nearest to the middle of clinic and ground station
  const mid = (DISH.x + STATION.x) / 2 + 60;
  let li = 0;
  sats.forEach((s, i) => {
    if (Math.abs(s.x - mid) < Math.abs(sats[li].x - mid)) li = i;
  });
  const L = sats[li];
  const linkA = 1 - Math.min(1, Math.max(0, (Math.abs(L.x - mid) - 70) / 70));

  const skyPath = [{ x: CLINIC.x, y: CLINIC.y - 30 }, DISH, L, STATION, { x: STATION.x, y: GROUND_Y }, { x: DC.x, y: GROUND_Y }];
  const groundPts = [
    { x: CLINIC.x, y: CLINIC.y + 20 },
    { x: CLINIC.x, y: GROUND_Y + 22 },
    { x: DC.x, y: GROUND_Y + 22 },
    { x: DC.x, y: DC.y + 20 },
  ];
  const BREAK_X = 860;

  const skyCol = '#6fe04c';
  const groundCol = groundDown ? '#ff5a6a' : '#38d6ff';
  const vb = compact ? '360 40 1060 500' : `0 0 ${VW} ${VH}`;

  return (
    <svg viewBox={vb} className="viz starlink-scene" preserveAspectRatio="xMidYMid meet">
      <defs>
        <GlowDefs id={id} std={5} />
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#020a22" />
          <stop offset="0.7" stopColor="#0a2a66" />
          <stop offset="1" stopColor="#1a4f8f" />
        </linearGradient>
        <linearGradient id={`${id}-sand`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0d2f63" />
          <stop offset="1" stopColor="#04132f" />
        </linearGradient>
        <linearGradient id={`${id}-beam`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={skyCol} stopOpacity="0.05" />
          <stop offset="1" stopColor={skyCol} stopOpacity="0.4" />
        </linearGradient>
        <radialGradient id={`${id}-sun`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#5aa9ff" stopOpacity="0.45" />
          <stop offset="1" stopColor="#5aa9ff" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* sky */}
      <rect width={VW} height={VH} fill={`url(#${id}-sky)`} />
      <ellipse cx={880} cy={HORIZON} rx={760} ry={140} fill={`url(#${id}-sun)`} />
      {stars.map((s, i) => (
        <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#cfe7ff" opacity={0.35 + 0.35 * Math.sin(t * 1.5 + s.ph)} />
      ))}

      {/* orbit guide */}
      <path
        d={Array.from({ length: 60 }, (_, i) => {
          const x = -140 + (i / 59) * 1880;
          const u = (x - 880) / 980;
          return `${i ? 'L' : 'M'}${x.toFixed(0)} ${(92 + u * u * 230).toFixed(1)}`;
        }).join(' ')}
        fill="none"
        stroke="#9fd8ff"
        strokeOpacity={0.22}
        strokeWidth={1.5}
        strokeDasharray="4 10"
      />

      {/* coverage cone from the linked satellite */}
      <path
        d={`M${L.x} ${L.y} L${DISH.x - 90} ${DISH.y + 40} L${DISH.x + 90} ${DISH.y + 40} Z`}
        fill={`url(#${id}-beam)`}
        opacity={linkA * (groundDown ? 1 : 0.7)}
      />
      <path
        d={`M${L.x} ${L.y} L${STATION.x - 60} ${STATION.y + 20} L${STATION.x + 60} ${STATION.y + 20} Z`}
        fill={`url(#${id}-beam)`}
        opacity={linkA * 0.5}
      />

      {/* satellites */}
      {sats.map((s, i) => (
        <Satellite key={i} x={s.x} y={s.y} s={compact ? 1.25 : 1} active={i === li && linkA > 0.4} />
      ))}

      {/* sky link lines */}
      <g filter={`url(#${id}-glow)`} opacity={linkA}>
        <line x1={DISH.x} y1={DISH.y} x2={L.x} y2={L.y} stroke={skyCol} strokeWidth={groundDown ? 3.5 : 2.5} />
        <line x1={L.x} y1={L.y} x2={STATION.x} y2={STATION.y} stroke={skyCol} strokeWidth={groundDown ? 3.5 : 2.5} />
      </g>

      {/* ground */}
      {ridges.map((d, i) => (
        <path key={i} d={d} fill={`url(#${id}-sand)`} stroke="#38d6ff" strokeOpacity={0.35 - i * 0.08} strokeWidth={1.5} />
      ))}
      {Array.from({ length: 12 }, (_, i) => (
        <line key={i} x1={VW / 2} y1={HORIZON + 30} x2={-600 + i * 255} y2={VH} stroke="#38d6ff" strokeOpacity={0.07} />
      ))}

      {/* ground cable (underground) */}
      <polyline
        points={groundPts.map((p) => `${p.x},${p.y}`).join(' ')}
        fill="none"
        stroke={groundCol}
        strokeOpacity={groundDown ? 0.9 : 0.55}
        strokeWidth={2.5}
        strokeDasharray={groundDown ? '6 8' : '0'}
      />
      {groundDown && (
        <g transform={`translate(${BREAK_X} ${GROUND_Y + 22})`} filter={`url(#${id}-glow)`}>
          <circle r={22} fill="#2a0712" stroke="#ff5a6a" strokeWidth={2.5} opacity={0.6 + 0.4 * Math.sin(t * 8)} />
          <path d="M-9 -9 L9 9 M9 -9 L-9 9" stroke="#ff8a96" strokeWidth={3.5} strokeLinecap="round" />
        </g>
      )}

      {/* ground station */}
      <g transform={`translate(${STATION.x} ${STATION.y})`}>
        <path d="M-26 34 L0 2 L26 34" fill="none" stroke="#9fd8ff" strokeWidth={2.5} />
        <path d="M-30 -6 A34 34 0 0 0 30 -6 Z" transform="rotate(-25)" fill="#0b1f45" stroke="#9fd8ff" strokeWidth={2.5} />
        <circle r={4} fill={skyCol} opacity={linkA} />
      </g>

      {/* Clalit systems */}
      <g transform={`translate(${DC.x} ${DC.y - 6})`}>
        <rect x={-46} y={-44} width={92} height={70} rx={10} fill="#0b1f45" stroke="#5aa9ff" strokeWidth={2} />
        <ServerIcon x={-18} y={-10} s={1.3} color="#9fd8ff" />
        <ServerIcon x={18} y={-10} s={1.3} color="#9fd8ff" />
      </g>

      {/* the clinic */}
      <g transform={`translate(${CLINIC.x} ${CLINIC.y})`}>
        <rect x={-88} y={-70} width={176} height={92} rx={8} fill="#0b1f45" stroke="#9fd8ff" strokeWidth={2.5} />
        <path d="M-88 -70 L-70 -84 H70 L88 -70" fill="none" stroke="#9fd8ff" strokeWidth={2} />
        {[-60, -28, 28, 60].map((x) => (
          <rect key={x} x={x - 10} y={-48} width={20} height={20} rx={3} fill="#38d6ff" fillOpacity={0.25} stroke="#38d6ff" strokeOpacity={0.6} />
        ))}
        <rect x={-14} y={-14} width={28} height={36} rx={3} fill="#071634" stroke="#9fd8ff" strokeWidth={1.5} />
        <g transform="translate(0 -52)">
          <rect x={-4} y={-12} width={8} height={24} rx={1.5} fill="#6fe04c" />
          <rect x={-12} y={-4} width={24} height={8} rx={1.5} fill="#6fe04c" />
        </g>
      </g>
      {/* the dish on the roof, facing the sky */}
      <g transform={`translate(${DISH.x} ${DISH.y})`}>
        <line x1={0} y1={0} x2={0} y2={-DISH.y + CLINIC.y - 84} stroke="#cfe7ff" strokeWidth={4} />
        <g transform={`rotate(${-18 + (L.x - DISH.x) * 0.012})`}>
          <rect x={-34} y={-24} width={68} height={10} rx={3} fill="#eaf4ff" stroke="#9fd8ff" strokeWidth={1.5} filter={`url(#${id}-glow)`} />
        </g>
      </g>

      {/* traffic */}
      {Array.from({ length: 6 }, (_, k) => {
        const p = along(skyPath, t * 0.16 + k / 6);
        return <circle key={`s${k}`} cx={p.x} cy={p.y} r={5} fill="#d8ffc8" opacity={linkA} filter={`url(#${id}-glow)`} />;
      })}
      {!groundDown &&
        Array.from({ length: 5 }, (_, k) => {
          const p = along(groundPts, t * 0.14 + k / 5);
          return <circle key={`g${k}`} cx={p.x} cy={p.y} r={4} fill="#bff6ff" filter={`url(#${id}-glow)`} />;
        })}

      {/* patient care keeps going */}
      {!compact && <Ecg x={CLINIC.x - 90} y={CLINIC.y + 62} w={180} t={t} color="#6fe04c" />}

      {/* labels */}
      {!compact && (
        <g fontSize={19} fontWeight={600} textAnchor="middle" fill="#dbeaff">
          <text x={CLINIC.x} y={CLINIC.y + 98}>
            מרפאת אל אטרש · דרום
          </text>
          <text x={DC.x} y={DC.y + 60}>
            מערכות כללית
          </text>
          <text x={STATION.x} y={STATION.y + 66}>
            תחנת קרקע
          </text>
          <text x={L.x} y={L.y - 26} fill={skyCol} opacity={linkA} fontSize={17}>
            לוויין Starlink
          </text>
          <text x={BREAK_X} y={GROUND_Y + 50} fill={groundCol} fontSize={16} opacity={0.9}>
            {groundDown ? 'תקלה בתקשורת הקרקעית' : 'תקשורת קרקעית'}
          </text>
        </g>
      )}
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Chapter 1: from the sky to the clinic (interactive)                 */
/* ------------------------------------------------------------------ */

export function StarlinkSky() {
  const [down, setDown] = useState(false);
  const [manual, setManual] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  // demo runs by itself until someone presses the button
  useEffect(() => {
    if (manual) return;
    timer.current = window.setInterval(() => setDown((d) => !d), 6500);
    return () => window.clearInterval(timer.current);
  }, [manual]);

  const rows = [
    { l: 'תקשורת קרקעית', v: down ? 'תקלה' : 'פעילה', c: down ? 'bad' : 'ok' },
    { l: 'תקשורת לוויינית', v: 'פעילה', c: 'ok' },
    { l: 'המרפאה', v: 'מחוברת', c: 'ok' },
  ];

  return (
    <div className="sl-sky">
      <StarlinkScene groundDown={down} />
      <motion.div className="sl-status" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
        <div className="sl-status-title">מצב החיבור</div>
        {rows.map((r) => (
          <div key={r.l} className={`sl-row ${r.c}`}>
            <span className="sl-dot" />
            <span>{r.l}</span>
            <b>{r.v}</b>
          </div>
        ))}
        <div className={`sl-care ${down ? 'pulse' : ''}`}>הטיפול במטופלים נמשך</div>
      </motion.div>
      <button
        className={`btn sl-toggle ${down ? 'btn-ghost' : 'btn-primary'}`}
        onClick={() => {
          setManual(true);
          setDown((d) => !d);
        }}
      >
        {down ? 'החזרת התקשורת הקרקעית' : 'הדמיית תקלה בתקשורת הקרקעית'}
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Chapter 2: why there (topographic map of the south)                 */
/* ------------------------------------------------------------------ */

export function StarlinkWhere() {
  const id = useSvgId();
  const t = useClock();
  const contours = useMemo(() => {
    const rnd = seeded(12);
    const centers = [
      { x: 170, y: 150 },
      { x: 470, y: 330 },
      { x: 120, y: 380 },
      { x: 520, y: 110 },
    ];
    const out: string[] = [];
    centers.forEach((c) => {
      const ph = rnd() * 6;
      for (let k = 1; k <= 7; k++) {
        const r = k * 26;
        let d = '';
        for (let i = 0; i <= 64; i++) {
          const a = (i / 64) * Math.PI * 2;
          const rr = r * (1 + 0.16 * Math.sin(a * 3 + ph + k * 0.3) + 0.08 * Math.sin(a * 5 + ph));
          d += `${i ? 'L' : 'M'}${(c.x + Math.cos(a) * rr * 1.2).toFixed(1)} ${(c.y + Math.sin(a) * rr * 0.8).toFixed(1)}`;
        }
        out.push(d + 'Z');
      }
    });
    return out;
  }, []);
  const villages = useMemo(() => {
    const rnd = seeded(5);
    return Array.from({ length: 26 }, () => ({ x: 40 + rnd() * 560, y: 60 + rnd() * 360 }));
  }, []);
  const P = { x: 330, y: 250 };
  const sat = { x: 330 + Math.sin(t * 0.4) * 60, y: 40 };
  return (
    <svg viewBox="0 0 640 470" className="viz" preserveAspectRatio="xMidYMid meet">
      <defs>
        <GlowDefs id={id} std={5} />
        <radialGradient id={`${id}-cov`}>
          <stop offset="0" stopColor="#6fe04c" stopOpacity="0.35" />
          <stop offset="1" stopColor="#6fe04c" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-cone`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6fe04c" stopOpacity="0.05" />
          <stop offset="1" stopColor="#6fe04c" stopOpacity="0.3" />
        </linearGradient>
        <clipPath id={`${id}-clip`}>
          <rect x={10} y={20} width={620} height={430} rx={20} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id}-clip)`}>
        {contours.map((d, i) => (
          <path key={i} d={d} fill="none" stroke="#38d6ff" strokeOpacity={0.12 + (i % 7) * 0.02} strokeWidth={1.2} />
        ))}
        {/* unstable ground links between settlements */}
        {villages.slice(0, 10).map((v, i) => {
          const w = villages[(i * 7 + 3) % villages.length];
          const on = Math.sin(t * 2 + i * 1.7) > -0.2;
          return <line key={i} x1={v.x} y1={v.y} x2={w.x} y2={w.y} stroke={on ? '#38d6ff' : '#ff5a6a'} strokeOpacity={on ? 0.25 : 0.6} strokeDasharray="5 7" />;
        })}
        {villages.map((v, i) => (
          <circle key={i} cx={v.x} cy={v.y} r={3} fill="#9fd8ff" opacity={0.6} />
        ))}
      </g>
      <circle cx={P.x} cy={P.y} r={130} fill={`url(#${id}-cov)`} />
      <path d={`M${sat.x} ${sat.y} L${P.x - 60} ${P.y} L${P.x + 60} ${P.y} Z`} fill={`url(#${id}-cone)`} />
      <Satellite x={sat.x} y={sat.y} active />
      {[0, 1, 2].map((k) => {
        const ph = (t * 0.6 + k / 3) % 1;
        return <circle key={k} cx={P.x} cy={P.y} r={14 + ph * 70} fill="none" stroke="#6fe04c" strokeWidth={2} opacity={1 - ph} />;
      })}
      <g transform={`translate(${P.x} ${P.y})`} filter={`url(#${id}-glow)`}>
        <path d="M0 0 C-16 -18 -16 -40 0 -44 C16 -40 16 -18 0 0 Z" fill="#6fe04c" />
        <circle cy={-30} r={7} fill="#04132f" />
      </g>
      <g fontSize={18} fontWeight={700} textAnchor="middle" fill="#eaf4ff">
        <text x={P.x} y={P.y + 34}>
          מרפאת אל אטרש
        </text>
        <text x={P.x} y={P.y + 56} fontSize={15} fontWeight={500} fill="#b9d3ea">
          הפזורה הבדואית בדרום
        </text>
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Chapter 3: photos from the field                                    */
/* ------------------------------------------------------------------ */

export function StarlinkPhotos() {
  return (
    <div className="sl-photos">
      <motion.div className="frame sl-photo tall" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <SmartImage mediaKey="starlink/team" alt="הצוות עם צלחת התקשורת הלוויינית" fallback={<div />} tag={false} />
        <span className="frame-cap">רגע לפני ההתקנה</span>
      </motion.div>
      <motion.div className="frame sl-photo" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}>
        <SmartImage mediaKey="starlink/dish" alt="צלחת התקשורת הלוויינית" fallback={<div />} tag={false} />
        <span className="frame-cap">צלחת התקשורת הלוויינית</span>
      </motion.div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Chapter 4: voices and partners                                      */
/* ------------------------------------------------------------------ */

const QUOTES = [
  { q: 'חדשנות אמיתית נמדדת ביכולת להפוך טכנולוגיה מתקדמת לפתרון מעשי בשטח.', n: 'תומר דביר', r: 'המנהל הטכנולוגי הראשי (CTO) בכללית' },
  {
    q: 'שילוב תקשורת לוויינית לראשונה בארגון הוא צעד משמעותי בגיוון תשתיות התקשורת ובהבטחת זמינות השירותים הרפואיים בשגרה ובחירום.',
    n: 'אבי עטיה',
    r: 'סמנכ״ל וראש מערך מערכות מידע ודיגיטל בכללית (CIO)',
  },
];
const PARTNERS = ['צוות מרפאת אל אטרש', 'מחוז דרום', 'חטיבת מערכות מידע ודיגיטל', 'קבוצת ה-CTO', 'צוותי התשתיות והתקשורת בכללית', 'Spotnet'];

export function StarlinkVoices() {
  return (
    <div className="sl-voices">
      <div className="sl-quotes">
        {QUOTES.map((x, i) => (
          <motion.figure key={x.n} className="sl-quote" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 + i * 0.15 }}>
            <span className="sl-qmark">”</span>
            <blockquote>{x.q}</blockquote>
            <figcaption>
              <b>{x.n}</b>
              <span>{x.r}</span>
            </figcaption>
          </motion.figure>
        ))}
      </div>
      <div className="sl-partners">
        <div className="sl-partners-title">המהלך התאפשר בזכות שיתוף פעולה בין</div>
        <div className="sl-chips">
          {PARTNERS.map((p, i) => (
            <motion.span key={p} className="sl-chip" dir="auto" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.6 + i * 0.07 }}>
              {p}
            </motion.span>
          ))}
        </div>
      </div>
    </div>
  );
}
