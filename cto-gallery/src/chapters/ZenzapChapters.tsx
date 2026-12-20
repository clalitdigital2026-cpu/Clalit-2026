import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { GlowDefs, LockIcon, PersonIcon, useSvgId } from '../visuals/common';
import { useClock } from './StarlinkChapters';

/* Content follows zenzap.co/solutions/healthcare. Nothing here is a Clalit figure. */

const BLUE = '#5aa9ff';
const TEAL = '#2de2c4';
const GREEN = '#6fe04c';
const AMBER = '#ffc450';
const RED = '#ff5a6a';
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const ease = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);

/** Step counter plus the time since the current step began. */
function useSteps(count: number, ms: number, t: number, paused = false) {
  const [i, setI] = useState(0);
  const mark = useRef({ i: -1, since: 0 });
  if (mark.current.i !== i) mark.current = { i, since: t };
  useEffect(() => {
    if (paused) return;
    const h = window.setInterval(() => setI((v) => (v + 1) % count), ms);
    return () => window.clearInterval(h);
  }, [count, ms, paused, i]);
  return { i, setI, local: t - mark.current.since };
}

/* ------------------------------------------------------------------ */
/* The agent core: a glowing orb with orbiting rings                   */
/* ------------------------------------------------------------------ */

function AgentCore({ x, y, r, t, id, busy = 0 }: { x: number; y: number; r: number; t: number; id: string; busy?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r * 2.4} fill={`url(#${id}-halo)`} opacity={0.6 + busy * 0.4} />
      {[0, 1, 2].map((k) => (
        <ellipse
          key={k}
          rx={r * (1.35 + k * 0.28)}
          ry={r * (0.5 + k * 0.12)}
          fill="none"
          stroke={k === 1 ? TEAL : BLUE}
          strokeOpacity={0.55}
          strokeWidth={2}
          strokeDasharray={k === 2 ? '3 9' : undefined}
          transform={`rotate(${t * (20 + k * 14) * (k % 2 ? -1 : 1) + k * 60})`}
        />
      ))}
      <circle r={r} fill={`url(#${id}-orb)`} filter={`url(#${id}-glow)`} />
      {/* bot face */}
      <rect x={-r * 0.48} y={-r * 0.3} width={r * 0.96} height={r * 0.66} rx={r * 0.22} fill="#04132f" opacity={0.85} />
      <circle cx={-r * 0.2} cy={r * 0.02} r={r * 0.09} fill={TEAL}>
        <animate attributeName="r" values={`${r * 0.09};${r * 0.02};${r * 0.09}`} dur="3.2s" repeatCount="indefinite" />
      </circle>
      <circle cx={r * 0.2} cy={r * 0.02} r={r * 0.09} fill={TEAL}>
        <animate attributeName="r" values={`${r * 0.09};${r * 0.02};${r * 0.09}`} dur="3.2s" repeatCount="indefinite" />
      </circle>
      <line x1={0} y1={-r * 0.3} x2={0} y2={-r * 0.55} stroke={TEAL} strokeWidth={3} strokeLinecap="round" />
      <circle cy={-r * 0.6} r={r * 0.08} fill={GREEN} />
    </g>
  );
}

function CoreDefs({ id }: { id: string }) {
  return (
    <>
      <GlowDefs id={id} std={6} />
      <radialGradient id={`${id}-orb`} cx="0.35" cy="0.3">
        <stop offset="0" stopColor="#bff6ff" />
        <stop offset="0.45" stopColor={TEAL} />
        <stop offset="1" stopColor="#1e6bff" />
      </radialGradient>
      <radialGradient id={`${id}-halo`}>
        <stop offset="0" stopColor={TEAL} stopOpacity="0.4" />
        <stop offset="1" stopColor={TEAL} stopOpacity="0" />
      </radialGradient>
    </>
  );
}

const Dot = ({ x, y, r = 6, c = '#d8fff6', id }: { x: number; y: number; r?: number; c?: string; id: string }) => (
  <circle cx={x} cy={y} r={r} fill={c} filter={`url(#${id}-glow)`} />
);

/* ------------------------------------------------------------------ */
/* Home card: chat bubble -> agent -> EMR / team / report             */
/* ------------------------------------------------------------------ */

export function ZenzapCard() {
  const id = useSvgId();
  const t = useClock();
  const C = { x: 160, y: 108 };
  const sats = [
    { a: -0.5, label: 'EMR', c: BLUE },
    { a: 1.6, label: 'team', c: GREEN },
    { a: 3.6, label: 'doc', c: AMBER },
  ];
  return (
    <svg viewBox="0 0 320 210" className="viz" preserveAspectRatio="xMidYMid meet">
      <defs>
        <CoreDefs id={id} />
      </defs>
      {/* chat bubble flowing into the agent */}
      <g transform="translate(262 44)">
        <path d="M-34 -18 H30 a8 8 0 0 1 8 8 V12 a8 8 0 0 1 -8 8 H-14 L-26 30 L-24 20 H-34 a8 8 0 0 1 -8 -8 V-10 a8 8 0 0 1 8 -8 Z" fill="#1e6bff" />
        {[0, 1, 2].map((k) => (
          <circle key={k} cx={-14 + k * 12} cy={1} r={3.4} fill="#fff" opacity={0.4 + 0.6 * Math.max(0, Math.sin(t * 5 - k))} />
        ))}
      </g>
      <path id={`${id}-in`} d={`M236 66 Q210 92 ${C.x + 26} ${C.y - 8}`} fill="none" stroke={BLUE} strokeOpacity={0.5} strokeDasharray="3 6" />
      {[0, 0.5].map((o) => {
        const k = (t * 0.7 + o) % 1;
        const x = lerp(236, C.x + 26, k), y = lerp(66, C.y - 8, k) + Math.sin(k * Math.PI) * 8;
        return <Dot key={o} x={x} y={y} r={3.5} id={id} />;
      })}
      {sats.map((s, i) => {
        const a = s.a + t * 0.35;
        const x = C.x + Math.cos(a) * 112, y = C.y + Math.sin(a) * 62;
        const k = (t * 0.6 + i / 3) % 1;
        return (
          <g key={i}>
            <line x1={C.x} y1={C.y} x2={x} y2={y} stroke={s.c} strokeOpacity={0.45} strokeWidth={1.5} />
            <Dot x={lerp(C.x, x, k)} y={lerp(C.y, y, k)} r={3} c={s.c} id={id} />
            <g transform={`translate(${x} ${y})`}>
              <circle r={17} fill="#071a40" stroke={s.c} strokeWidth={2} />
              {s.label === 'EMR' && (
                <g fill="none" stroke={s.c} strokeWidth={1.8}>
                  <ellipse cy={-6} rx={8} ry={3} />
                  <path d="M-8 -6 V6 A8 3 0 0 0 8 6 V-6 M-8 0 A8 3 0 0 0 8 0" />
                </g>
              )}
              {s.label === 'team' && (
                <>
                  <PersonIcon x={-5} y={1} s={0.55} color={s.c} />
                  <PersonIcon x={5} y={3} s={0.55} color={s.c} />
                </>
              )}
              {s.label === 'doc' && (
                <g fill="none" stroke={s.c} strokeWidth={1.8}>
                  <rect x={-7} y={-9} width={14} height={18} rx={2} />
                  <path d="M-3 -3 H3 M-3 1 H3 M-3 5 H1" />
                </g>
              )}
            </g>
          </g>
        );
      })}
      <AgentCore x={C.x} y={C.y} r={24} t={t} id={id} />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Chapter 1: the chat drives a live agent                             */
/* ------------------------------------------------------------------ */

type Msg = { from: 'me' | 'bot'; kind?: 'text' | 'voice' | 'work' | 'flag'; text: string };
const HANDOFF: Msg[] = [
  { from: 'me', kind: 'voice', text: 'המשמרת מסתיימת. תכין העברת משמרת' },
  { from: 'bot', kind: 'work', text: 'שולף היסטוריה ותוצאות בדיקות אחרונות מה-EMR' },
  { from: 'bot', text: 'סיכום מה השתנה מאז תחילת המשמרת מוכן' },
  { from: 'bot', kind: 'flag', text: 'סימנתי את מה שהמשמרת הבאה צריכה לטפל בו' },
];
const BotAvatar = () => (
  <span className="zz-avatar bot">
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <rect x="4" y="7" width="16" height="12" rx="4" />
      <path d="M12 3v4M9 13h.01M15 13h.01" />
    </svg>
  </span>
);

function Phone({ n }: { n: number }) {
  const shown = HANDOFF.slice(0, Math.min(n + 1, HANDOFF.length));
  return (
    <div className="zz-phone">
      <div className="zz-head">
        <BotAvatar />
        <div>
          <b>סוכן העברת משמרת</b>
          <small>מחובר ל-EMR</small>
        </div>
      </div>
      <div className="zz-msgs">
        <AnimatePresence initial={false}>
          {shown.map((m, i) => (
            <motion.div
              key={i}
              className={`zz-msg ${m.from} ${m.kind ?? 'text'}`}
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.35 }}
            >
              {m.kind === 'voice' && (
                <span className="zz-wave" aria-hidden>
                  {Array.from({ length: 14 }, (_, k) => (
                    <i key={k} style={{ height: `${6 + ((k * 7) % 13)}px` }} />
                  ))}
                </span>
              )}
              {m.kind === 'work' && <span className="zz-spin" aria-hidden />}
              {m.kind === 'flag' && (
                <span className="zz-flag" aria-hidden>
                  !
                </span>
              )}
              <span>{m.text}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      <div className="zz-input">
        <span>כתבו, שלחו הודעה קולית או תמונה</span>
        <span className="zz-icons" aria-hidden>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="5" width="18" height="14" rx="3" />
            <circle cx="12" cy="12" r="3.5" />
          </svg>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <rect x="9" y="3" width="6" height="12" rx="3" />
            <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
          </svg>
        </span>
      </div>
    </div>
  );
}

const EMR_ROWS = ['היסטוריה רפואית', 'תוצאות בדיקות', '', '', ''];

export function ZenzapChat() {
  const id = useSvgId();
  const t = useClock();
  // 0 voice note in, 1 agent reads the EMR, 2 summary built, 3 flags sent to next shift, 4 hold
  const { i: step, local } = useSteps(5, 2300, t);
  const core = { x: 760, y: 270 };
  const emr = { x: 120, y: 70, w: 330, h: 250 };
  const team = { x: 285, y: 470 };
  const doc = { x: 520, y: 280 };
  const pk = (a: { x: number; y: number }, b: { x: number; y: number }, k: number, lift = 0) => ({
    x: lerp(a.x, b.x, k),
    y: lerp(a.y, b.y, k) - Math.sin(k * Math.PI) * lift,
  });
  const p0 = clamp(local / 1.2);
  const reading = step === 1;
  const docOn = step >= 2;
  const sending = step >= 3;
  const sendK = step === 3 ? ease(clamp(local / 1.4)) : step > 3 ? 1 : 0;

  return (
    <div className="zz-live">
      <Phone n={step} />
      <svg viewBox="70 40 940 500" className="viz rtl-text" preserveAspectRatio="xMidYMid meet">
        <defs>
          <CoreDefs id={id} />
          <linearGradient id={`${id}-scan`} x1="0" x2="1">
            <stop offset="0" stopColor={TEAL} stopOpacity="0" />
            <stop offset="0.5" stopColor={TEAL} stopOpacity="0.55" />
            <stop offset="1" stopColor={TEAL} stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* phone -> core */}
        <path d={`M1000 270 C930 270 880 ${core.y} ${core.x + 70} ${core.y}`} fill="none" stroke={BLUE} strokeOpacity={0.35} strokeWidth={2} strokeDasharray="4 8" />
        {step === 0 &&
          [0, 0.15, 0.3].map((o) => {
            const k = clamp(p0 * 1.3 - o);
            const p = pk({ x: 1000, y: 270 }, { x: core.x + 60, y: core.y }, k);
            return k > 0 && k < 1 ? <Dot key={o} x={p.x} y={p.y} c="#bfe0ff" id={id} /> : null;
          })}

        {/* EMR panel */}
        <g>
          <rect x={emr.x} y={emr.y} width={emr.w} height={emr.h} rx={18} fill="#071a40" stroke={reading ? TEAL : BLUE} strokeWidth={reading ? 3 : 2} strokeOpacity={reading ? 1 : 0.6} />
          <rect x={emr.x} y={emr.y} width={emr.w} height={46} rx={18} fill={BLUE} fillOpacity={0.18} />
          <g fill="none" stroke={BLUE} strokeWidth={2.2} transform={`translate(${emr.x + emr.w - 32} ${emr.y + 23})`}>
            <ellipse cy={-7} rx={11} ry={4} />
            <path d="M-11 -7 V7 A11 4 0 0 0 11 7 V-7 M-11 0 A11 4 0 0 0 11 0" />
          </g>
          <text x={emr.x + emr.w - 56} y={emr.y + 30} textAnchor="end" fontSize={22} fontWeight={800} fill="#eaf4ff">
            EMR
          </text>
          {EMR_ROWS.map((label, r) => {
            const y = emr.y + 66 + r * 36;
            const lit = reading && Math.floor(local * 2.4) % EMR_ROWS.length === r;
            const picked = (step >= 1 && r < 2 && (step > 1 || local * 2.4 > r + 1)) || (step === 1 && lit);
            return (
              <g key={r}>
                <rect x={emr.x + 18} y={y} width={emr.w - 36} height={26} rx={7} fill={picked ? TEAL : '#123468'} fillOpacity={picked ? 0.28 : 0.7} stroke={picked ? TEAL : 'none'} />
                {label ? (
                  <text x={emr.x + emr.w - 32} y={y + 19} textAnchor="end" fontSize={16} fontWeight={600} fill={picked ? '#d8fff6' : '#9fb8d8'}>
                    {label}
                  </text>
                ) : (
                  <rect x={emr.x + 40} y={y + 10} width={120 + ((r * 53) % 110)} height={6} rx={3} fill="#2a4f8f" />
                )}
              </g>
            );
          })}
          {reading && <rect x={emr.x + 10} y={emr.y + 56} width={emr.w - 20} height={emr.h - 66} fill={`url(#${id}-scan)`} transform={`translate(${Math.sin(local * 3) * 120} 0)`} opacity={0.7} />}
        </g>

        {/* core <-> EMR beams */}
        <path d={`M${core.x - 60} ${core.y - 20} C640 160 560 ${emr.y + emr.h / 2} ${emr.x + emr.w} ${emr.y + emr.h / 2}`} fill="none" stroke={TEAL} strokeOpacity={reading ? 0.8 : 0.25} strokeWidth={reading ? 3 : 2} />
        {reading &&
          [0, 0.25, 0.5, 0.75].map((o) => {
            const k = (local * 0.9 + o) % 1;
            const a = { x: emr.x + emr.w, y: emr.y + emr.h / 2 }, b = { x: core.x - 60, y: core.y - 20 };
            const p = pk(a, b, k, 50);
            return <Dot key={o} x={p.x} y={p.y} r={5} c={TEAL} id={id} />;
          })}

        <AgentCore x={core.x} y={core.y} r={62} t={t} id={id} busy={reading ? 1 : 0} />
        <text x={core.x} y={core.y + 120} textAnchor="middle" fontSize={22} fontWeight={800} fill="#eaf4ff">
          סוכן AI
        </text>

        {/* summary document */}
        {docOn && (
          <g transform={`translate(${lerp(doc.x, team.x + 120, sendK)} ${lerp(doc.y, team.y - 30, sendK)}) scale(${lerp(1, 0.6, sendK) * (step === 2 ? ease(clamp(local / 0.6)) : 1)})`}>
            <rect x={-70} y={-88} width={140} height={176} rx={14} fill="#eaf4ff" filter={`url(#${id}-glow)`} />
            <text y={-54} textAnchor="middle" fontSize={17} fontWeight={800} fill="#0b1f45">
              מה השתנה
            </text>
            {[0, 1, 2, 3].map((r) => (
              <rect key={r} x={-50} y={-34 + r * 24} width={[100, 80, 92, 64][r]} height={8} rx={4} fill="#8fa9c8" />
            ))}
            {step >= 3 &&
              [0, 1].map((f) => (
                <g key={f} transform={`translate(${62 - f * 30} -88)`}>
                  <circle r={13} fill={AMBER} />
                  <text y={6} textAnchor="middle" fontSize={17} fontWeight={900} fill="#2a1800">
                    !
                  </text>
                </g>
              ))}
          </g>
        )}
        {sending && (
          <path d={`M${doc.x} ${doc.y} Q${(doc.x + team.x) / 2 + 40} ${team.y - 10} ${team.x + 110} ${team.y - 20}`} fill="none" stroke={AMBER} strokeOpacity={0.5} strokeWidth={2} strokeDasharray="5 8" />
        )}

        {/* next shift */}
        <g>
          <rect x={team.x - 165} y={team.y - 52} width={250} height={100} rx={20} fill="#071a40" stroke={step >= 4 ? GREEN : '#2a4f8f'} strokeWidth={step >= 4 ? 3 : 2} />
          {[-120, -80, -40].map((dx, k) => (
            <PersonIcon key={k} x={team.x + dx} y={team.y - 8} s={1.3} color={step >= 4 ? GREEN : '#9fd8ff'} />
          ))}
          <text x={team.x + 64} y={team.y + 30} textAnchor="end" fontSize={18} fontWeight={700} fill="#dbeaff">
            המשמרת הבאה
          </text>
          {step >= 4 && (
            <g transform={`translate(${team.x + 70} ${team.y - 30})`}>
              <circle r={18} fill={GREEN} />
              <path d="M-8 0 L-2 6 L9 -6" fill="none" stroke="#04132f" strokeWidth={3.5} strokeLinecap="round" />
            </g>
          )}
        </g>
      </svg>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Chapter 2: workflows as a live pipeline                             */
/* ------------------------------------------------------------------ */

const FLOWS = [
  { name: 'העברת משמרת', trigger: 'משמרת מסתיימת', steps: ['שולף היסטוריה ותוצאות בדיקות מה-EMR', 'מסכם מה השתנה', 'מסמן מה המשמרת הבאה צריכה לטפל בו'] },
  { name: 'מעקב אחר מטופלים', trigger: 'הגיע מועד מעקב', steps: ['מעדכן את האדם הנכון', 'עוקב אחר מה שעוד נשאר לעשות', 'ממשיך לעקוב עד שהנושא נסגר'] },
  { name: 'תיאום טיפול מאובטח', trigger: 'צריך לשתף מידע רפואי (PHI)', steps: ['מנתב את המידע רק למי שצריך אותו', 'המנהלים שומרים על שליטה בהרשאות'] },
  { name: 'דיווח ומנהלה', trigger: 'הגיע מועד דוח תקופתי', steps: ['אוסף עדכונים', 'מכין את הדוח', 'עוקב אחר כל מה שחסר'] },
];

function wrap(s: string, max = 18) {
  if (s.length <= max) return [s];
  const words = s.split(' ');
  let best = 1,
    diff = 1e9;
  for (let k = 1; k < words.length; k++) {
    const a = words.slice(0, k).join(' ').length,
      b = words.slice(k).join(' ').length;
    if (Math.abs(a - b) < diff) {
      diff = Math.abs(a - b);
      best = k;
    }
  }
  return [words.slice(0, best).join(' '), words.slice(best).join(' ')];
}

export function ZenzapFlows() {
  const id = useSvgId();
  const t = useClock();
  const [paused, setPaused] = useState(false);
  const { i, setI, local } = useSteps(FLOWS.length, 6000, t, paused);
  const f = FLOWS[i];
  const nodes = useMemo(() => {
    const list = [{ kind: 'trigger', label: f.trigger }, { kind: 'agent', label: 'סוכן AI' }, ...f.steps.map((s) => ({ kind: 'step', label: s })), { kind: 'done', label: 'בוצע' }];
    const n = list.length;
    return list.map((x, k) => {
      const u = k / (n - 1);
      return { ...x, x: lerp(1290, 110, u), y: k % 2 ? 270 : 170 };
    });
  }, [f]);
  const pathD = useMemo(() => {
    let d = `M${nodes[0].x} ${nodes[0].y}`;
    for (let k = 1; k < nodes.length; k++) {
      const a = nodes[k - 1],
        b = nodes[k];
      const mx = (a.x + b.x) / 2;
      d += ` C${mx} ${a.y} ${mx} ${b.y} ${b.x} ${b.y}`;
    }
    return d;
  }, [nodes]);
  const prog = clamp((local - 0.3) / 4.2);
  const at = prog * (nodes.length - 1);
  const head = (() => {
    const k = Math.min(Math.floor(at), nodes.length - 2);
    const u = ease(at - k);
    const a = nodes[k],
      b = nodes[k + 1];
    return { x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, (1 - Math.cos(u * Math.PI)) / 2) };
  })();

  return (
    <div className="zz-flows">
      <div className="zz-tabs">
        {FLOWS.map((x, k) => (
          <button
            key={x.name}
            className={`zz-tab ${k === i ? 'on' : ''}`}
            onClick={() => {
              setPaused(true);
              setI(k);
            }}
          >
            {x.name}
            {k === i && !paused && <motion.span key={`bar-${i}`} className="zz-tab-bar" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 6, ease: 'linear' }} />}
          </button>
        ))}
      </div>
      <svg viewBox="0 0 1400 440" className="viz rtl-text" preserveAspectRatio="xMidYMid meet">
        <defs>
          <CoreDefs id={id} />
        </defs>
        <path d={pathD} fill="none" stroke="#2a4f8f" strokeWidth={4} strokeLinecap="round" />
        <path d={pathD} fill="none" stroke={TEAL} strokeWidth={4} strokeLinecap="round" pathLength={1} strokeDasharray={`${prog} 1`} filter={`url(#${id}-glow)`} />
        {nodes.map((n, k) => {
          const lit = at >= k - 0.02;
          const pop = clamp((at - k + 0.25) * 4);
          const lines = wrap(n.label);
          const col = n.kind === 'trigger' ? AMBER : n.kind === 'done' ? GREEN : TEAL;
          return (
            <g key={`${i}-${k}`} transform={`translate(${n.x} ${n.y})`}>
              {n.kind === 'agent' ? (
                <AgentCore x={0} y={0} r={40} t={t} id={id} busy={lit && !(at > k + 1) ? 1 : 0} />
              ) : (
                <>
                  <circle r={34 + pop * 6} fill={col} opacity={lit ? 0.18 * (1 - Math.abs(pop - 0.5)) + 0.08 : 0} />
                  <circle r={30} fill={lit ? col : '#0b1f45'} stroke={col} strokeWidth={3} strokeOpacity={lit ? 1 : 0.4} filter={lit ? `url(#${id}-glow)` : undefined} />
                  <text y={8} textAnchor="middle" fontSize={22} fontWeight={900} fill={lit ? '#04132f' : col}>
                    {n.kind === 'trigger' ? '⚡' : n.kind === 'done' ? '✓' : k - 1}
                  </text>
                </>
              )}
              {n.kind !== 'agent' &&
                lines.map((ln, li) => (
                  <text
                    key={li}
                    y={(n.y > 220 ? 72 : -56) + li * 26 - (n.y > 220 ? 0 : (lines.length - 1) * 26)}
                    textAnchor="middle"
                    fontSize={21}
                    fontWeight={700}
                    fill={lit ? '#f2f8ff' : '#7f98b8'}
                  >
                    {ln}
                  </text>
                ))}
              {n.kind === 'trigger' && (
                <text y={n.y > 220 ? 130 : -112} textAnchor="middle" fontSize={15} fontWeight={700} fill={AMBER}>
                  הטריגר
                </text>
              )}
            </g>
          );
        })}
        {prog > 0 && prog < 1 && (
          <g>
            <circle cx={head.x} cy={head.y} r={14} fill={TEAL} opacity={0.35} filter={`url(#${id}-glow)`} />
            <circle cx={head.x} cy={head.y} r={7} fill="#eafffb" filter={`url(#${id}-glow)`} />
          </g>
        )}
      </svg>
      <div className="zz-goals">
        {[
          ['איכות הטיפול', 'טיפול טוב ומהיר יותר'],
          ['ציות', 'צמצום סיכוני ציות'],
          ['שימור כוח אדם', 'פחות שחיקה ועזיבה'],
        ].map(([a, b]) => (
          <span key={a}>
            <b>{a}</b> {b}
          </span>
        ))}
        <span className="zz-more">ואפשר לבנות אוטומציה לכל תהליך עבודה אחר</span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Chapter 3: PHI reaches only the people who need it                  */
/* ------------------------------------------------------------------ */

const PEOPLE = [
  { y: 110, ok: true, label: 'הצוות המטפל' },
  { y: 230, ok: false, label: 'ללא הרשאה' },
  { y: 350, ok: true, label: 'רופא תורן' },
  { y: 470, ok: false, label: 'ללא הרשאה' },
];

export function ZenzapSecure() {
  const id = useSvgId();
  const t = useClock();
  const core = { x: 560, y: 290 };
  const src = { x: 930, y: 290 };
  const SH = 118;
  return (
    <div className="zz-secure">
      <svg viewBox="0 0 1000 580" className="viz rtl-text" preserveAspectRatio="xMidYMid meet">
        <defs>
          <CoreDefs id={id} />
          <radialGradient id={`${id}-sh`}>
            <stop offset="0.75" stopColor={TEAL} stopOpacity="0" />
            <stop offset="1" stopColor={TEAL} stopOpacity="0.22" />
          </radialGradient>
        </defs>

        {/* source: PHI record */}
        <g transform={`translate(${src.x} ${src.y})`}>
          <rect x={-54} y={-70} width={108} height={140} rx={14} fill="#071a40" stroke={BLUE} strokeWidth={2.5} />
          <text y={-38} textAnchor="middle" fontSize={22} fontWeight={900} fill="#eaf4ff">
            PHI
          </text>
          {[0, 1, 2].map((r) => (
            <rect key={r} x={-34} y={-18 + r * 20} width={[68, 52, 60][r]} height={7} rx={3.5} fill="#2a4f8f" />
          ))}
          <LockIcon x={0} y={50} s={1.1} color={TEAL} />
          <text y={102} textAnchor="middle" fontSize={17} fontWeight={700} fill="#b9d3ea">
            מידע רפואי
          </text>
        </g>
        <line x1={src.x - 60} y1={src.y} x2={core.x + SH} y2={core.y} stroke={BLUE} strokeOpacity={0.4} strokeWidth={2} strokeDasharray="4 8" />
        {[0, 0.33, 0.66].map((o) => {
          const k = (t * 0.55 + o) % 1;
          return <Dot key={o} x={lerp(src.x - 60, core.x + SH, k)} y={core.y} r={6} c="#bfe0ff" id={id} />;
        })}

        {/* shield */}
        <circle cx={core.x} cy={core.y} r={SH + 6} fill={`url(#${id}-sh)`} />
        <circle cx={core.x} cy={core.y} r={SH} fill="none" stroke={TEAL} strokeWidth={3} strokeDasharray="14 10" transform={`rotate(${t * 18} ${core.x} ${core.y})`} />
        <circle cx={core.x} cy={core.y} r={SH - 14} fill="none" stroke={BLUE} strokeOpacity={0.5} strokeWidth={1.5} strokeDasharray="2 8" transform={`rotate(${-t * 26} ${core.x} ${core.y})`} />
        <AgentCore x={core.x} y={core.y} r={52} t={t} id={id} />

        {/* routing to people */}
        {PEOPLE.map((p, k) => {
          const px = 130;
          const ph = (t * 0.45 + k * 0.27) % 1;
          const ex = core.x - SH, ey = core.y + (p.y - core.y) * 0.35;
          const col = p.ok ? GREEN : RED;
          let dot = null;
          if (p.ok) {
            const x = lerp(ex, px + 70, ph), y = lerp(ey, p.y, ph);
            dot = <Dot x={x} y={y} r={6} c="#d8ffc8" id={id} />;
          } else {
            // rejected packet: leaves the shield, hits the barrier, fades
            const k2 = ph < 0.5 ? ph / 0.5 : 1;
            const x = lerp(ex, 330, k2), y = lerp(ey, lerp(ey, p.y, 0.6), k2);
            dot = ph < 0.62 ? <Dot x={x} y={y} r={6} c="#ffb3bb" id={id} /> : null;
          }
          return (
            <g key={k}>
              <path
                d={`M${ex} ${ey} C${ex - 120} ${ey} ${px + 200} ${p.y} ${px + 70} ${p.y}`}
                fill="none"
                stroke={col}
                strokeOpacity={p.ok ? 0.6 : 0.25}
                strokeWidth={p.ok ? 2.5 : 2}
                strokeDasharray={p.ok ? undefined : '4 8'}
              />
              {!p.ok && (
                <g transform={`translate(330 ${lerp(ey, lerp(ey, p.y, 0.6), 1)})`}>
                  <circle r={18} fill="#2a0712" stroke={RED} strokeWidth={2.5} opacity={ph > 0.45 && ph < 0.75 ? 1 : 0.55} />
                  <path d="M-7 -7 L7 7 M7 -7 L-7 7" stroke="#ff8a96" strokeWidth={3} strokeLinecap="round" />
                </g>
              )}
              {dot}
              <g transform={`translate(${px} ${p.y})`}>
                <circle r={40} fill="#071a40" stroke={col} strokeWidth={2.5} strokeOpacity={p.ok ? 1 : 0.5} />
                <PersonIcon x={0} y={4} s={1.5} color={p.ok ? '#d8ffc8' : '#7f98b8'} />
                {p.ok && (
                  <g transform="translate(28 -28)">
                    <circle r={12} fill={GREEN} />
                    <path d="M-5 0 L-1 4 L6 -4" fill="none" stroke="#04132f" strokeWidth={2.6} strokeLinecap="round" />
                  </g>
                )}
              </g>
              <text x={px} y={p.y + 62} textAnchor="middle" fontSize={16} fontWeight={700} fill={p.ok ? '#d8ffc8' : '#7f98b8'}>
                {p.label}
              </text>
            </g>
          );
        })}
        <text x={core.x} y={core.y + SH + 40} textAnchor="middle" fontSize={20} fontWeight={800} fill="#eaf4ff">
          ההרשאות בשליטת המנהלים
        </text>
      </svg>
      <div className="zz-pillars">
        {[
          { t: 'בטוח ובשליטה', d: 'אתם מחליטים מה כל סוכן יכול לעשות ומי יכול לגשת אליו.' },
          { t: 'אבטחה ברמה ארגונית', d: 'שליטה מלאה, והמידע שלכם לעולם לא משמש לאימון מודלים של AI.' },
          { t: 'מידע רפואי רק למי שצריך', d: 'הסוכן מנתב PHI רק לאנשים הנכונים.' },
        ].map((x, i) => (
          <motion.div key={x.t} className="zz-card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 + i * 0.12 }}>
            <b>{x.t}</b>
            <span>{x.d}</span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
