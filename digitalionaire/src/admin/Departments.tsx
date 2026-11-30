import { useState } from 'react';
import { useData } from '../state';
import type { Department, GameSession } from '../engine/types';
import { normalizeName, uid } from '../engine/core';
import { Modal, parseCsvLines } from './common';

export function DepartmentsPanel({ games }: { games: GameSession[] }) {
  const { backend, departments, leaderboard } = useData();
  const [name, setName] = useState('');
  const [bulk, setBulk] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const used = (id: string) => games.some((g) => g.departmentId === id) || leaderboard.some((e) => e.departmentId === id);
  const sorted = departments.slice().sort((a, b) => a.order - b.order);

  const addMany = async (names: string[]) => {
    const existing = new Set(departments.map((d) => normalizeName(d.name)));
    const fresh = Array.from(new Set(names.map(normalizeName).filter((n) => n && !existing.has(n))));
    const start = Math.max(0, ...departments.map((d) => d.order));
    await backend.saveDepartments(fresh.map((n, i) => ({ id: uid('d'), name: n, hidden: false, order: start + i + 1 })));
    setMsg(`נוספו ${fresh.length} מחלקות${names.length - fresh.length ? ` (${names.length - fresh.length} כפולות דולגו)` : ''}`);
  };
  const move = async (i: number, dir: -1 | 1) => {
    const a = sorted[i], b = sorted[i + dir];
    if (!a || !b) return;
    await backend.saveDepartments([{ ...a, order: b.order }, { ...b, order: a.order }]);
  };

  return (
    <div className="a-stack">
      <div className="a-toolbar">
        <form className="a-row" onSubmit={async (e) => { e.preventDefault(); if (name.trim()) { await addMany([name]); setName(''); } }}>
          <input id="dept-new" className="a-input a-input--sm" placeholder="שם מחלקה חדשה" value={name} onChange={(e) => setName(e.target.value)} />
          <button className="a-btn a-btn--primary">הוספה</button>
        </form>
        <button className="a-btn" onClick={() => setBulk(true)}>הוספת רשימה / ייבוא CSV</button>
      </div>
      {msg && <div className="a-alert">{msg}</div>}
      <div className="a-card">
        <ul className="a-depts">
          {sorted.map((d, i) => (
            <DeptRow key={d.id} d={d} first={i === 0} last={i === sorted.length - 1} inUse={used(d.id)} onMove={(dir) => move(i, dir)} />
          ))}
          {!sorted.length && <li className="a-empty">אין מחלקות עדיין</li>}
        </ul>
      </div>
      <p className="a-hint">מחלקה מוסתרת לא תופיע בבחירה במסך ההרשמה, אבל התוצאות שלה נשמרות. ניתן למחוק רק מחלקה שאין לה תוצאות.</p>
      <BulkImport open={bulk} onClose={() => setBulk(false)} onAdd={addMany} />
    </div>
  );
}

function DeptRow({ d, first, last, inUse, onMove }: { d: Department; first: boolean; last: boolean; inUse: boolean; onMove: (dir: -1 | 1) => void }) {
  const { backend } = useData();
  const [name, setName] = useState(d.name);
  const dirty = normalizeName(name) !== d.name;
  return (
    <li className={`a-dept ${d.hidden ? 'is-off' : ''}`}>
      <div className="a-dept__order">
        <button className="a-icon-btn" disabled={first} onClick={() => onMove(-1)} aria-label="הזזה למעלה">▲</button>
        <button className="a-icon-btn" disabled={last} onClick={() => onMove(1)} aria-label="הזזה למטה">▼</button>
      </div>
      <input id={`dept-${d.id}`} className="a-input a-input--sm a-dept__name" value={name} onChange={(e) => setName(e.target.value)} />
      {dirty && <button className="a-btn a-btn--sm a-btn--primary" onClick={() => backend.saveDepartment({ ...d, name })}>שמירה</button>}
      {d.hidden && <span className="a-chip">מוסתרת</span>}
      {inUse && <span className="a-chip a-chip--green">בשימוש</span>}
      <span className="a-spacer" />
      <button className="a-link" onClick={() => backend.saveDepartment({ ...d, hidden: !d.hidden })}>{d.hidden ? 'הצגה' : 'הסתרה'}</button>
      <button className="a-link a-link--danger" disabled={inUse} title={inUse ? 'יש תוצאות למחלקה – אפשר רק להסתיר' : ''} onClick={() => backend.deleteDepartment(d.id)}>מחיקה</button>
    </li>
  );
}

function BulkImport({ open, onClose, onAdd }: { open: boolean; onClose: () => void; onAdd: (names: string[]) => Promise<void> }) {
  const [text, setText] = useState('');
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  return (
    <Modal open={open} title="הוספת מחלקות" onClose={onClose}>
      <div className="a-form">
        <p className="a-muted">הדביקו רשימה (מחלקה בכל שורה), או טענו קובץ CSV שבו שם המחלקה בעמודה הראשונה.</p>
        <textarea id="bulk-depts" className="a-input" rows={8} value={text} onChange={(e) => setText(e.target.value)} placeholder={'פיתוח דיגיטלי\nחוויית משתמש\n…'} />
        <input id="bulk-csv" type="file" accept=".csv,text/csv,text/plain" onChange={async (e) => {
          const f = e.target.files?.[0]; if (!f) return;
          const names = parseCsvLines(await f.text());
          setText((t) => [t, ...names].filter(Boolean).join('\n'));
        }} />
        <div className="a-row">
          <button className="a-btn a-btn--primary" disabled={!lines.length} onClick={async () => { await onAdd(lines); setText(''); onClose(); }}>הוספת {lines.length} מחלקות</button>
          <button className="a-btn" onClick={onClose}>ביטול</button>
        </div>
      </div>
    </Modal>
  );
}
