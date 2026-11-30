import { useEffect, useState, type ReactNode } from 'react';
import type { Category, GameSession, Question } from '../engine/types';

export function Toggle({ id, checked, onChange, label }: { id: string; checked: boolean; onChange: (v: boolean) => void; label?: string }) {
  return (
    <label className="a-toggle" htmlFor={id}>
      <input id={id} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="a-toggle__track"><span className="a-toggle__thumb" /></span>
      {label && <span>{label}</span>}
    </label>
  );
}

export function Field({ label, hint, children, error }: { label: string; hint?: string; children: ReactNode; error?: string }) {
  return (
    <div className="a-field">
      <span className="a-field__label">{label}</span>
      {children}
      {hint && <span className="a-field__hint">{hint}</span>}
      {error && <span className="a-field__err">{error}</span>}
    </div>
  );
}

export function Modal({ open, title, onClose, children, wide }: { open: boolean; title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    addEventListener('keydown', k);
    return () => removeEventListener('keydown', k);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="a-modal-veil" onMouseDown={onClose}>
      <div className={`a-modal ${wide ? 'a-modal--wide' : ''}`} role="dialog" aria-modal="true" aria-label={title} onMouseDown={(e) => e.stopPropagation()}>
        <div className="a-modal__head"><h2>{title}</h2><button className="a-icon-btn" onClick={onClose} aria-label="סגירה">✕</button></div>
        <div className="a-modal__body">{children}</div>
      </div>
    </div>
  );
}

/** Two-step confirmation for destructive actions (the artifact viewer blocks window.confirm). */
export function DangerConfirm({ open, title, body, word, onConfirm, onClose }: { open: boolean; title: string; body: ReactNode; word?: string; onConfirm: () => Promise<void> | void; onClose: () => void }) {
  const [step, setStep] = useState(1);
  const [typed, setTyped] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (open) { setStep(1); setTyped(''); } }, [open]);
  return (
    <Modal open={open} title={title} onClose={onClose}>
      <div className="a-stack">
        <div>{body}</div>
        {step === 1 ? (
          <div className="a-row">
            <button className="a-btn a-btn--danger" onClick={() => setStep(2)}>המשך</button>
            <button className="a-btn" onClick={onClose}>ביטול</button>
          </div>
        ) : (
          <>
            {word && (
              <Field label={`לאישור סופי הקלידו: ${word}`}>
                <input id="danger-word" className="a-input" value={typed} onChange={(e) => setTyped(e.target.value)} autoFocus />
              </Field>
            )}
            <div className="a-row">
              <button className="a-btn a-btn--danger" disabled={busy || (!!word && typed.trim() !== word)}
                onClick={async () => { setBusy(true); try { await onConfirm(); onClose(); } finally { setBusy(false); } }}>
                {busy ? 'מבצע…' : 'כן, לבצע עכשיו'}
              </button>
              <button className="a-btn" onClick={onClose}>ביטול</button>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}

export function Kpi({ label, value, sub, tone }: { label: string; value: ReactNode; sub?: string; tone?: 'green' | 'blue' | 'gold' }) {
  return (
    <div className={`a-kpi a-kpi--${tone ?? 'blue'}`}>
      <span className="a-kpi__label">{label}</span>
      <span className="a-kpi__value">{value}</span>
      {sub && <span className="a-kpi__sub">{sub}</span>}
    </div>
  );
}

/** Horizontal bar chart (inline SVG-free, CSS bars drawn to one scale). */
export function Bars({ rows, format = (v) => String(v), max, color }: { rows: { label: string; value: number; color?: string; note?: string }[]; format?: (v: number) => string; max?: number; color?: string }) {
  const m = max ?? Math.max(1, ...rows.map((r) => r.value));
  if (!rows.length) return <div className="a-empty">אין עדיין נתונים</div>;
  return (
    <div className="a-bars">
      {rows.map((r) => (
        <div className="a-bars__row" key={r.label}>
          <span className="a-bars__label" title={r.label}>{r.label}</span>
          <span className="a-bars__track"><span className="a-bars__fill" style={{ width: `${(r.value / m) * 100}%`, background: r.color ?? color }} /></span>
          <span className="a-bars__value tabular">{format(r.value)}{r.note ? <small> {r.note}</small> : null}</span>
        </div>
      ))}
    </div>
  );
}

// ---------------- CSV (Hebrew + Excel friendly: UTF-8 BOM) ----------------
export function toCsv(rows: (string | number | boolean | null | undefined)[][]): string {
  const esc = (v: unknown) => {
    const s = v === null || v === undefined ? '' : String(v);
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return '﻿' + rows.map((r) => r.map(esc).join(',')).join('\r\n');
}

/** Save a file. In the claude.ai viewer, plain download links are blocked, so we go through the `downloads` capability. */
export async function saveFile(filename: string, content: string, mime = 'text/csv;charset=utf-8') {
  const c = (window as any).claude;
  if (c?.use) {
    const dl = await c.use('downloads').catch(() => null);
    if (dl) { await dl.save({ filename, data: new Blob([content], { type: mime }) }); return; }
  }
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function parseCsvLines(text: string): string[] {
  return text.replace(/^﻿/, '').split(/\r?\n/).map((l) => l.split(',')[0].replace(/^"|"$/g, '').trim()).filter(Boolean);
}

// ---------------- stats ----------------
export interface QuestionStat { id: string; text: string; categoryId: string; difficulty: string; shown: number; correct: number; failed: number; rate: number }

export function computeStats(games: GameSession[], questions: Question[], categories: Category[], includeDemo: boolean) {
  const gs = games.filter((g) => includeDemo || !g.isDemo);
  const finished = gs.filter((g) => g.status === 'finished' && g.endReason !== 'abandoned');
  const players = new Map<string, { name: string; dept: string; attempts: number; best: number; last: number; games: GameSession[] }>();
  for (const g of gs) {
    const p = players.get(g.playerKey) ?? { name: g.playerName, dept: g.departmentName, attempts: 0, best: 0, last: 0, games: [] };
    p.attempts++; p.best = Math.max(p.best, g.score); p.last = Math.max(p.last, g.endedAt ?? g.startedAt); p.games.push(g);
    players.set(g.playerKey, p);
  }
  const qmap = new Map(questions.map((q) => [q.id, q]));
  const qstats = new Map<string, QuestionStat>();
  const catAgg = new Map<string, { shown: number; correct: number }>();
  for (const g of gs) {
    for (const a of g.answers) {
      const st = g.steps[a.index];
      if (!st) continue;
      const q = qmap.get(st.questionId);
      const s = qstats.get(st.questionId) ?? { id: st.questionId, text: q?.text ?? '(שאלה שנמחקה)', categoryId: st.categoryId, difficulty: st.difficulty, shown: 0, correct: 0, failed: 0, rate: 0 };
      s.shown++; if (a.correct) s.correct++; else s.failed++;
      qstats.set(st.questionId, s);
      const c = catAgg.get(st.categoryId) ?? { shown: 0, correct: 0 };
      c.shown++; if (a.correct) c.correct++;
      catAgg.set(st.categoryId, c);
    }
  }
  qstats.forEach((s) => { s.rate = s.shown ? s.correct / s.shown : 0; });
  const deptAgg = new Map<string, { players: Set<string>; bestSum: number; count: number }>();
  players.forEach((p, key) => {
    const d = deptAgg.get(p.dept) ?? { players: new Set(), bestSum: 0, count: 0 };
    d.players.add(key); d.bestSum += p.best; d.count++;
    deptAgg.set(p.dept, d);
  });
  const avgReached = finished.length ? finished.reduce((n, g) => n + g.answers.length, 0) / finished.length : 0;
  return {
    participants: players.size,
    games: gs.length,
    completed: finished.length,
    millionaires: new Set(finished.filter((g) => g.won).map((g) => g.playerKey)).size,
    avgScore: finished.length ? Math.round(finished.reduce((n, g) => n + g.score, 0) / finished.length) : 0,
    avgReached,
    players: Array.from(players.entries()).map(([key, p]) => ({ key, ...p })).sort((a, b) => b.best - a.best),
    questions: Array.from(qstats.values()),
    categories: categories.map((c) => {
      const a = catAgg.get(c.id) ?? { shown: 0, correct: 0 };
      return { id: c.id, name: c.name, color: c.color, shown: a.shown, rate: a.shown ? a.correct / a.shown : 0 };
    }),
    departments: Array.from(deptAgg.entries()).map(([name, d]) => ({ name, players: d.players.size, avg: Math.round(d.bestSum / d.count) })).sort((a, b) => b.players - a.players),
    finished,
  };
}

export const pct = (x: number) => `${Math.round(x * 100)}%`;
