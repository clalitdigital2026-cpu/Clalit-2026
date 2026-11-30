import { useState } from 'react';
import { useData } from '../state';
import type { Category, Question } from '../engine/types';
import { DIFFICULTIES, DIFFICULTY_LABEL } from '../engine/types';
import { uid } from '../engine/core';
import { Icon, ICON_KEYS } from '../components/Icons';
import { Field, Modal, Toggle } from './common';

/** Read an image file, downscale it on a canvas and return a compact data URL (stored with the document). */
export function fileToDataUrl(file: File, maxSide = 256): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onerror = () => reject(new Error('לא ניתן לקרוא את הקובץ'));
    r.onload = () => {
      const img = new Image();
      img.onload = () => {
        const k = Math.min(1, maxSide / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL(file.type === 'image/png' || file.type === 'image/svg+xml' ? 'image/png' : 'image/jpeg', 0.85));
      };
      img.onerror = () => reject(new Error('קובץ תמונה לא תקין'));
      img.src = String(r.result);
    };
    r.readAsDataURL(file);
  });
}

const COLORS = ['#1BA6E0', '#00A14B', '#22C55E', '#9B7BFF', '#F59E0B', '#EF4444', '#EC4899', '#14B8A6', '#6366F1', '#F97316'];

export function CategoriesPanel({ questions }: { questions: Question[] }) {
  const { backend, categories } = useData();
  const [edit, setEdit] = useState<Category | null>(null);
  const [del, setDel] = useState<Category | null>(null);
  const count = (id: string, d?: string) => questions.filter((q) => q.categoryId === id && (!d || q.difficulty === d)).length;
  const activeCount = (id: string, d: string) => questions.filter((q) => q.categoryId === id && q.difficulty === d && q.active).length;

  return (
    <div className="a-stack">
      <div className="a-toolbar">
        <button className="a-btn a-btn--primary" onClick={() => setEdit({ id: '', name: '', description: '', icon: 'cube', color: COLORS[categories.length % COLORS.length], active: true, order: categories.length + 1 })}>+ קטגוריה חדשה</button>
        <span className="a-muted">כל קטגוריה מייצגת מוצר או מערכת. אין הגבלה על מספר הקטגוריות.</span>
      </div>
      <div className="a-cats">
        {categories.map((c) => (
          <article key={c.id} className={`a-cat ${c.active ? '' : 'is-off'}`} style={{ ['--cat' as any]: c.color }}>
            <div className="a-cat__icon">{c.imageUrl ? <img src={c.imageUrl} alt="" /> : <Icon name={c.icon} size={30} />}</div>
            <div className="a-cat__body">
              <h3>{c.name} {!c.active && <span className="a-chip">מושבתת</span>}</h3>
              <p>{c.description}</p>
              <div className="a-cat__counts">
                {DIFFICULTIES.map((d) => <span key={d} className={`a-chip a-chip--${d}`}>{DIFFICULTY_LABEL[d]}: {activeCount(c.id, d)}<small>/{count(c.id, d)}</small></span>)}
              </div>
            </div>
            <div className="a-cat__actions">
              <button className="a-link" onClick={() => setEdit(c)}>עריכה</button>
              <button className="a-link" onClick={() => backend.saveCategory({ ...c, active: !c.active })}>{c.active ? 'השבתה' : 'הפעלה'}</button>
              <button className="a-link a-link--danger" onClick={() => setDel(c)}>מחיקה</button>
            </div>
          </article>
        ))}
        {!categories.length && <div className="a-empty">אין קטגוריות. הוסיפו קטגוריה או טענו נתוני הדגמה.</div>}
      </div>
      <p className="a-hint">המספרים: שאלות פעילות / סך השאלות לפי רמת קושי.</p>
      {edit && <CategoryEditor initial={edit} onClose={() => setEdit(null)} />}
      {del && <DeleteCategory cat={del} n={count(del.id)} onClose={() => setDel(null)} />}
    </div>
  );
}

function CategoryEditor({ initial, onClose }: { initial: Category; onClose: () => void }) {
  const { backend } = useData();
  const [c, setC] = useState(initial);
  const [err, setErr] = useState<string | null>(null);
  const set = (p: Partial<Category>) => setC((x) => ({ ...x, ...p }));
  const save = async () => {
    if (!c.name.trim()) { setErr('שם הקטגוריה חובה'); return; }
    await backend.saveCategory({ ...c, id: c.id || uid('c'), name: c.name.trim() });
    onClose();
  };
  return (
    <Modal open title={c.id ? 'עריכת קטגוריה' : 'קטגוריה חדשה'} onClose={onClose}>
      <div className="a-form">
        <Field label="שם"><input id="ce-name" className="a-input" value={c.name} maxLength={40} onChange={(e) => set({ name: e.target.value })} /></Field>
        <Field label="תיאור קצר"><input id="ce-desc" className="a-input" value={c.description} maxLength={120} onChange={(e) => set({ description: e.target.value })} /></Field>
        <Field label="אייקון">
          <div className="a-icons">
            {ICON_KEYS.map((k) => (
              <button key={k} type="button" className={c.icon === k ? 'is-on' : ''} onClick={() => set({ icon: k })} aria-label={k} style={{ color: c.color }}><Icon name={k} size={22} /></button>
            ))}
          </div>
        </Field>
        <Field label="צבע מזהה">
          <div className="a-row">
            {COLORS.map((col) => <button key={col} type="button" className={`a-swatch ${c.color === col ? 'is-on' : ''}`} style={{ background: col }} onClick={() => set({ color: col })} aria-label={col} />)}
            <input id="ce-color" type="color" value={c.color} onChange={(e) => set({ color: e.target.value })} aria-label="צבע מותאם" />
          </div>
        </Field>
        <Field label="תמונה או לוגו של המוצר (אופציונלי)" hint="מוצג במקום האייקון">
          <div className="a-row">
            <input id="ce-img" type="file" accept="image/*" onChange={async (e) => { const f = e.target.files?.[0]; if (f) set({ imageUrl: await fileToDataUrl(f) }); }} />
            {c.imageUrl && <><img src={c.imageUrl} alt="" className="a-thumb" /><button type="button" className="a-link a-link--danger" onClick={() => set({ imageUrl: undefined })}>הסרה</button></>}
          </div>
        </Field>
        <Field label="סדר תצוגה"><input id="ce-order" className="a-input a-input--sm" type="number" value={c.order} onChange={(e) => set({ order: Number(e.target.value) })} /></Field>
        <Toggle id="ce-active" checked={c.active} onChange={(v) => set({ active: v })} label={c.active ? 'פעילה' : 'מושבתת'} />
        {err && <div className="a-alert a-alert--error">{err}</div>}
        <div className="a-row"><button className="a-btn a-btn--primary" onClick={save}>שמירה</button><button className="a-btn" onClick={onClose}>ביטול</button></div>
      </div>
    </Modal>
  );
}

function DeleteCategory({ cat, n, onClose }: { cat: Category; n: number; onClose: () => void }) {
  const { backend, categories } = useData();
  const others = categories.filter((c) => c.id !== cat.id);
  const [mode, setMode] = useState<'move' | 'delete'>(n && others.length ? 'move' : 'delete');
  const [target, setTarget] = useState(others[0]?.id ?? '');
  const [busy, setBusy] = useState(false);
  return (
    <Modal open title={`מחיקת הקטגוריה “${cat.name}”`} onClose={onClose}>
      <div className="a-form">
        {n > 0 ? (
          <>
            <div className="a-alert a-alert--error">בקטגוריה יש {n} שאלות. מה לעשות איתן?</div>
            {others.length > 0 && (
              <label className="a-check"><input id="dc-move" type="radio" checked={mode === 'move'} onChange={() => setMode('move')} /> להעביר לקטגוריה:
                <select id="dc-target" className="a-input a-input--sm" value={target} onChange={(e) => setTarget(e.target.value)} disabled={mode !== 'move'}>
                  {others.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </label>
            )}
            <label className="a-check"><input id="dc-del" type="radio" checked={mode === 'delete'} onChange={() => setMode('delete')} /> למחוק גם את כל {n} השאלות</label>
          </>
        ) : <p>הקטגוריה ריקה ותימחק.</p>}
        <div className="a-row">
          <button className="a-btn a-btn--danger" disabled={busy} onClick={async () => { setBusy(true); await backend.deleteCategory(cat.id, mode === 'move' ? target : undefined); onClose(); }}>
            {busy ? 'מוחק…' : 'מחיקת הקטגוריה'}
          </button>
          <button className="a-btn" onClick={onClose}>ביטול</button>
        </div>
      </div>
    </Modal>
  );
}
