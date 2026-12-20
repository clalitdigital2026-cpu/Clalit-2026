import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

/* Content follows zenzap.co/solutions/healthcare. Nothing here is a Clalit figure. */

function useStep(count: number, ms: number, paused = false) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (paused) return;
    const h = window.setInterval(() => setI((v) => (v + 1) % count), ms);
    return () => window.clearInterval(h);
  }, [count, ms, paused]);
  return [i, setI] as const;
}

const BotAvatar = () => (
  <span className="zz-avatar bot">
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <rect x="4" y="7" width="16" height="12" rx="4" />
      <path d="M12 3v4M9 13h.01M15 13h.01" />
    </svg>
  </span>
);

/* ------------------------------------------------------------------ */
/* A chat with an AI agent: the shift handoff example                  */
/* ------------------------------------------------------------------ */

type Msg = { from: 'me' | 'bot'; kind?: 'text' | 'voice' | 'photo' | 'work' | 'flag'; text: string };

const HANDOFF: Msg[] = [
  { from: 'me', kind: 'voice', text: 'המשמרת מסתיימת. תכין העברת משמרת' },
  { from: 'bot', kind: 'work', text: 'שולף היסטוריה ותוצאות בדיקות אחרונות מה-EMR' },
  { from: 'bot', text: 'סיכום מה השתנה מאז תחילת המשמרת מוכן' },
  { from: 'bot', kind: 'flag', text: 'סימנתי את מה שהמשמרת הבאה צריכה לטפל בו' },
];

export function ZenzapChat({ compact = false }: { compact?: boolean }) {
  const [n, setN] = useState(1);
  useEffect(() => {
    const h = window.setInterval(() => setN((v) => (v >= HANDOFF.length + 2 ? 1 : v + 1)), compact ? 1400 : 1600);
    return () => window.clearInterval(h);
  }, [compact]);
  const shown = HANDOFF.slice(0, Math.min(n, HANDOFF.length));
  const typing = n > 0 && n < HANDOFF.length && HANDOFF[n]?.from === 'bot';
  return (
    <div className={`zz-chat ${compact ? 'compact' : ''}`}>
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
                exit={{ opacity: 0 }}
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
                {m.kind === 'flag' && <span className="zz-flag" aria-hidden>!</span>}
                <span>{m.text}</span>
              </motion.div>
            ))}
            {typing && (
              <motion.div key="typing" className="zz-msg bot typing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <i />
                <i />
                <i />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        {!compact && (
          <div className="zz-input">
            <span>כתבו הודעה, שלחו הודעה קולית או תמונה</span>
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
        )}
      </div>
      {!compact && (
        <div className="zz-side">
          {[
            { t: 'אם יודעים לשלוח הודעה, יודעים לעבוד עם סוכני AI', d: 'צ׳אט פשוט: מקלידים, שולחים הודעה קולית או תמונה, והסוכן מבצע.' },
            { t: 'עובד על פני ה-EMR, הכלים והצוותים', d: 'הסוכן שולף מידע, מסכם ומעביר הלאה למי שצריך.' },
            { t: 'שום דבר לא הולך לאיבוד בין אנשים ומשמרות', d: 'פחות הלוך ושוב, החלטות מהירות יותר.' },
          ].map((x, i) => (
            <motion.div key={x.t} className="zz-card" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 + i * 0.12 }}>
              <b>{x.t}</b>
              <span>{x.d}</span>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Workflows                                                           */
/* ------------------------------------------------------------------ */

const FLOWS = [
  { name: 'העברת משמרת', trigger: 'משמרת מסתיימת', steps: ['שולף היסטוריה ותוצאות בדיקות מה-EMR', 'מסכם מה השתנה', 'מסמן מה המשמרת הבאה צריכה לטפל בו'] },
  { name: 'מעקב אחר מטופלים', trigger: 'הגיע מועד מעקב', steps: ['מעדכן את האדם הנכון', 'עוקב אחר מה שעוד נשאר לעשות', 'ממשיך לעקוב עד שהנושא נסגר'] },
  { name: 'תיאום טיפול מאובטח', trigger: 'צריך לשתף מידע רפואי (PHI)', steps: ['מנתב את המידע רק למי שצריך אותו', 'המנהלים שומרים על שליטה בהרשאות'] },
  { name: 'דיווח ומנהלה', trigger: 'הגיע מועד דוח תקופתי', steps: ['אוסף עדכונים', 'מכין את הדוח', 'עוקב אחר כל מה שחסר'] },
];

export function ZenzapFlows() {
  const [paused, setPaused] = useState(false);
  const [i, setI] = useStep(FLOWS.length, 5200, paused);
  const f = FLOWS[i];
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
            {k === i && !paused && <motion.span className="zz-tab-bar" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 5.2, ease: 'linear' }} />}
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={f.name} className="zz-track" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.35 }}>
          <div className="zz-node trigger">
            <small>הטריגר</small>
            <b>{f.trigger}</b>
          </div>
          <div className="zz-link" />
          <div className="zz-node agent">
            <BotAvatar />
            <b>סוכן AI</b>
          </div>
          {f.steps.map((s, k) => (
            <motion.div key={s} className="zz-step-wrap" initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 + k * 0.45 }}>
              <div className="zz-link" />
              <div className="zz-node step">
                <span className="zz-num">{k + 1}</span>
                <b>{s}</b>
              </div>
            </motion.div>
          ))}
          <motion.div className="zz-done" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.5 + f.steps.length * 0.45 }}>
            ✓ בוצע
          </motion.div>
        </motion.div>
      </AnimatePresence>
      <div className="zz-more">ואפשר לבנות אוטומציה לכל תהליך עבודה אחר</div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Secure and controlled                                               */
/* ------------------------------------------------------------------ */

const AGENTS = ['סוכן העברת משמרת', 'סוכן מעקב', 'סוכן דיווח'];
const ROLES = ['רופאים', 'סיעוד', 'מנהלה'];
const GRANT = [
  [1, 1, 0],
  [1, 1, 1],
  [0, 0, 1],
];

export function ZenzapSecure() {
  const [hl] = useStep(9, 900);
  return (
    <div className="zz-secure">
      <div className="zz-matrix">
        <div className="zz-mx-title">מי ניגש לאיזה סוכן</div>
        <div className="zz-grid" style={{ gridTemplateColumns: `1.6fr repeat(${ROLES.length}, 1fr)` }}>
          <span />
          {ROLES.map((r) => (
            <span key={r} className="zz-col">
              {r}
            </span>
          ))}
          {AGENTS.map((a, r) => [
            <span key={a} className="zz-row">
              {a}
            </span>,
            ...ROLES.map((_, c) => {
              const on = GRANT[r][c] === 1;
              const active = hl === r * 3 + c;
              return (
                <span key={`${r}-${c}`} className={`zz-cell ${on ? 'on' : 'off'} ${active ? 'hl' : ''}`}>
                  <span className="zz-switch">
                    <i />
                  </span>
                </span>
              );
            }),
          ])}
        </div>
        <div className="zz-mx-note">דוגמה להמחשה</div>
      </div>
      <div className="zz-pillars">
        {[
          { t: 'בטוח ובשליטה', d: 'אתם מחליטים מה כל סוכן יכול לעשות ומי יכול לגשת אליו.' },
          { t: 'אבטחה ברמה ארגונית', d: 'שליטה מלאה, והמידע שלכם לעולם לא משמש לאימון מודלים של AI.' },
          { t: 'מידע רפואי רק למי שצריך', d: 'הסוכן מנתב PHI רק לאנשים הנכונים, והמנהלים שומרים על שליטה בהרשאות.' },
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
