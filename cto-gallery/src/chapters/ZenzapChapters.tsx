import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { GlowDefs, LockIcon, PersonIcon, useSvgId } from "../visuals/common";
import { useClock } from "./StarlinkChapters";

/*
 * Zenzap: secure internal messaging for clinical and professional teams.
 * Everything shown is an illustration: no real people, patients or records.
 */

const BLUE = "#5aa9ff";
const TEAL = "#2de2c4";
const GREEN = "#6fe04c";
const AMBER = "#ffc450";
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const ease = (k: number) =>
  k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;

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

const Dot = ({
  x,
  y,
  r = 6,
  c = "#d8fff6",
  id,
}: {
  x: number;
  y: number;
  r?: number;
  c?: string;
  id: string;
}) => <circle cx={x} cy={y} r={r} fill={c} filter={`url(#${id}-glow)`} />;

/* ------------------------------------------------------------------ */
/* Team network around a secure hub                                    */
/* ------------------------------------------------------------------ */

const TEAM_COL = [BLUE, TEAL, GREEN, AMBER, "#8b9bff", "#ff8fb1"];

function TeamNetwork({
  t,
  step,
  local,
  compact = false,
}: {
  t: number;
  step: number;
  local: number;
  compact?: boolean;
}) {
  const id = useSvgId();
  const W = compact ? 320 : 760;
  const H = compact ? 210 : 560;
  const C = { x: W / 2, y: H / 2 };
  const R = compact ? { x: 120, y: 72 } : { x: 290, y: 205 };
  const n = 6;
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2 + t * 0.05;
    return { x: C.x + Math.cos(a) * R.x, y: C.y + Math.sin(a) * R.y };
  });
  const sender = step % n;
  const k = clamp(local / 1.5);
  const s = compact ? 0.62 : 1;
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="viz rtl-text"
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <GlowDefs id={id} std={compact ? 3 : 5} />
        <radialGradient id={`${id}-hub`}>
          <stop offset="0" stopColor={TEAL} stopOpacity="0.45" />
          <stop offset="1" stopColor={TEAL} stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* the organisation's secure perimeter */}
      <ellipse
        cx={C.x}
        cy={C.y}
        rx={R.x + 70 * s}
        ry={R.y + 60 * s}
        fill="none"
        stroke={TEAL}
        strokeOpacity={0.35}
        strokeWidth={2}
        strokeDasharray="10 10"
        transform={`rotate(${t * 3} ${C.x} ${C.y})`}
      />
      {!compact && (
        <text
          x={C.x}
          y={C.y - R.y - 76}
          textAnchor="middle"
          fontSize={17}
          fontWeight={700}
          fill={TEAL}
          opacity={0.85}
        >
          בתוך הארגון · מאובטח
        </text>
      )}
      {pts.map((p, i) => (
        <line
          key={i}
          x1={p.x}
          y1={p.y}
          x2={C.x}
          y2={C.y}
          stroke={TEAM_COL[i]}
          strokeOpacity={0.35}
          strokeWidth={compact ? 1.4 : 2}
        />
      ))}
      {/* a message: sender -> hub -> everyone else */}
      {k < 0.5 && (
        <Dot
          x={lerp(pts[sender].x, C.x, ease(k * 2))}
          y={lerp(pts[sender].y, C.y, ease(k * 2))}
          r={compact ? 4 : 7}
          c="#eafcff"
          id={id}
        />
      )}
      {k >= 0.5 &&
        k < 1 &&
        pts.map((p, i) =>
          i === sender ? null : (
            <Dot
              key={i}
              x={lerp(C.x, p.x, ease((k - 0.5) * 2))}
              y={lerp(C.y, p.y, ease((k - 0.5) * 2))}
              r={compact ? 3.5 : 6}
              c={TEAM_COL[i]}
              id={id}
            />
          ),
        )}
      <circle
        cx={C.x}
        cy={C.y}
        r={compact ? 60 : 120}
        fill={`url(#${id}-hub)`}
      />
      <g transform={`translate(${C.x} ${C.y})`}>
        <circle
          r={compact ? 26 : 48}
          fill="#071a40"
          stroke={TEAL}
          strokeWidth={3}
          filter={`url(#${id}-glow)`}
        />
        {[0, 1].map((r) => {
          const ph = (t * 0.6 + r / 2) % 1;
          return (
            <circle
              key={r}
              r={(compact ? 26 : 48) + ph * (compact ? 24 : 50)}
              fill="none"
              stroke={TEAL}
              strokeWidth={2}
              opacity={(1 - ph) * 0.5}
            />
          );
        })}
        <LockIcon x={0} y={-2} s={compact ? 1.4 : 2.4} color={TEAL} />
      </g>
      {pts.map((p, i) => {
        const got = k >= 0.75 && i !== sender;
        const isS = i === sender && k < 0.6;
        return (
          <g key={`a${i}`} transform={`translate(${p.x} ${p.y})`}>
            <circle
              r={(compact ? 19 : 36) * (isS ? 1.12 : 1)}
              fill="#0b1f45"
              stroke={TEAM_COL[i]}
              strokeWidth={compact ? 2 : 3}
            />
            <PersonIcon
              x={0}
              y={compact ? 2 : 4}
              s={compact ? 0.85 : 1.6}
              color={TEAM_COL[i]}
            />
            {/* chat bubble pops on the sender, tick on the receivers */}
            {isS && (
              <g
                transform={`translate(${compact ? 16 : 30} ${compact ? -20 : -38})`}
              >
                <rect
                  x={compact ? -14 : -24}
                  y={compact ? -9 : -15}
                  width={compact ? 28 : 48}
                  height={compact ? 18 : 30}
                  rx={compact ? 7 : 12}
                  fill={TEAM_COL[i]}
                />
                {[0, 1, 2].map((d) => (
                  <circle
                    key={d}
                    cx={(d - 1) * (compact ? 6 : 10)}
                    cy={0}
                    r={compact ? 2 : 3.2}
                    fill="#04132f"
                    opacity={0.4 + 0.6 * Math.max(0, Math.sin(t * 8 - d))}
                  />
                ))}
              </g>
            )}
            {got && (
              <g
                transform={`translate(${compact ? 15 : 28} ${compact ? -15 : -28})`}
              >
                <circle r={compact ? 7 : 12} fill={GREEN} />
                <path
                  d={compact ? "M-3 0 L-1 2.5 L3.5 -2.5" : "M-5 0 L-1 4 L6 -4"}
                  fill="none"
                  stroke="#04132f"
                  strokeWidth={compact ? 1.8 : 2.6}
                  strokeLinecap="round"
                />
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}

export function ZenzapCard() {
  const t = useClock();
  const { i, local } = useSteps(6, 1700, t);
  return <TeamNetwork t={t} step={i} local={local} compact />;
}

/* ------------------------------------------------------------------ */
/* Chapter 1: secure team chat                                         */
/* ------------------------------------------------------------------ */

type Kind = "text" | "image" | "video" | "poll" | "more";
type Msg = {
  from: "me" | "them";
  who?: string;
  kind: Kind;
  text?: string;
  c?: string;
};

const CHAT: Msg[] = [
  {
    from: "them",
    who: "צוות קליני",
    kind: "text",
    text: "בוקר טוב לכולם, מעדכנים כאן על המשמרת",
    c: TEAL,
  },
  { from: "me", kind: "image", text: "צילום ששיתפתי" },
  { from: "them", who: "צוות מקצועי", kind: "video", c: AMBER },
  { from: "me", kind: "poll", text: "מתי נוח לישיבת צוות?" },
];
const FEATURES: { k: Kind | "chat"; t: string }[] = [
  { k: "chat", t: "התכתבות 1:1 ובקבוצות" },
  { k: "image", t: "שיתוף תמונות" },
  { k: "video", t: "שיתוף סרטונים" },
  { k: "poll", t: "סקרים" },
  { k: "more", t: "ועוד" },
];

function PollBubble({ local }: { local: number }) {
  const v = [0.62, 0.38].map((x) => x * ease(clamp((local - 0.3) / 1.2)));
  return (
    <div className="zz-poll">
      <b>מתי נוח לישיבת צוות?</b>
      {["בוקר", "צהריים"].map((o, i) => (
        <div key={o} className="zz-poll-opt">
          <span className="zz-poll-bar" style={{ width: `${v[i] * 100}%` }} />
          <span className="zz-poll-l">{o}</span>
          <span className="zz-poll-n">{Math.round(v[i] * 100)}%</span>
        </div>
      ))}
    </div>
  );
}

function ChatPhone({ step, local }: { step: number; local: number }) {
  const last = Math.min(step, CHAT.length - 1);
  const first = Math.max(0, last - 1);
  const shown = CHAT.slice(first, last + 1);
  return (
    <div className="zz-phone">
      <div className="zz-head">
        <span className="zz-avatar group">
          <svg
            viewBox="0 0 24 24"
            width="20"
            height="20"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <circle cx="9" cy="8" r="3.2" />
            <path d="M3 19c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5" />
            <circle cx="17" cy="9" r="2.6" />
            <path d="M16 13.6c2.9.2 5 2.2 5 5" />
          </svg>
        </span>
        <div>
          <b>צוות המרפאה</b>
          <small>
            <svg
              viewBox="0 0 24 24"
              width="12"
              height="12"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
            >
              <rect x="5" y="11" width="14" height="9" rx="2" />
              <path d="M8 11V8a4 4 0 0 1 8 0v3" />
            </svg>{" "}
            קבוצה מאובטחת · 6 משתתפים
          </small>
        </div>
      </div>
      <div className="zz-msgs">
        <AnimatePresence initial={false}>
          {shown.map((m, j) => {
            const i = first + j;
            return (
              <motion.div
                key={i}
                layout
                className={`zz-msg ${m.from === "me" ? "me" : "bot"} k-${m.kind}`}
                initial={{ opacity: 0, y: 18, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.4, ease: [0.2, 0.8, 0.2, 1] }}
              >
                {m.who && (
                  <span className="zz-who" style={{ color: m.c }}>
                    {m.who}
                  </span>
                )}
                {m.kind === "text" && <span>{m.text}</span>}
                {m.kind === "image" && (
                  <span className="zz-media img">
                    <svg
                      viewBox="0 0 160 96"
                      preserveAspectRatio="xMidYMid slice"
                    >
                      <rect width="160" height="96" fill="#1e6bff" />
                      <circle cx="122" cy="26" r="12" fill="#ffd36b" />
                      <path
                        d="M0 96 L44 46 L76 78 L104 54 L160 96 Z"
                        fill="#2de2c4"
                      />
                      <path
                        d="M0 96 L44 46 L60 64 L30 96 Z"
                        fill="#6fe04c"
                        opacity="0.7"
                      />
                    </svg>
                  </span>
                )}
                {m.kind === "video" && (
                  <span className="zz-media vid">
                    <span className="zz-play">▶</span>
                    <span className="zz-dur">0:42</span>
                    {i === last && (
                      <span
                        className="zz-prog"
                        style={{ width: `${clamp(local / 2) * 100}%` }}
                      />
                    )}
                  </span>
                )}
                {m.kind === "poll" && (
                  <PollBubble local={i === last ? local : 9} />
                )}
                <span className="zz-ticks">✓✓</span>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
      <div className="zz-input">
        <span>הודעה לצוות…</span>
        <span className="zz-icons" aria-hidden>
          <svg
            viewBox="0 0 24 24"
            width="20"
            height="20"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <rect x="3" y="5" width="18" height="14" rx="3" />
            <circle cx="12" cy="12" r="3.5" />
          </svg>
          <svg
            viewBox="0 0 24 24"
            width="20"
            height="20"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
          </svg>
        </span>
      </div>
    </div>
  );
}

export function ZenzapChat() {
  const t = useClock();
  const { i: step, local } = useSteps(6, 2200, t);
  const on = (k: Kind | "chat") => {
    if (k === "chat") return step >= 0;
    if (k === "more") return step >= 4;
    return CHAT.findIndex((m) => m.kind === k) <= step;
  };
  const current: Kind | "chat" =
    step === 0 ? "chat" : step < CHAT.length ? CHAT[step].kind : "more";
  return (
    <div className="zz-live">
      <ChatPhone step={step} local={local} />
      <div className="zz-net">
        <TeamNetwork t={t} step={step} local={local} />
        <div className="zz-features">
          {FEATURES.map((f) => (
            <span
              key={f.t}
              className={`zz-feat ${on(f.k) ? "on" : ""} ${current === f.k ? "now" : ""}`}
            >
              {f.t}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Chapter 2: sharing from the medical record into the conversation    */
/* ------------------------------------------------------------------ */

const REC_ROWS = ["סיכום ביקור", "תוצאות בדיקות", "מסמכים", "הפניות"];

export function ZenzapRecord() {
  const id = useSvgId();
  const t = useClock();
  // 0 pick a row, 1 it flies into the chat, 2 team members see it, 3 hold
  const { i: step, local } = useSteps(4, 2100, t);
  const [row, setRow] = useState(0);
  useEffect(() => {
    if (step === 0) setRow((r) => (r + 1) % REC_ROWS.length);
  }, [step]);
  const rec = { x: 90, y: 90, w: 380, h: 380 };
  const chat = { x: 900, y: 90, w: 420, h: 380 };
  const rowY = rec.y + 100 + row * 62;
  const fly = step === 1 ? ease(clamp(local / 1.4)) : step > 1 ? 1 : 0;
  const from = { x: rec.x + rec.w - 20, y: rowY + 20 };
  const to = { x: chat.x + 40, y: chat.y + 250 };
  const card = {
    x: lerp(from.x, to.x, fly),
    y: lerp(from.y, to.y, fly) - Math.sin(fly * Math.PI) * 120,
  };
  return (
    <svg
      viewBox="0 0 1400 560"
      className="viz rtl-text"
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <GlowDefs id={id} std={6} />
        <linearGradient id={`${id}-arc`} x1="0" x2="1">
          <stop offset="0" stopColor={BLUE} />
          <stop offset="1" stopColor={TEAL} />
        </linearGradient>
      </defs>
      {/* medical record */}
      <g>
        <rect
          x={rec.x}
          y={rec.y}
          width={rec.w}
          height={rec.h}
          rx={22}
          fill="#071a40"
          stroke={BLUE}
          strokeWidth={2.5}
        />
        <rect
          x={rec.x}
          y={rec.y}
          width={rec.w}
          height={60}
          rx={22}
          fill={BLUE}
          fillOpacity={0.18}
        />
        <text
          x={rec.x + rec.w - 26}
          y={rec.y + 38}
          textAnchor="end"
          fontSize={24}
          fontWeight={800}
          fill="#eaf4ff"
        >
          תיק רפואי
        </text>
        <g
          transform={`translate(${rec.x + 40} ${rec.y + 30})`}
          fill="none"
          stroke={BLUE}
          strokeWidth={2.4}
        >
          <rect x={-12} y={-14} width={24} height={28} rx={3} />
          <path d="M-5 -2 H5 M0 -7 V3" stroke={GREEN} />
        </g>
        {REC_ROWS.map((r, i) => {
          const y = rec.y + 100 + i * 62;
          const sel = i === row && step <= 1;
          return (
            <g key={r}>
              <rect
                x={rec.x + 22}
                y={y}
                width={rec.w - 44}
                height={44}
                rx={10}
                fill={sel ? TEAL : "#123468"}
                fillOpacity={sel ? 0.25 : 0.7}
                stroke={sel ? TEAL : "none"}
                strokeWidth={2}
              />
              <text
                x={rec.x + rec.w - 42}
                y={y + 29}
                textAnchor="end"
                fontSize={19}
                fontWeight={700}
                fill={sel ? "#d8fff6" : "#b9d3ea"}
              >
                {r}
              </text>
              <rect
                x={rec.x + 44}
                y={y + 18}
                width={90 + ((i * 41) % 60)}
                height={8}
                rx={4}
                fill="#2a4f8f"
              />
              {sel && (
                <g transform={`translate(${rec.x + rec.w - 6} ${y + 22})`}>
                  <circle r={14} fill={TEAL} />
                  <path
                    d="M-5 0 H5 M1 -5 L6 0 L1 5"
                    fill="none"
                    stroke="#04132f"
                    strokeWidth={2.6}
                    strokeLinecap="round"
                  />
                </g>
              )}
            </g>
          );
        })}
      </g>

      {/* the link between the systems */}
      <path
        d={`M${rec.x + rec.w} ${rec.y + rec.h / 2} C700 ${rec.y - 40} 760 ${rec.y - 40} ${chat.x} ${chat.y + chat.h / 2}`}
        fill="none"
        stroke={`url(#${id}-arc)`}
        strokeWidth={3}
        strokeOpacity={0.4}
        strokeDasharray="6 10"
      />
      {[0, 1, 2, 3].map((q) => {
        const u = (t * 0.35 + q / 4) % 1;
        const P0 = [rec.x + rec.w, rec.y + rec.h / 2];
        const P1 = [700, rec.y - 40];
        const P2 = [760, rec.y - 40];
        const P3 = [chat.x, chat.y + chat.h / 2];
        const b = (a: number, b1: number, c: number, d: number) =>
          (1 - u) ** 3 * a +
          3 * (1 - u) ** 2 * u * b1 +
          3 * (1 - u) * u * u * c +
          u ** 3 * d;
        return (
          <circle
            key={q}
            cx={b(P0[0], P1[0], P2[0], P3[0])}
            cy={b(P0[1], P1[1], P2[1], P3[1])}
            r={5}
            fill={q % 2 ? TEAL : BLUE}
            filter={`url(#${id}-glow)`}
            opacity={Math.sin(u * Math.PI)}
          />
        );
      })}
      <g transform={`translate(685 ${rec.y + 30})`}>
        <circle
          r={34}
          fill="#071a40"
          stroke={TEAL}
          strokeWidth={2.5}
          filter={`url(#${id}-glow)`}
        />
        <LockIcon x={0} y={-1} s={1.8} color={TEAL} />
      </g>
      <text
        x={685}
        y={rec.y + 96}
        textAnchor="middle"
        fontSize={18}
        fontWeight={700}
        fill={TEAL}
      >
        חיבור מאובטח
      </text>

      {/* chat */}
      <g>
        <rect
          x={chat.x}
          y={chat.y}
          width={chat.w}
          height={chat.h}
          rx={30}
          fill="#06173a"
          stroke={TEAL}
          strokeWidth={2.5}
        />
        <rect
          x={chat.x}
          y={chat.y}
          width={chat.w}
          height={64}
          rx={30}
          fill={TEAL}
          fillOpacity={0.12}
        />
        <text
          x={chat.x + chat.w - 26}
          y={chat.y + 40}
          textAnchor="end"
          fontSize={22}
          fontWeight={800}
          fill="#eaf4ff"
        >
          צוות המרפאה
        </text>
        <rect
          x={chat.x + chat.w - 290}
          y={chat.y + 90}
          width={264}
          height={52}
          rx={16}
          fill="#143264"
        />
        <text
          x={chat.x + chat.w - 44}
          y={chat.y + 122}
          textAnchor="end"
          fontSize={17}
          fill="#dbeaff"
        >
          אפשר לשתף את המידע הרלוונטי?
        </text>
        {step >= 2 && (
          <g>
            {[0, 1, 2].map((k) => (
              <g
                key={k}
                transform={`translate(${chat.x + 70 + k * 46} ${chat.y + chat.h - 40}) scale(${ease(clamp((local - k * 0.25) / 0.4))})`}
              >
                <circle
                  r={18}
                  fill="#0b1f45"
                  stroke={TEAM_COL[k]}
                  strokeWidth={2.5}
                />
                <PersonIcon x={0} y={2} s={0.8} color={TEAM_COL[k]} />
              </g>
            ))}
            <text
              x={chat.x + 216}
              y={chat.y + chat.h - 33}
              fontSize={16}
              fill={GREEN}
              fontWeight={700}
              opacity={clamp((local - 0.6) / 0.4)}
            >
              ✓✓ נצפה
            </text>
          </g>
        )}
      </g>

      {/* the shared record card */}
      <g
        transform={`translate(${card.x} ${card.y}) scale(${lerp(0.85, 1, fly)})`}
        opacity={step === 3 && local > 1.6 ? 1 - clamp((local - 1.6) / 0.4) : 1}
      >
        <rect
          x={0}
          y={-36}
          width={250}
          height={86}
          rx={16}
          fill="#eaf4ff"
          filter={`url(#${id}-glow)`}
        />
        <rect
          x={14}
          y={-22}
          width={44}
          height={58}
          rx={8}
          fill={BLUE}
          fillOpacity={0.2}
          stroke={BLUE}
          strokeWidth={2}
        />
        <path
          d="M26 -6 H46 M26 6 H46 M26 18 H40"
          stroke={BLUE}
          strokeWidth={2.4}
          strokeLinecap="round"
        />
        <text
          x={232}
          y={-4}
          textAnchor="end"
          fontSize={18}
          fontWeight={800}
          fill="#0b1f45"
        >
          {REC_ROWS[row]}
        </text>
        <text x={232} y={22} textAnchor="end" fontSize={14} fill="#3d5a80">
          מתוך התיק הרפואי
        </text>
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Chapter 3: tasks and Group Practice                                 */
/* ------------------------------------------------------------------ */

const COLS = ["פתוחה", "בטיפול", "הושלמה"];
const TASKS = [
  { t: "מעקב אחרי מטופל", c: TEAL },
  { t: "תיאום בדיקה", c: AMBER },
  { t: "עדכון הצוות", c: "#8b9bff" },
];

export function ZenzapTasks() {
  const id = useSvgId();
  const t = useClock();
  const cycle = 9;
  const T = t % cycle;
  // each task: created from a chat bubble, assigned, then moves column by column
  const pos = TASKS.map((_, i) => {
    const t0 = i * 1.2;
    const col =
      T < t0 + 1.2
        ? 0
        : T < t0 + 3.6
          ? lerp(0, 1, ease(clamp((T - t0 - 1.2) / 0.8)))
          : lerp(1, 2, ease(clamp((T - t0 - 3.6) / 0.8)));
    return { born: clamp((T - t0) / 0.6), col };
  });
  const colX = (c: number) => 1150 - c * 300;
  const ring = Array.from({ length: 5 }, (_, i) => {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2 + t * 0.12;
    return { x: 190 + Math.cos(a) * 125, y: 290 + Math.sin(a) * 125 };
  });
  return (
    <svg
      viewBox="0 0 1400 560"
      className="viz rtl-text"
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <GlowDefs id={id} std={5} />
      </defs>
      {/* task board */}
      {COLS.map((c, i) => (
        <g key={c}>
          <rect
            x={colX(i) - 130}
            y={70}
            width={260}
            height={440}
            rx={22}
            fill="#071a40"
            stroke={i === 2 ? GREEN : BLUE}
            strokeOpacity={0.45}
            strokeWidth={2}
          />
          <text
            x={colX(i)}
            y={110}
            textAnchor="middle"
            fontSize={22}
            fontWeight={800}
            fill={i === 2 ? GREEN : "#eaf4ff"}
          >
            {c}
          </text>
        </g>
      ))}
      {TASKS.map((task, i) => {
        const p = pos[i];
        if (p.born <= 0) return null;
        const x = lerp(
          colX(Math.floor(p.col)),
          colX(Math.ceil(p.col)),
          p.col - Math.floor(p.col),
        );
        const y = 150 + i * 112 - (1 - ease(p.born)) * 30;
        const done = p.col > 1.95;
        return (
          <g
            key={task.t}
            transform={`translate(${x} ${y})`}
            opacity={ease(p.born)}
          >
            <rect
              x={-115}
              y={0}
              width={230}
              height={92}
              rx={16}
              fill={done ? "#0e3a2a" : "#10295a"}
              stroke={done ? GREEN : task.c}
              strokeWidth={2.5}
              filter={
                p.col % 1 > 0.05 && p.col % 1 < 0.95
                  ? `url(#${id}-glow)`
                  : undefined
              }
            />
            <text
              x={100}
              y={36}
              textAnchor="end"
              fontSize={19}
              fontWeight={800}
              fill="#f2f8ff"
            >
              {task.t}
            </text>
            <g transform="translate(-86 58)">
              <circle
                r={15}
                fill="#0b1f45"
                stroke={TEAM_COL[i + 1]}
                strokeWidth={2}
              />
              <PersonIcon x={0} y={2} s={0.7} color={TEAM_COL[i + 1]} />
            </g>
            <text x={100} y={66} textAnchor="end" fontSize={14} fill="#9fb8d8">
              משויכת לאיש צוות
            </text>
            {done && (
              <g transform="translate(96 -2)">
                <circle r={14} fill={GREEN} />
                <path
                  d="M-6 0 L-1 5 L7 -5"
                  fill="none"
                  stroke="#04132f"
                  strokeWidth={3}
                  strokeLinecap="round"
                />
              </g>
            )}
          </g>
        );
      })}
      {/* Group Practice: the team around the patient */}
      <g>
        <circle
          cx={190}
          cy={290}
          r={160}
          fill="none"
          stroke={TEAL}
          strokeOpacity={0.3}
          strokeDasharray="6 10"
        />
        {ring.map((p, i) => (
          <g key={i}>
            <line
              x1={p.x}
              y1={p.y}
              x2={190}
              y2={290}
              stroke={TEAM_COL[i]}
              strokeOpacity={0.4}
              strokeWidth={2}
            />
            <circle
              cx={lerp(p.x, 190, (t * 0.5 + i / 5) % 1)}
              cy={lerp(p.y, 290, (t * 0.5 + i / 5) % 1)}
              r={4}
              fill={TEAM_COL[i]}
              filter={`url(#${id}-glow)`}
            />
            <circle
              cx={p.x}
              cy={p.y}
              r={26}
              fill="#0b1f45"
              stroke={TEAM_COL[i]}
              strokeWidth={2.5}
            />
            <PersonIcon x={p.x} y={p.y + 2} s={1.1} color={TEAM_COL[i]} />
          </g>
        ))}
        <circle
          cx={190}
          cy={290}
          r={46}
          fill={TEAL}
          fillOpacity={0.2}
          stroke={TEAL}
          strokeWidth={3}
          filter={`url(#${id}-glow)`}
        />
        <PersonIcon x={190} y={294} s={1.8} color="#eafffb" />
        <text
          x={190}
          y={486}
          textAnchor="middle"
          fontSize={22}
          fontWeight={800}
          fill="#eaf4ff"
        >
          Group Practice
        </text>
        <text x={190} y={514} textAnchor="middle" fontSize={16} fill="#9fb8d8">
          הצוות כולו סביב המטופל
        </text>
      </g>
    </svg>
  );
}
