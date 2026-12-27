import { CSSProperties, useEffect, useMemo, useState } from 'react';
import { media } from '../data/media';

/*
 * Monday: the division's project and task management platform.
 * Numbers come from the CTO group's architects task board (27.12.2026), as totals only.
 * Task rows on the board illustration are placeholders, not real tasks.
 */

type Status = 'done' | 'review' | 'stuck' | 'progress' | 'todo';
const STATUS: Record<Status, { t: string; c: string }> = {
  done: { t: 'בוצע', c: '#00c875' },
  review: { t: 'בבדיקות לקוח', c: '#cab641' },
  stuck: { t: 'תקוע', c: '#ff9f40' },
  progress: { t: 'בתהליך', c: '#fdbc00' },
  todo: { t: 'טרם התחיל', c: '#8a96ad' },
};
const ORDER: Status[] = ['done', 'review', 'stuck', 'progress', 'todo'];

/** Steps through 0..count-1 every ms milliseconds. */
function useTick(count: number, ms: number) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const h = window.setInterval(() => setI((v) => (v + 1) % count), ms);
    return () => window.clearInterval(h);
  }, [count, ms]);
  return i;
}

/** Counts up from 0 to `to` once, after `delay` ms. */
function useCount(to: number, ms = 1400, delay = 0) {
  const [v, setV] = useState(0);
  useEffect(() => {
    let raf = 0;
    const t0 = performance.now() + delay;
    const step = (now: number) => {
      const k = Math.min(1, Math.max(0, (now - t0) / ms));
      setV(Math.round(to * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [to, ms, delay]);
  return v;
}

/** After mount, flips to true so CSS transitions can grow bars and rings. */
function useShown(delay = 120) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const h = window.setTimeout(() => setOn(true), delay);
    return () => window.clearTimeout(h);
  }, [delay]);
  return on;
}

const Logo = ({ className = '' }: { className?: string }) => {
  const src = media('monday/logo');
  return <span className={`md-logo ${className}`}>{src ? <img src={src} alt="monday.com" draggable={false} /> : <b>monday.com</b>}</span>;
};

const Pill = ({ s, small }: { s: Status; small?: boolean }) => (
  <span key={s} className={`md-pill ${small ? 'sm' : ''}`} style={{ background: STATUS[s].c }}>
    {STATUS[s].t}
  </span>
);

/* ------------------------------------------------------------------ */
/* Card on the home grid                                               */
/* ------------------------------------------------------------------ */

const CARD_ROWS: Status[][] = [
  ['todo', 'progress', 'done'],
  ['progress', 'done', 'done'],
  ['todo', 'todo', 'progress'],
  ['stuck', 'progress', 'done'],
];

export function MondayCard() {
  const i = useTick(3, 1600);
  return (
    <div className="md-card">
      <Logo />
      <div className="md-card-board">
        {CARD_ROWS.map((r, k) => (
          <div key={k} className="md-card-row" style={{ '--g': ['#ff3d57', '#fdbc00', '#00c875', '#579bfc'][k] } as CSSProperties}>
            <span className="md-bar" style={{ width: `${46 + ((k * 17) % 30)}%` }} />
            <span className="md-card-st" style={{ background: STATUS[r[(i + k) % 3]].c }} />
          </div>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Chapter 1: one board for everyone                                   */
/* ------------------------------------------------------------------ */

const GROUPS: { name: string; c: string; rows: Status[][] }[] = [
  { name: 'ליווי יחידות ארגוניות', c: '#579bfc', rows: [['todo', 'progress', 'done'], ['progress', 'progress', 'done'], ['todo', 'progress', 'progress']] },
  { name: 'פרויקטים רוחביים', c: '#a25ddc', rows: [['progress', 'done', 'done'], ['todo', 'todo', 'progress']] },
  { name: 'חדשנות', c: '#ff3d57', rows: [['progress', 'stuck', 'done'], ['todo', 'progress', 'done']] },
];
const ROLES = ['אנשי הצוות', 'מנהלי הפרויקטים', 'צוות הניהול'];
const COLS = ['המשימה', 'אחראי', 'מועד סיום', 'סטטוס', 'הצעד הבא'];

export function MondayBoard() {
  const step = useTick(3, 2200);
  const rows = GROUPS.reduce((n, g) => n + g.rows.length, 0);
  const focus = useTick(rows, 1100);
  let idx = -1;
  return (
    <div className="md-live">
      <div className="md-board">
        <div className="md-board-head">
          <Logo className="sm" />
          <b>בורד משימות ארכיטקטים · קבוצת CTO</b>
          <span className="md-views">
            <i className="on">טבלה</i>
            <i>קנבן</i>
            <i>דשבורד</i>
          </span>
        </div>
        <div className="md-cols">
          {COLS.map((c) => (
            <span key={c}>{c}</span>
          ))}
        </div>
        {GROUPS.map((g) => (
          <div key={g.name} className="md-group" style={{ '--g': g.c } as CSSProperties}>
            <div className="md-group-name">{g.name}</div>
            {g.rows.map((r, k) => {
              idx += 1;
              const s = r[step];
              return (
                <div key={k} className={`md-row ${idx === focus ? 'focus' : ''}`}>
                  <span className="md-cell">
                    <span className="md-bar" style={{ width: `${55 + ((idx * 23) % 35)}%` }} />
                  </span>
                  <span className="md-cell">
                    <span className="md-av" style={{ background: ['#579bfc', '#00c875', '#a25ddc', '#ff9f40'][idx % 4] }} />
                  </span>
                  <span className="md-cell">
                    <span className="md-date" />
                  </span>
                  <span className="md-cell st">
                    <Pill s={s} />
                  </span>
                  <span className="md-cell">
                    <span className="md-bar dim" style={{ width: `${40 + ((idx * 31) % 40)}%` }} />
                  </span>
                </div>
              );
            })}
          </div>
        ))}
      </div>
      <div className="md-roles">
        <div className="md-roles-t">כולם רואים את אותה תמונה</div>
        {ROLES.map((r, k) => (
          <div key={r} className="md-role" style={{ animationDelay: `${k * 0.6}s` }}>
            <span className="md-eye">
              <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            </span>
            <b>{r}</b>
            <span className="md-beam" />
          </div>
        ))}
        <div className="md-know">
          {['מהי המשימה', 'מה מועד הסיום', 'מה הסטטוס', 'מה הצעד הבא'].map((q, k) => (
            <span key={q} className={k === focus % 4 ? 'on' : ''}>
              {q}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Chapter 2: the board in numbers                                     */
/* ------------------------------------------------------------------ */

const TOTALS: { s: Status; n: number }[] = [
  { s: 'done', n: 158 },
  { s: 'progress', n: 62 },
  { s: 'todo', n: 61 },
  { s: 'stuck', n: 12 },
  { s: 'review', n: 1 },
];
const ALL = 288;

function Donut() {
  const on = useShown(200);
  const R = 150;
  const C = 2 * Math.PI * R;
  let acc = 0;
  const done = useCount(158, 1600, 300);
  return (
    <div className="md-donut">
      <svg viewBox="-200 -200 400 400" className="viz">
        <circle r={R} fill="none" stroke="rgba(120,170,255,0.12)" strokeWidth={44} />
        {TOTALS.map(({ s, n }) => {
          const len = (n / ALL) * C;
          const off = acc;
          acc += len;
          return (
            <circle
              key={s}
              r={R}
              fill="none"
              stroke={STATUS[s].c}
              strokeWidth={44}
              strokeDasharray={`${on ? Math.max(0, len - 3) : 0} ${C}`}
              strokeDashoffset={-off}
              transform="rotate(-90)"
              style={{ transition: `stroke-dasharray 1.4s cubic-bezier(.2,.8,.2,1) ${0.2 + off / C}s` }}
            />
          );
        })}
      </svg>
      <div className="md-donut-c">
        <b className="num">{Math.round((done / ALL) * 100)}%</b>
        <span>מהמשימות בוצעו</span>
      </div>
    </div>
  );
}

function Kpi({ n, t, c, delay }: { n: number; t: string; c: string; delay: number }) {
  const v = useCount(n, 1500, delay);
  return (
    <div className="md-kpi" style={{ '--k': c } as CSSProperties}>
      <b className="num">{v}</b>
      <span>{t}</span>
    </div>
  );
}

export function MondayNumbers() {
  return (
    <div className="md-numbers">
      <div className="md-kpis">
        <Kpi n={288} t="משימות בבורד" c="#eaf4ff" delay={0} />
        <Kpi n={158} t="משימות שבוצעו" c="#00c875" delay={200} />
        <Kpi n={130} t="משימות על השולחן" c="#fdbc00" delay={400} />
        <Kpi n={69} t="משימות במערכות קריטיות" c="#ff3d57" delay={600} />
      </div>
      <Donut />
      <div className="md-legend">
        {TOTALS.map(({ s, n }) => (
          <div key={s} className="md-leg">
            <span className="md-leg-dot" style={{ background: STATUS[s].c }} />
            <span>{STATUS[s].t}</span>
            <b className="num">{n}</b>
          </div>
        ))}
        <div className="md-split">
          <span>מתוך המשימות שבוצעו: </span>
          <b className="num">79</b> ממוסדות וחטיבה · <b className="num">79</b> מפרויקטים
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Chapter 3: by work vector                                           */
/* ------------------------------------------------------------------ */

const VECTORS: { name: string; v: Partial<Record<Status, number>> }[] = [
  { name: 'ליווי יחידות ארגוניות', v: { done: 90, review: 1, stuck: 11, progress: 39, todo: 37 } },
  { name: 'פרויקטים רוחביים', v: { done: 22, progress: 7, todo: 9 } },
  { name: 'חדשנות', v: { done: 21, stuck: 1, progress: 4, todo: 5 } },
  { name: 'Governance ותקנים', v: { done: 21, progress: 1, todo: 2 } },
  { name: 'פרויקטים אסטרטגיים', v: { done: 2, progress: 7, todo: 2 } },
  { name: 'טיפול בתקלות', v: { done: 2, progress: 3 } },
  { name: 'יוזמות', v: { progress: 1 } },
];

export function MondayVectors() {
  const on = useShown(150);
  const max = 178;
  return (
    <div className="md-vectors">
      {VECTORS.map((vec, i) => {
        const total = ORDER.reduce((n, s) => n + (vec.v[s] ?? 0), 0);
        return (
          <div key={vec.name} className="md-vec">
            <span className="md-vec-name" dir="auto">
              {vec.name}
            </span>
            <div className="md-vec-track">
              <div className="md-vec-bar" style={{ width: on ? `${Math.max(1.5, (total / max) * 100)}%` : '0%', transitionDelay: `${i * 0.12}s` }}>
                {ORDER.map((s) =>
                  vec.v[s] ? (
                    <span key={s} style={{ flex: vec.v[s], background: STATUS[s].c }} title={`${STATUS[s].t}: ${vec.v[s]}`}>
                      {(vec.v[s] ?? 0) >= 7 && <i className="num">{vec.v[s]}</i>}
                    </span>
                  ) : null,
                )}
              </div>
              <b className="md-vec-total num" style={{ opacity: on ? 1 : 0, transitionDelay: `${0.8 + i * 0.12}s` }}>
                {total}
              </b>
            </div>
          </div>
        );
      })}
      <div className="md-legend row">
        {ORDER.map((s) => (
          <div key={s} className="md-leg">
            <span className="md-leg-dot" style={{ background: STATUS[s].c }} />
            <span>{STATUS[s].t}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Chapter 4: who is on the table                                      */
/* ------------------------------------------------------------------ */

const DIVISION = [
  { n: 'משאבי מערכות ליבה', v: 18 },
  { n: 'אגף בריאות דיגיטלית', v: 3 },
  { n: 'דיגיטל', v: 2 },
  { n: 'אגף תשתיות ואבטחת מידע', v: 1 },
  { n: 'דאטה', v: 1 },
];
const INSTITUTIONS = [
  { n: 'כרמל', v: 7 },
  { n: 'בילינסון', v: 6 },
  { n: 'כללית מושלם', v: 5 },
  { n: 'שניידר', v: 4 },
  { n: 'מחוז חיפה וגליל מערבי', v: 4 },
  { n: 'מערך החדשנות', v: 3 },
  { n: 'מחוז תל אביב יפו', v: 3 },
  { n: 'משאבי אנוש - שכר', v: 2 },
  { n: 'מחוז מרכז', v: 2 },
  { n: 'קפלן', v: 1 },
  { n: 'מחוז דן פתח תקווה', v: 1 },
  { n: 'מאיר', v: 1 },
  { n: 'לוינשטיין', v: 1 },
  { n: 'גהה', v: 1 },
  { n: 'בית רבקה', v: 1 },
];

type Bub = { n: string; v: number; x: number; y: number; r: number };

/** Packs circles around a centre, largest first, on a spiral. */
function pack(items: { n: string; v: number }[], scale: number, w: number, h: number): Bub[] {
  const out: Bub[] = [];
  for (const it of [...items].sort((a, b) => b.v - a.v)) {
    const r = 24 + Math.sqrt(it.v) * scale;
    let a = 0;
    let d = 0;
    for (;;) {
      const x = w / 2 + Math.cos(a) * d * 1.25;
      const y = h / 2 + Math.sin(a) * d;
      if (out.every((o) => Math.hypot(o.x - x, o.y - y) > o.r + r + (o.r < 41 || r < 41 ? 26 : 8))) {
        out.push({ ...it, x, y, r });
        break;
      }
      a += 0.35;
      d += 0.9;
    }
  }
  return out;
}

function Cluster({ title, items, c, scale, total }: { title: string; items: { n: string; v: number }[]; c: string; scale: number; total: number }) {
  const bubs = useMemo(() => pack(items, scale, 0, 0), [items, scale]);
  const pad = 30;
  const x0 = Math.min(...bubs.map((b) => b.x - b.r)) - pad;
  const x1 = Math.max(...bubs.map((b) => b.x + b.r)) + pad;
  const y0 = Math.min(...bubs.map((b) => b.y - b.r)) - pad;
  const y1 = Math.max(...bubs.map((b) => b.y + b.r)) + pad;
  const on = useShown(150);
  const sum = useCount(total, 1300, 300);
  const gid = `md-g-${c.slice(1)}`;
  return (
    <div className="md-cluster" style={{ '--c': c } as CSSProperties}>
      <div className="md-cluster-h">
        <b className="num">{sum}</b>
        <span>{title}</span>
      </div>
      <svg className="viz rtl-text md-bubbles" viewBox={`${x0} ${y0} ${x1 - x0} ${y1 - y0}`} preserveAspectRatio="xMidYMid meet">
        <defs>
          <radialGradient id={gid} cx="0.35" cy="0.3" r="0.8">
            <stop offset="0" stopColor="#fff" stopOpacity="0.45" />
            <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
        </defs>
        {bubs.map((b, i) => {
          const big = b.r > 40;
          const words = b.n.split(' ');
          const lines = big && words.length > 2 ? [words.slice(0, Math.ceil(words.length / 2)).join(' '), words.slice(Math.ceil(words.length / 2)).join(' ')] : [b.n];
          const fs = Math.min(20, Math.max(15, b.r * 0.26));
          return (
            <g key={b.n} transform={`translate(${b.x} ${b.y})`}>
              <g className="md-bub" style={{ transform: `scale(${on ? 1 : 0})`, transitionDelay: `${i * 0.06}s`, animationDelay: `${(i % 5) * -1.3}s` }}>
                <circle r={b.r} fill={c} />
                <circle r={b.r} fill={`url(#${gid})`} />
                <text y={big ? -4 : b.r * 0.22} textAnchor="middle" fontSize={Math.max(20, b.r * 0.62)} fontWeight={800} fill="#fff" className="num">
                  {b.v}
                </text>
                {big ? (
                  lines.map((l, k) => (
                    <text key={l} y={b.r * 0.34 + k * (fs + 2)} textAnchor="middle" fontSize={fs} fontWeight={700} fill="#fff">
                      {l}
                    </text>
                  ))
                ) : (
                  <text y={b.r + 18} textAnchor="middle" fontSize={15} fontWeight={600} fill="#dbeaff">
                    {b.n}
                  </text>
                )}
              </g>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function MondayTable() {
  return (
    <div className="md-table">
      <Cluster title="משימות מיחידות החטיבה" items={DIVISION} c="#ff3d57" scale={23} total={25} />
      <Cluster title="משימות ממוסדות וחברות בנות" items={INSTITUTIONS} c="#fdbc00" scale={21} total={42} />
    </div>
  );
}
