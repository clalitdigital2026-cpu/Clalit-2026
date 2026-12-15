import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { SmartImage } from '../components/SmartImage';
import { CartoonScene, CureCardViz } from '../visuals/CureViz';
import { useSvgId } from '../visuals/common';
import { useCountUp } from './useCountUp';

/* ------------------------------------------------------------------ */
/* Chapter 1: meet CureSight (original images from slides 6, 9, 12)    */
/* ------------------------------------------------------------------ */

function ChildIllustration() {
  const id = useSvgId();
  return (
    <svg viewBox="0 0 400 300" className="viz" preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id={`${id}-l`} cx="0.7" cy="0.4">
          <stop offset="0" stopColor="#4be3a0" stopOpacity=".45" />
          <stop offset="1" stopColor="#061a44" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${id}-s`}>
          <rect x={232} y={92} width={136} height={92} rx={4} />
        </clipPath>
      </defs>
      <rect width={400} height={300} fill="#0a2352" />
      <rect width={400} height={300} fill={`url(#${id}-l)`} />
      <rect x={0} y={236} width={400} height={64} fill="#0d2d63" />
      {/* tablet on stand */}
      <rect x={224} y={84} width={152} height={108} rx={10} fill="#0c1730" stroke="#4be3a0" strokeWidth={2} />
      <g clipPath={`url(#${id}-s)`}>
        <g transform="translate(232 92) scale(0.34 0.354)">
          <CartoonScene id={id} />
        </g>
      </g>
      <path d="M300 192 L290 236 H310 Z" fill="#14306a" />
      {/* child seen from the side */}
      <g>
        <path d="M60 300 C60 230 90 205 130 205 C170 205 196 230 196 300 Z" fill="#ff8a5c" />
        <circle cx={130} cy={160} r={44} fill="#f2c9a5" />
        <path d="M86 158 C84 112 128 100 160 116 C178 126 176 148 172 156 C160 140 120 132 96 150 Z" fill="#4a2f22" />
        <circle cx={160} cy={162} r={4} fill="#1a1a2e" />
        <path d="M156 186 Q164 190 170 184" stroke="#9b5b48" strokeWidth={2.5} fill="none" />
      </g>
      {/* gaze line */}
      <path d="M166 162 L232 138" stroke="#4be3a0" strokeWidth={2} strokeDasharray="4 6" className="flow-dash" />
    </svg>
  );
}

function TrackingIllustration() {
  return (
    <svg viewBox="0 0 400 300" className="viz" preserveAspectRatio="xMidYMid slice">
      <rect width={400} height={300} fill="#0a2352" />
      {[130, 270].map((x, i) => (
        <g key={x} transform={`translate(${x} 150)`}>
          <path d="M-60 0 Q0 -44 60 0 Q0 44 -60 0 Z" fill="#eaf6ff" />
          <g>
            <animateTransform attributeName="transform" type="translate" values="-12 0; 14 -4; 0 6; -12 0" dur="5s" repeatCount="indefinite" />
            <circle r={19} fill={i ? '#2f7d5a' : '#2a6aa8'} />
            <circle r={9} fill="#0a1020" />
            <path d="M-30 0 H-22 M22 0 H30 M0 -30 V-22 M0 22 V30" stroke="#4be3a0" strokeWidth={2.5} />
            <circle r={26} fill="none" stroke="#4be3a0" strokeWidth={2} />
          </g>
        </g>
      ))}
      <text x={200} y={260} textAnchor="middle" fontSize={18} fill="#c8ffe6" fontWeight={600}>
        Eye Tracking
      </text>
    </svg>
  );
}

export function CureIntro() {
  return (
    <div className="cure-intro">
      <motion.div className="frame frame-main" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15, duration: 0.6 }}>
        <SmartImage mediaKey="curesight/slide-06" alt="מכשיר CureSight" fallback={<CureCardViz mode="hero" />} fit="contain" />
        <span className="frame-cap">המכשיר</span>
      </motion.div>
      <motion.div className="frame frame-a" initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3, duration: 0.6 }}>
        <SmartImage mediaKey="curesight/slide-09" alt="ילד משתמש ב-CureSight" fallback={<ChildIllustration />} />
        <span className="frame-cap">צפייה בבית</span>
      </motion.div>
      <motion.div className="frame frame-b" initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.45, duration: 0.6 }}>
        <SmartImage mediaKey="curesight/slide-12" alt="מעקב אחר תנועות העיניים" fallback={<TrackingIllustration />} />
        <span className="frame-cap">מעקב עיניים</span>
      </motion.div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Chapter 2: interactive dichoptic demo                               */
/* ------------------------------------------------------------------ */

function Eye({ gx, gy, label, lazy }: { gx: number; gy: number; label: string; lazy?: boolean }) {
  return (
    <div className="demo-eye">
      <svg viewBox="-70 -36 140 72" width={150} height={78}>
        <path d="M-64 0 Q0 -50 64 0 Q0 50 -64 0 Z" fill="#eaf6ff" stroke={lazy ? '#4be3a0' : '#38d6ff'} strokeWidth={3} />
        <g transform={`translate(${(gx - 0.5) * 50} ${(gy - 0.5) * 22})`}>
          <circle r={18} fill={lazy ? '#2f7d5a' : '#2a6aa8'} />
          <circle r={8} fill="#0a1020" />
          <circle cx={-5} cy={-5} r={3} fill="#fff" />
        </g>
      </svg>
      <span>{label}</span>
    </div>
  );
}

export function CureGazeDemo() {
  const id = useSvgId();
  const [gaze, setGaze] = useState({ x: 0.45, y: 0.45 });
  const lastMove = useRef(0);
  const refs = [useRef<HTMLDivElement>(null), useRef<HTMLDivElement>(null)];

  // wander automatically when the visitor is not steering
  useEffect(() => {
    let raf = 0;
    const tick = (t: number) => {
      if (performance.now() - lastMove.current > 2500) {
        const s = t / 1000;
        setGaze({ x: 0.5 + Math.sin(s * 0.7) * 0.3, y: 0.5 + Math.sin(s * 1.1 + 1) * 0.25 });
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    lastMove.current = performance.now();
    setGaze({
      x: Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)),
      y: Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)),
    });
  };

  const scene = (
    <svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" className="demo-scene">
      <CartoonScene id={id} />
    </svg>
  );

  return (
    <div className="gaze-demo">
      <div className="demo-disclaimer">המחשה בלבד · אינה טיפול רפואי</div>
      <div className="demo-panels">
        {[0, 1].map((k) => {
          const strong = k === 0;
          return (
            <div key={k} className="demo-col">
              <Eye gx={gaze.x} gy={gaze.y} label={strong ? 'העין החזקה' : 'העין העצלה'} lazy={!strong} />
              <div ref={refs[k]} className={`demo-screen ${strong ? 'strong' : 'lazy'}`} onPointerMove={onMove}>
                {scene}
                {strong && (
                  <div
                    className="blur-layer"
                    style={{ ['--gx' as string]: `${gaze.x * 100}%`, ['--gy' as string]: `${gaze.y * 100}%` }}
                  >
                    {scene}
                  </div>
                )}
                <div className="gaze-reticle" style={{ left: `${gaze.x * 100}%`, top: `${gaze.y * 100}%` }} />
              </div>
              <p className="demo-cap">{strong ? 'מרכז התמונה מטושטש במקום שאליו מביטים' : 'התמונה נשארת חדה, והמוח נעזר בעין העצלה'}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Chapter 3: results infographic                                      */
/* ------------------------------------------------------------------ */

function Ring({ value, label, color, delay }: { value: number; label: string; color: string; delay: number }) {
  const v = useCountUp(value, 1600, delay);
  const C = 2 * Math.PI * 70;
  return (
    <div className="stat-card ring-card">
      <svg viewBox="0 0 180 180" width={170} height={170}>
        <circle cx={90} cy={90} r={70} fill="none" stroke="#ffffff14" strokeWidth={14} />
        <circle
          cx={90}
          cy={90}
          r={70}
          fill="none"
          stroke={color}
          strokeWidth={14}
          strokeLinecap="round"
          strokeDasharray={`${(C * v) / 100} ${C}`}
          transform="rotate(-90 90 90)"
          style={{ filter: `drop-shadow(0 0 8px ${color})` }}
        />
        <text x={90} y={102} textAnchor="middle" fontSize={40} fontWeight={800} fill="#fff" className="num">
          {v}%
        </text>
      </svg>
      <div className="stat-label">{label}</div>
    </div>
  );
}

export function CureStats() {
  const kids = useCountUp(103, 1600, 200);
  const cure = useCountUp(79, 1600, 600);
  const patch = useCountUp(61, 1600, 800);
  const centers = useCountUp(6, 1000, 500);
  return (
    <div className="cure-stats">
      <motion.div className="stat-card kids-card" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <div className="big-num num">{kids}</div>
        <div className="stat-label">ילדים השתתפו במחקר</div>
        <div className="dots">
          {Array.from({ length: 103 }).map((_, i) => (
            <span key={i} className={i < kids ? 'on' : ''} />
          ))}
        </div>
      </motion.div>

      <motion.div className="stat-cell" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <Ring value={93} label="התמדה בטיפול" color="#4be3a0" delay={300} />
      </motion.div>
      <motion.div className="stat-cell" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <Ring value={95} label="שביעות רצון" color="#38d6ff" delay={450} />
      </motion.div>

      <motion.div className="stat-card compare-card" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
        <div className="stat-label strong">שיפור של שתי שורות לפחות בחדות הראייה</div>
        <div className="bars">
          <div className="bar-col">
            <div className="bar-val num">{cure}%</div>
            <div className="bar-track">
              <div className="bar-fill cure" style={{ height: `${cure}%` }} />
            </div>
            <div className="bar-name">CureSight</div>
          </div>
          <div className="bar-col">
            <div className="bar-val num muted">{patch}%</div>
            <div className="bar-track">
              <div className="bar-fill patch" style={{ height: `${patch}%` }} />
            </div>
            <div className="bar-name">רטייה</div>
          </div>
        </div>
      </motion.div>

      <motion.div className="stat-card ages-card" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
        <div className="mid-num num" dir="ltr">
          4–9
        </div>
        <div className="stat-label">גילאי המשתתפים</div>
        <div className="age-scale" dir="ltr">
          {[2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((a) => (
            <span key={a} className={a >= 4 && a <= 9 ? 'in' : ''}>
              {a}
            </span>
          ))}
        </div>
      </motion.div>
      <motion.div className="stat-card centers-card" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
        <div className="mid-num num">{centers}</div>
        <div className="stat-label">מרכזים רפואיים</div>
        <div className="pins">
          {Array.from({ length: 6 }).map((_, i) => (
            <span key={i} className={i < centers ? 'on' : ''} />
          ))}
        </div>
      </motion.div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Chapter 4: patient journey                                          */
/* ------------------------------------------------------------------ */

const JOURNEY = [
  { t: 'הפניה מהמרפאה', icon: 'M-10 -12 H10 V12 H-10 Z M-5 -4 H5 M-5 2 H5 M-5 8 H1' },
  { t: 'קבלת המכשיר בבית', icon: 'M-13 1 L0 -11 L13 1 M-9 -3 V12 H9 V-3' },
  { t: 'הדרכה והתקנה', icon: 'M-12 -9 H12 V7 H-12 Z M-4 12 H4 M0 7 V12' },
  { t: 'טיפול ומעקב מרחוק', icon: 'M-13 0 Q0 -14 13 0 Q0 14 -13 0 Z M0 -4 A4 4 0 1 1 0 4 A4 4 0 1 1 0 -4' },
  { t: 'מעקב הרופא', icon: 'M-12 8 L-4 0 L2 5 L12 -7 M6 -7 H12 V-1' },
];

export function CureJourney() {
  const [active, setActive] = useState(0);
  const auto = useRef(true);
  useEffect(() => {
    const t = setInterval(() => auto.current && setActive((a) => (a + 1) % JOURNEY.length), 2200);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="journey">
      <svg className="journey-path" viewBox="0 0 1600 300" preserveAspectRatio="none">
        <defs>
          <linearGradient id="jg" x1="1" x2="0">
            <stop offset="0" stopColor="#4be3a0" />
            <stop offset="1" stopColor="#38d6ff" />
          </linearGradient>
        </defs>
        <path id="jpath" d="M1500 150 C1300 128 1150 172 950 150 S600 128 400 150 S150 172 100 150" fill="none" stroke="url(#jg)" strokeWidth={4} strokeOpacity={0.5} />
        <path d="M1500 150 C1300 128 1150 172 950 150 S600 128 400 150 S150 172 100 150" fill="none" stroke="url(#jg)" strokeWidth={4} strokeDasharray="6 18" className="flow-dash" />
        <circle r={10} fill="#fff" style={{ filter: 'drop-shadow(0 0 10px #4be3a0)' }}>
          <animateMotion dur="11s" repeatCount="indefinite">
            <mpath href="#jpath" />
          </animateMotion>
        </circle>
      </svg>
      <div className="journey-steps">
        {JOURNEY.map((s, i) => (
          <button
            key={s.t}
            className={`journey-step ${i === active ? 'active' : ''} ${i < active ? 'done' : ''}`}
            onClick={() => {
              auto.current = false;
              setActive(i);
            }}
          >
            <span className="j-num num">{String(i + 1).padStart(2, '0')}</span>
            <span className="j-icon">
              <svg viewBox="-16 -16 32 32" width={44} height={44}>
                <path d={s.icon} fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <span className="j-label">{s.t}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
