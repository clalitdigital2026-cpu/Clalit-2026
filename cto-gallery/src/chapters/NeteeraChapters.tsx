import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { SmartImage } from '../components/SmartImage';
import { RadarScene } from '../visuals/NeteeraViz';
import { GlowDefs, Packet, PersonIcon, useSvgId } from '../visuals/common';

/* ------------------------------------------------------------------ */
/* Illustrations used until the original pictures are added            */
/* ------------------------------------------------------------------ */

function SensorIllustration() {
  const id = useSvgId();
  return (
    <svg viewBox="0 0 300 300" className="viz" preserveAspectRatio="xMidYMid meet">
      <defs>
        <GlowDefs id={id} std={6} />
        <linearGradient id={`${id}-b`} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#f4f8ff" />
          <stop offset="1" stopColor="#b9c7dc" />
        </linearGradient>
      </defs>
      <g transform="translate(150 150) rotate(-8)" filter={`url(#${id}-glow)`}>
        <rect x={-70} y={-90} width={140} height={180} rx={26} fill={`url(#${id}-b)`} />
        <rect x={-52} y={-70} width={104} height={140} rx={18} fill="#0b1f45" opacity={0.08} />
        <circle r={12} fill="#3cf0d8" opacity={0.9} />
      </g>
      {[0, 1, 2].map((k) => (
        <path key={k} d={`M${215 + k * 20} ${110 - k * 8} Q${238 + k * 26} 150 ${215 + k * 20} ${190 + k * 8}`} fill="none" stroke="#3cf0d8" strokeWidth={3} strokeLinecap="round">
          <animate attributeName="opacity" values="0;1;0" dur="1.8s" begin={`${k * 0.3}s`} repeatCount="indefinite" />
        </path>
      ))}
    </svg>
  );
}

function ChipIllustration() {
  const id = useSvgId();
  return (
    <svg viewBox="0 0 300 300" className="viz" preserveAspectRatio="xMidYMid meet">
      <defs>
        <GlowDefs id={id} std={5} />
      </defs>
      <g transform="translate(150 150)">
        {Array.from({ length: 8 }).map((_, k) => (
          <g key={k} stroke="#9fd0ff" strokeWidth={3}>
            <line x1={-64 + k * 18} y1={-78} x2={-64 + k * 18} y2={-96} />
            <line x1={-64 + k * 18} y1={78} x2={-64 + k * 18} y2={96} />
            <line y1={-64 + k * 18} x1={-78} y2={-64 + k * 18} x2={-96} />
            <line y1={-64 + k * 18} x1={78} y2={-64 + k * 18} x2={96} />
          </g>
        ))}
        <rect x={-78} y={-78} width={156} height={156} rx={14} fill="#0b1f45" stroke="#3cf0d8" strokeWidth={3} filter={`url(#${id}-glow)`} />
        <rect x={-46} y={-46} width={92} height={92} rx={8} fill="#123468" stroke="#3cf0d8" strokeOpacity={0.6} />
        <text y={8} textAnchor="middle" fontSize={22} fontWeight={700} fill="#c8fff7" className="viz-title">
          RADAR
        </text>
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Chapter 1: contactless monitoring                                   */
/* ------------------------------------------------------------------ */

export function NeteeraContactless() {
  return (
    <div className="net-contactless">
      <div className="scene-wrap">
        <RadarScene mode="hero" />
      </div>
      <motion.div className="frame sensor-inset" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.4 }}>
        <SmartImage mediaKey="neteera/sensor" alt="חיישן Neteera" fallback={<SensorIllustration />} fit="contain" tag={false} />
        <span className="frame-cap">החיישן</span>
      </motion.div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Chapter 2: the technology                                           */
/* ------------------------------------------------------------------ */

const SPECS = [
  { v: '1.5', u: 'מ׳', l: 'טווח מדידה של עד' },
  { v: '6×8', u: 'ס״מ', l: 'גודל החיישן' },
  { v: '116–123', u: 'GHz', l: 'תדר' },
  { v: 'דרך', u: 'בגדים ומצעים', l: 'מדידה', text: true },
  { v: 'רציף', u: 'או נקודתי', l: 'ניטור', text: true },
];

function MicroMotion() {
  const id = useSvgId();
  // chest surface displacement = slow breathing + small heartbeat ripple
  const raw = useMemo(() => {
    const pts: string[] = [];
    for (let x = 0; x <= 600; x += 4) {
      const t = x / 600;
      const y = 60 + Math.sin(t * Math.PI * 4) * 26 + Math.sin(t * Math.PI * 30) * 4 * Math.max(0, Math.sin(t * Math.PI * 30));
      pts.push(`${x},${y.toFixed(1)}`);
    }
    return pts.join(' ');
  }, []);
  const breath = useMemo(() => Array.from({ length: 151 }, (_, i) => `${i * 4},${(40 + Math.sin(((i * 4) / 600) * Math.PI * 4) * 26).toFixed(1)}`).join(' '), []);
  const heart = useMemo(
    () =>
      Array.from({ length: 151 }, (_, i) => {
        const x = i * 4;
        const ph = ((x / 600) * 15) % 1;
        const y = ph < 0.08 ? 40 - Math.sin((ph / 0.08) * Math.PI) * 28 : ph < 0.14 ? 40 + Math.sin(((ph - 0.08) / 0.06) * Math.PI) * 10 : 40;
        return `${x},${y.toFixed(1)}`;
      }).join(' '),
    [],
  );
  return (
    <svg viewBox="0 0 640 470" className="viz" preserveAspectRatio="xMidYMid meet">
      <defs>
        <GlowDefs id={id} std={3} />
        <clipPath id={`${id}-c`}>
          <rect x={20} y={0} width={600} height={470} />
        </clipPath>
      </defs>
      {/* sensor beam to chest */}
      <g transform="translate(0 10)">
        <rect x={286} y={0} width={68} height={40} rx={10} fill="#0b1f45" stroke="#3cf0d8" strokeWidth={2} />
        <circle cx={320} cy={20} r={6} fill="#3cf0d8" />
        {[0, 1, 2].map((k) => (
          <path key={k} d="M270 60 Q320 80 370 60" fill="none" stroke="#3cf0d8" strokeWidth={2.5}>
            <animateTransform attributeName="transform" type="translate" values="0 0; 0 50" dur="1.5s" begin={`${k * 0.5}s`} repeatCount="indefinite" />
            <animate attributeName="opacity" values="1;0" dur="1.5s" begin={`${k * 0.5}s`} repeatCount="indefinite" />
          </path>
        ))}
        <text x={380} y={26} fontSize={14} fill="#bdeff7">
          החיישן
        </text>
      </g>
      {/* chest wall moving */}
      <g transform="translate(0 120)">
        <path d="M120 30 Q320 -2 520 30" fill="none" stroke="#9fd0ff" strokeWidth={5} strokeLinecap="round">
          <animate attributeName="d" values="M120 30 Q320 -2 520 30;M120 26 Q320 -14 520 26;M120 30 Q320 -2 520 30" dur="4s" repeatCount="indefinite" />
        </path>
        <text x={540} y={30} fontSize={14} fill="#bdeff7">
          בית החזה
        </text>
        <text x={320} y={52} textAnchor="middle" fontSize={13} fill="#8fb8d8">
          תזוזות זעירות, לא נראות לעין
        </text>
      </g>
      {/* signals */}
      <g clipPath={`url(#${id}-c)`}>
        <g transform="translate(20 200)">
          <text x={600} y={-6} textAnchor="end" fontSize={14} fill="#dceeff" fontWeight={600}>
            האות הגולמי
          </text>
          <g>
            <animateTransform attributeName="transform" type="translate" values="0 0; -150 0" dur="4s" repeatCount="indefinite" />
            <polyline points={raw} fill="none" stroke="#ffffff" strokeWidth={2} transform="translate(0 -20)" />
            <polyline points={raw} fill="none" stroke="#ffffff" strokeWidth={2} transform="translate(600 -20)" />
          </g>
        </g>
        <g transform="translate(20 300)">
          <text x={600} y={-6} textAnchor="end" fontSize={14} fill="#3cf0d8" fontWeight={600}>
            נשימה
          </text>
          <g>
            <animateTransform attributeName="transform" type="translate" values="0 0; -150 0" dur="4s" repeatCount="indefinite" />
            <polyline points={breath} fill="none" stroke="#3cf0d8" strokeWidth={2.5} filter={`url(#${id}-glow)`} />
            <polyline points={breath} fill="none" stroke="#3cf0d8" strokeWidth={2.5} transform="translate(600 0)" />
          </g>
        </g>
        <g transform="translate(20 390)">
          <text x={600} y={-6} textAnchor="end" fontSize={14} fill="#ff7a8a" fontWeight={600}>
            דופק
          </text>
          <g>
            <animateTransform attributeName="transform" type="translate" values="0 0; -160 0" dur="4s" repeatCount="indefinite" />
            <polyline points={heart} fill="none" stroke="#ff7a8a" strokeWidth={2.5} filter={`url(#${id}-glow)`} />
            <polyline points={heart} fill="none" stroke="#ff7a8a" strokeWidth={2.5} transform="translate(600 0)" />
          </g>
        </g>
      </g>
    </svg>
  );
}

export function NeteeraTech() {
  return (
    <div className="net-tech">
      <div className="tech-images">
        <motion.div className="frame" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <SmartImage mediaKey="neteera/sensor" alt="חיישן Neteera" fallback={<SensorIllustration />} fit="contain" tag={false} />
          <span className="frame-cap">החיישן</span>
        </motion.div>
        <motion.div className="frame" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
          <SmartImage mediaKey="neteera/chip" alt="שבב Neteera" fallback={<ChipIllustration />} fit="contain" tag={false} />
          <span className="frame-cap">השבב</span>
        </motion.div>
      </div>
      <div className="tech-motion frame">
        <MicroMotion />
      </div>
      <div className="tech-specs">
        {SPECS.map((s, i) => (
          <motion.div key={s.l} className={`spec ${s.text ? 'spec-text' : ''}`} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 + i * 0.1 }}>
            <span className="spec-l">{s.l}</span>
            <span className="spec-v">
              <b className="num" dir={s.text ? undefined : 'ltr'}>
                {s.v}
              </b>{' '}
              <small>{s.u}</small>
            </span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Chapter 3: HealthGate simulation                                    */
/* ------------------------------------------------------------------ */

interface SimPatient {
  id: string;
  room: string;
  hrBase: number;
  rrBase: number;
  hr: number[];
  rr: number[];
  trend: number[];
  /** Simulated drift that eventually crosses the threshold */
  drift?: number;
}

const HR_MAX = 110;
const RR_MAX = 24;
const LEN = 60;

function initPatients(): SimPatient[] {
  const base = [
    { id: 'A', room: '101', hrBase: 72, rrBase: 15 },
    { id: 'B', room: '102', hrBase: 84, rrBase: 17 },
    { id: 'C', room: '104', hrBase: 66, rrBase: 13 },
    { id: 'D', room: '107', hrBase: 96, rrBase: 19, drift: 1 },
    { id: 'E', room: '109', hrBase: 78, rrBase: 16 },
    { id: 'F', room: '112', hrBase: 70, rrBase: 21, drift: 2 },
  ];
  return base.map((b, k) => ({
    ...b,
    hr: Array.from({ length: LEN }, (_, i) => b.hrBase + Math.sin(i / 4 + k) * 3),
    rr: Array.from({ length: LEN }, (_, i) => b.rrBase + Math.sin(i / 7 + k) * 1.2),
    trend: Array.from({ length: 24 }, (_, i) => b.hrBase + Math.sin(i / 3 + k) * 6 + (b.drift === 1 ? i * 0.5 : 0)),
  }));
}

const last = (a: number[]) => a[a.length - 1];

function Spark({ data, max, min, color, threshold, h = 140 }: { data: number[]; max: number; min: number; color: string; threshold?: number; h?: number }) {
  const w = 600;
  const y = (v: number) => h - ((v - min) / (max - min)) * h;
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * w},${y(v).toFixed(1)}`).join(' ');
  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className="spark">
      <defs>
        <linearGradient id={`sg-${color.slice(1)}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity="0.35" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {threshold != null && <line x1={0} x2={w} y1={y(threshold)} y2={y(threshold)} stroke="#ffb547" strokeDasharray="8 6" strokeWidth={1.5} vectorEffect="non-scaling-stroke" />}
      <polygon points={`0,${h} ${pts} ${w},${h}`} fill={`url(#sg-${color.slice(1)})`} />
      <polyline points={pts} fill="none" stroke={color} strokeWidth={2.5} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export function HealthGateSim() {
  const [patients, setPatients] = useState(initPatients);
  const [sel, setSel] = useState('D');
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const t = setInterval(() => {
      setTick((k) => k + 1);
      setPatients((ps) =>
        ps.map((p, k) => {
          const now = Date.now() / 1000;
          const surge = p.drift === 1 ? Math.max(0, Math.sin(now / 9)) * 22 : 0;
          const rrSurge = p.drift === 2 ? Math.max(0, Math.sin(now / 11 + 1)) * 6 : 0;
          const hr = p.hrBase + surge + Math.sin(now / 2 + k) * 3 + (Math.random() - 0.5) * 3;
          const rr = p.rrBase + rrSurge + Math.sin(now / 5 + k) * 1 + (Math.random() - 0.5) * 0.8;
          return { ...p, hr: [...p.hr.slice(1), hr], rr: [...p.rr.slice(1), rr] };
        }),
      );
    }, 700);
    return () => clearInterval(t);
  }, []);

  const p = patients.find((x) => x.id === sel)!;
  const hrNow = Math.round(last(p.hr));
  const rrNow = Math.round(last(p.rr));
  const alerts = patients.filter((x) => last(x.hr) > HR_MAX || last(x.rr) > RR_MAX);

  return (
    <div className="hg">
      <div className="hg-banner">
        <span className="sim-dot" /> סימולציה · כל המטופלים והמדדים פיקטיביים
      </div>
      <aside className="hg-list">
        <div className="hg-list-h">מטופלים במעקב</div>
        {patients.map((x) => {
          const alarm = last(x.hr) > HR_MAX || last(x.rr) > RR_MAX;
          return (
            <button key={x.id} className={`hg-pt ${x.id === sel ? 'sel' : ''} ${alarm ? 'alarm' : ''}`} onClick={() => setSel(x.id)}>
              <span className="pt-name">
                מטופל {x.id} <small>חדר {x.room}</small>
              </span>
              <span className="pt-v">
                <b className="num hr">{Math.round(last(x.hr))}</b>
                <b className="num rr">{Math.round(last(x.rr))}</b>
              </span>
            </button>
          );
        })}
        <div className="hg-legend">
          <span className="hr">דופק</span> <span className="rr">נשימה</span>
        </div>
      </aside>
      <section className="hg-main">
        <div className="hg-head">
          <div>
            <div className="hg-title">מטופל {p.id}</div>
            <div className="hg-sub">חדר {p.room} · ניטור רציף ללא מגע</div>
          </div>
          <div className="hg-kpis">
            <div className={`kpi ${hrNow > HR_MAX ? 'alarm' : ''}`}>
              <span>דופק</span>
              <b className="num hr">{hrNow}</b>
              <small>לדקה</small>
            </div>
            <div className={`kpi ${rrNow > RR_MAX ? 'alarm' : ''}`}>
              <span>נשימה</span>
              <b className="num rr">{rrNow}</b>
              <small>לדקה</small>
            </div>
          </div>
        </div>
        <div className="hg-charts">
          <div className="chart">
            <div className="chart-h">
              דופק בזמן אמת <span className="thr">סף: {HR_MAX}</span>
            </div>
            <Spark data={p.hr} min={50} max={130} color="#ff7a8a" threshold={HR_MAX} />
          </div>
          <div className="chart">
            <div className="chart-h">
              קצב נשימה בזמן אמת <span className="thr">סף: {RR_MAX}</span>
            </div>
            <Spark data={p.rr} min={8} max={30} color="#3cf0d8" threshold={RR_MAX} />
          </div>
          <div className="chart">
            <div className="chart-h">מגמת דופק · 24 השעות האחרונות</div>
            <Spark data={p.trend} min={50} max={130} color="#8b9bff" h={100} />
          </div>
        </div>
      </section>
      <aside className="hg-alerts">
        <div className="hg-list-h">התראות</div>
        {alerts.length === 0 && <div className="no-alerts">אין חריגות מהספים שהוגדרו</div>}
        {alerts.map((a) => (
          <motion.button key={a.id + tick} className="alert" initial={{ opacity: 0.6 }} animate={{ opacity: 1 }} onClick={() => setSel(a.id)}>
            <b>מטופל {a.id}</b>
            <span>{last(a.hr) > HR_MAX ? `דופק ${Math.round(last(a.hr))} מעל הסף` : `נשימה ${Math.round(last(a.rr))} מעל הסף`}</span>
          </motion.button>
        ))}
      </aside>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Chapter 4: from sensor to care team                                 */
/* ------------------------------------------------------------------ */

export function NeteeraFlow() {
  const id = useSvgId();
  const steps = [
    { x: 1360, t: 'חיישן', s: 'קליטת תנועות זעירות' },
    { x: 980, t: 'עיבוד מידע', s: 'הפקת דופק ונשימה' },
    { x: 600, t: 'HealthGate', s: 'מדדים, מגמות והתראות' },
    { x: 220, t: 'צוות מטפל מורשה', s: 'מעקב ותגובה' },
  ];
  return (
    <svg viewBox="0 0 1580 620" className="viz flow-svg" preserveAspectRatio="xMidYMid meet">
      <defs>
        <GlowDefs id={id} std={6} />
        <linearGradient id={`${id}-l`} x1="1" x2="0">
          <stop offset="0" stopColor="#3cf0d8" />
          <stop offset="1" stopColor="#5aa9ff" />
        </linearGradient>
      </defs>
      <path id={`${id}-main`} d="M1360 230 H220" stroke="#3cf0d8" strokeWidth={4} strokeOpacity={0.45} />
      <path d="M1360 230 H220" stroke="#5aa9ff" strokeWidth={4} strokeDasharray="6 22" className="flow-dash" />
      {[0, 1, 2, 3, 4].map((k) => (
        <Packet key={k} path={`${id}-main`} dur={5} begin={k} color="#ffffff" r={7} glow={`${id}-glow`} />
      ))}

      {steps.map((s, i) => (
        <motion.g key={s.t} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.2 }}>
          <circle cx={s.x} cy={230} r={92} fill="#061a44" stroke="#3cf0d8" strokeWidth={3} filter={`url(#${id}-glow)`} />
          <circle cx={s.x} cy={230} r={106} fill="none" stroke="#3cf0d8" strokeOpacity={0.25} strokeDasharray="4 10">
            <animateTransform attributeName="transform" type="rotate" from={`0 ${s.x} 230`} to={`360 ${s.x} 230`} dur="20s" repeatCount="indefinite" />
          </circle>
          <g transform={`translate(${s.x} 230)`}>
            {i === 0 && (
              <g>
                <rect x={-26} y={-34} width={52} height={68} rx={12} fill="none" stroke="#c8fff7" strokeWidth={3} />
                <circle r={8} fill="#3cf0d8" />
              </g>
            )}
            {i === 1 && (
              <g stroke="#c8fff7" strokeWidth={3} fill="none">
                <rect x={-30} y={-30} width={60} height={60} rx={8} />
                <path d="M-18 4 L-8 -8 L2 10 L10 -2 L18 4" />
              </g>
            )}
            {i === 2 && (
              <g stroke="#c8fff7" strokeWidth={3} fill="none">
                <rect x={-38} y={-28} width={76} height={50} rx={6} />
                <path d="M-10 34 H10 M0 22 V34 M-28 6 L-14 -6 L0 4 L14 -14 L28 -4" />
              </g>
            )}
            {i === 3 && (
              <g>
                <PersonIcon x={-18} y={4} s={1.5} color="#c8fff7" />
                <PersonIcon x={18} y={4} s={1.5} color="#c8fff7" />
              </g>
            )}
          </g>
          <text x={s.x} y={372} textAnchor="middle" fontSize={34} fontWeight={700} fill="#ffffff">
            {s.t}
          </text>
          <text x={s.x} y={414} textAnchor="middle" fontSize={24} fill="#a9d4ea">
            {s.s}
          </text>
        </motion.g>
      ))}

      {/* integration options */}
      <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }}>
        <path d="M600 440 V470" stroke="#8b9bff" strokeWidth={3} strokeDasharray="6 8" className="flow-dash" />
        <path d="M600 470 H420 M600 470 H780" stroke="#8b9bff" strokeWidth={3} strokeOpacity={0.6} />
        {[
          { x: 410, t: 'API' },
          { x: 790, t: 'מערכות מידע רפואיות' },
        ].map((c) => (
          <g key={c.t} transform={`translate(${c.x} 520)`}>
            <rect x={-160} y={-36} width={320} height={72} rx={36} fill="#0b2363" stroke="#8b9bff" strokeWidth={2.5} />
            <text x={0} y={10} textAnchor="middle" fontSize={26} fontWeight={600} fill="#e4e8ff">
              {c.t}
            </text>
          </g>
        ))}
        <text x={1100} y={530} textAnchor="middle" fontSize={24} fill="#a9b6ff">
          אפשרויות אינטגרציה
        </text>
      </motion.g>
    </svg>
  );
}
