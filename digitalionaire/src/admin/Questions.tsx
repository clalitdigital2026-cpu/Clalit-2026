import { useEffect, useMemo, useState } from 'react';
import { useData } from '../state';
import type { Difficulty, Question } from '../engine/types';
import { DIFFICULTY_LABEL, DIFFICULTIES } from '../engine/types';
import { uid, validateQuestion } from '../engine/core';
import type { AiStyle } from '../backend/types';
import { DangerConfirm, Field, Modal, Toggle } from './common';
import { fileToDataUrl } from './Categories';

const EMPTY: Question = { id: '', categoryId: '', text: '', difficulty: 'easy', correct: '', wrong: ['', '', ''], explanation: '', active: true };

export function QuestionsPanel({ questions }: { questions: Question[] }) {
  const { backend, categories } = useData();
  const [cat, setCat] = useState('');
  const [diff, setDiff] = useState('');
  const [status, setStatus] = useState('');
  const [q, setQ] = useState('');
  const [editing, setEditing] = useState<Question | null>(null);
  const [deleting, setDeleting] = useState<Question | null>(null);
  const [approveAll, setApproveAll] = useState(false);

  const list = useMemo(() => questions
    .filter((x) => !cat || x.categoryId === cat)
    .filter((x) => !diff || x.difficulty === diff)
    .filter((x) => !status || (status === 'active' ? x.active : status === 'inactive' ? !x.active : !!x.needsApproval))
    .filter((x) => !q.trim() || [x.text, x.correct, ...x.wrong].some((t) => t.includes(q.trim())))
    .sort((a, b) => (a.categoryId + DIFFICULTIES.indexOf(a.difficulty) + a.text).localeCompare(b.categoryId + DIFFICULTIES.indexOf(b.difficulty) + b.text, 'he')),
  [questions, cat, diff, status, q]);
  const catOf = (id: string) => categories.find((c) => c.id === id);
  const pending = questions.filter((x) => x.needsApproval);

  return (
    <div className="a-stack">
      <div className="a-toolbar">
        <button className="a-btn a-btn--primary" onClick={() => setEditing({ ...EMPTY, id: '', categoryId: cat || categories[0]?.id || '' })} disabled={!categories.length}>+ שאלה חדשה</button>
        <input id="q-search" className="a-input a-input--sm" placeholder="חיפוש בשאלות ובתשובות" value={q} onChange={(e) => setQ(e.target.value)} />
        <select id="q-cat" className="a-input a-input--sm" value={cat} onChange={(e) => setCat(e.target.value)}>
          <option value="">כל הקטגוריות</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select id="q-diff" className="a-input a-input--sm" value={diff} onChange={(e) => setDiff(e.target.value)}>
          <option value="">כל רמות הקושי</option>
          {DIFFICULTIES.map((d) => <option key={d} value={d}>{DIFFICULTY_LABEL[d]}</option>)}
        </select>
        <select id="q-status" className="a-input a-input--sm" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">כל הסטטוסים</option>
          <option value="active">פעילות</option>
          <option value="inactive">לא פעילות</option>
          <option value="pending">ממתינות לאישור</option>
        </select>
        <span className="a-spacer" />
        {pending.length > 0 && <button className="a-btn" onClick={() => setApproveAll(true)}>אישור כל השאלות הממתינות ({pending.length})</button>}
      </div>
      {pending.length > 0 && (
        <div className="a-alert">
          <b>{pending.length} שאלות הדגמה ממתינות לאישור.</b> הן נכתבו לצורכי בדיקה ולא אומתו מול המוצרים. במצב כנס הן לא ייכללו במשחק עד שתאשרו כל אחת מהן (כפתור "אישור").
        </div>
      )}
      <div className="a-muted">{list.length} שאלות מוצגות מתוך {questions.length}</div>

      <div className="a-qlist">
        {list.map((x) => {
          const c = catOf(x.categoryId);
          return (
            <article key={x.id} className={`a-q ${x.active ? '' : 'is-off'}`}>
              <div className="a-q__meta">
                <span className="a-dot" style={{ background: c?.color ?? '#999' }} />{c?.name ?? 'ללא קטגוריה'}
                <span className={`a-chip a-chip--${x.difficulty}`}>{DIFFICULTY_LABEL[x.difficulty]}</span>
                {!x.active && <span className="a-chip">לא פעילה</span>}
                {x.needsApproval && <span className="a-chip a-chip--amber">ממתינה לאישור</span>}
              </div>
              <div className="a-q__text">{x.text}</div>
              <div className="a-q__answers">
                <span className="is-correct">✓ {x.correct}</span>
                {x.wrong.map((w, i) => <span key={i}>✗ {w}</span>)}
              </div>
              <div className="a-q__actions">
                <button className="a-link" onClick={() => setEditing(x)}>עריכה</button>
                <button className="a-link" onClick={() => backend.saveQuestion({ ...x, id: uid('q'), text: x.text + ' (עותק)', createdAt: Date.now(), needsApproval: x.needsApproval, isDemo: false })}>שכפול</button>
                <button className="a-link" onClick={() => backend.saveQuestion({ ...x, active: !x.active })}>{x.active ? 'השבתה' : 'הפעלה'}</button>
                {x.needsApproval && <button className="a-link a-link--ok" onClick={() => backend.saveQuestion({ ...x, needsApproval: false })}>אישור</button>}
                <button className="a-link a-link--danger" onClick={() => setDeleting(x)}>מחיקה</button>
              </div>
            </article>
          );
        })}
      </div>

      {editing && <QuestionEditor initial={editing} onClose={() => setEditing(null)} />}
      <DangerConfirm open={!!deleting} title="מחיקת שאלה" onClose={() => setDeleting(null)} body={<>למחוק את השאלה “{deleting?.text}”?</>}
        onConfirm={async () => { if (deleting) await backend.deleteQuestion(deleting.id); }} />
      <DangerConfirm open={approveAll} title="אישור כל השאלות הממתינות" onClose={() => setApproveAll(false)}
        body={<>אישור מסמן ש-{pending.length} השאלות נבדקו ומתאימות לכנס. ודאו שהעובדות בהן נכונות.</>}
        onConfirm={async () => { await backend.saveQuestions(pending.map((x) => ({ ...x, needsApproval: false }))); }} />
    </div>
  );
}

const STYLE_LABEL: Record<AiStyle, string> = { funny: 'מצחיקות', confusing: 'מבלבלות', professional: 'מקצועיות', mixed: 'שילוב מצחיק ומקצועי' };

function QuestionEditor({ initial, onClose }: { initial: Question; onClose: () => void }) {
  const { backend, categories } = useData();
  const [d, setD] = useState<Question>({ ...initial, wrong: [...initial.wrong] as Question['wrong'] });
  const [errors, setErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [style, setStyle] = useState<AiStyle>(initial.difficulty === 'hard' ? 'confusing' : 'funny');
  const [ai, setAi] = useState<{ available: boolean; note: string } | null>(null);
  const [aiBusy, setAiBusy] = useState<number | 'all' | null>(null);
  const [aiErr, setAiErr] = useState<string | null>(null);
  const [suggest, setSuggest] = useState<string[] | null>(null);
  const [preview, setPreview] = useState(false);
  const set = (p: Partial<Question>) => setD((x) => ({ ...x, ...p }));

  useEffect(() => { backend.aiStatus().then(setAi); }, [backend]);
  useEffect(() => { if (d.difficulty === 'hard' && style === 'funny') setStyle('confusing'); }, [d.difficulty]); // eslint-disable-line

  const generate = async (slot: number | 'all') => {
    setAiErr(null);
    if (!d.text.trim() || !d.correct.trim()) { setAiErr('כתבו קודם את השאלה ואת התשובה הנכונה'); return; }
    setAiBusy(slot);
    try {
      const res = await backend.generateWrongAnswers({
        question: d.text, correct: d.correct, difficulty: d.difficulty, style,
        category: categories.find((c) => c.id === d.categoryId)?.name, count: slot === 'all' ? 3 : 1,
        avoid: slot === 'all' ? [] : d.wrong.filter(Boolean),
      });
      if (slot === 'all') setSuggest(res);
      else setSuggest((s) => { const base = s ?? [...d.wrong]; const n = [...base]; n[slot] = res[0]; return n; });
    } catch (e) { setAiErr((e as Error).message); } finally { setAiBusy(null); }
  };

  const save = async () => {
    const errs = validateQuestion(d);
    setErrors(errs);
    if (errs.length) return;
    setBusy(true);
    try {
      await backend.saveQuestion({ ...d, id: d.id || uid('q'), text: d.text.trim(), correct: d.correct.trim(), wrong: d.wrong.map((w) => w.trim()) as Question['wrong'], createdAt: d.createdAt ?? Date.now(), isDemo: d.id ? d.isDemo : false });
      onClose();
    } catch (e) { setErrors([(e as Error).message]); } finally { setBusy(false); }
  };

  return (
    <Modal open title={d.id ? 'עריכת שאלה' : 'שאלה חדשה'} onClose={onClose} wide>
      <div className="a-form">
        <div className="a-form__row">
          <Field label="קטגוריה">
            <select id="qe-cat" className="a-input" value={d.categoryId} onChange={(e) => set({ categoryId: e.target.value })}>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </Field>
          <Field label="רמת קושי">
            <div className="a-seg">
              {DIFFICULTIES.map((x) => <button key={x} type="button" className={d.difficulty === x ? 'is-on' : ''} onClick={() => set({ difficulty: x as Difficulty })}>{DIFFICULTY_LABEL[x]}</button>)}
            </div>
          </Field>
          <Field label="סטטוס"><Toggle id="qe-active" checked={d.active} onChange={(v) => set({ active: v })} label={d.active ? 'פעילה' : 'לא פעילה'} /></Field>
        </div>
        <Field label="נוסח השאלה">
          <textarea id="qe-text" className="a-input" rows={2} value={d.text} maxLength={200} onChange={(e) => set({ text: e.target.value })} />
        </Field>
        <Field label="התשובה הנכונה">
          <input id="qe-correct" className="a-input a-input--ok" value={d.correct} maxLength={90} onChange={(e) => set({ correct: e.target.value })} />
        </Field>

        <div className="a-ai">
          <div className="a-ai__head">
            <span className="a-field__label">תשובות שגויות</span>
            <div className="a-ai__ctrl">
              <select id="qe-style" className="a-input a-input--sm" value={style} onChange={(e) => setStyle(e.target.value as AiStyle)} aria-label="אופי התשובות">
                {(Object.keys(STYLE_LABEL) as AiStyle[]).map((k) => <option key={k} value={k}>{STYLE_LABEL[k]}</option>)}
              </select>
              <button type="button" className="a-btn a-btn--ai" onClick={() => generate('all')} disabled={!ai?.available || aiBusy !== null} title={ai?.note}>
                {aiBusy === 'all' ? 'ה-AI חושב…' : '✨ תמציא לי תשובות מצחיקות'}
              </button>
            </div>
          </div>
          {ai && !ai.available && <div className="a-hint">{ai.note}</div>}
          {d.difficulty === 'hard' && <div className="a-hint">בשאלה קשה ברירת המחדל היא מסיחים אמינים יותר, כדי לשמור על האתגר.</div>}
          {aiErr && <div className="a-alert a-alert--error">{aiErr}</div>}
          {[0, 1, 2].map((i) => (
            <div className="a-ai__row" key={i}>
              <input id={`qe-wrong-${i}`} className="a-input a-input--bad" value={d.wrong[i]} maxLength={90} placeholder={`תשובה שגויה ${i + 1}`}
                onChange={(e) => { const w = [...d.wrong] as Question['wrong']; w[i] = e.target.value; set({ wrong: w }); }} />
              {ai?.available && (
                <button type="button" className="a-btn a-btn--sm" onClick={() => generate(i)} disabled={aiBusy !== null} title="להחליף רק את התשובה הזו">
                  {aiBusy === i ? '…' : '↻ AI'}
                </button>
              )}
            </div>
          ))}
          {suggest && (
            <div className="a-suggest">
              <div className="a-suggest__title">הצעות ה-AI (לא נשמרו – אפשר לערוך לפני שמכניסים):</div>
              {suggest.map((s, i) => (
                <input key={i} id={`qe-sug-${i}`} className="a-input" value={s} onChange={(e) => setSuggest((x) => { const n = [...(x ?? [])]; n[i] = e.target.value; return n; })} />
              ))}
              <div className="a-row">
                <button type="button" className="a-btn a-btn--primary" onClick={() => { const w = [0, 1, 2].map((i) => suggest[i] ?? d.wrong[i]) as Question['wrong']; set({ wrong: w }); setSuggest(null); }}>הכנסה לשדות</button>
                <button type="button" className="a-btn" onClick={() => generate('all')} disabled={aiBusy !== null}>לייצר מחדש</button>
                <button type="button" className="a-btn" onClick={() => setSuggest(null)}>ביטול</button>
              </div>
            </div>
          )}
        </div>

        <Field label="הסבר קצר על התשובה הנכונה (אופציונלי)" hint="יוצג למשתתף אחרי החשיפה">
          <textarea id="qe-exp" className="a-input" rows={2} maxLength={220} value={d.explanation ?? ''} onChange={(e) => set({ explanation: e.target.value })} />
        </Field>
        <Field label="תמונה נלווית (אופציונלי)" hint="תוקטן אוטומטית">
          <div className="a-row">
            <input id="qe-img" type="file" accept="image/*" onChange={async (e) => { const f = e.target.files?.[0]; if (f) set({ imageUrl: await fileToDataUrl(f, 900) }); }} />
            {d.imageUrl && <><img src={d.imageUrl} alt="" className="a-thumb" /><button type="button" className="a-link a-link--danger" onClick={() => set({ imageUrl: undefined })}>הסרה</button></>}
          </div>
        </Field>
        {d.needsApproval && (
          <label className="a-check"><input id="qe-approve" type="checkbox" checked={!d.needsApproval} onChange={(e) => set({ needsApproval: !e.target.checked })} /> בדקתי את השאלה והיא מאושרת לכנס</label>
        )}
        {errors.length > 0 && <div className="a-alert a-alert--error">{errors.map((e) => <div key={e}>{e}</div>)}</div>}
        <div className="a-row">
          <button className="a-btn a-btn--primary" onClick={save} disabled={busy}>{busy ? 'שומר…' : 'שמירה'}</button>
          <button className="a-btn" onClick={() => setPreview((p) => !p)}>{preview ? 'הסתרת תצוגה מקדימה' : 'תצוגה מקדימה'}</button>
          <button className="a-btn a-btn--ghost" onClick={onClose}>ביטול</button>
        </div>
        {preview && <QuestionPreview q={d} />}
      </div>
    </Modal>
  );
}

/** Renders the question with the real game components and styles, in a framed mini-stage. */
function QuestionPreview({ q }: { q: Question }) {
  const { categories } = useData();
  const cat = categories.find((c) => c.id === q.categoryId);
  const opts = useMemo(() => [q.correct, ...q.wrong].map((t, i) => ({ t, ok: i === 0 })).sort(() => Math.random() - 0.5), [q.correct, q.wrong]);
  const L = ['א', 'ב', 'ג', 'ד'];
  return (
    <div className="a-preview">
      <div className="a-preview__stage">
        <div className="qs__tags">{cat && <span className="cat-badge" style={{ ['--cat' as any]: cat.color }}>{cat.name}</span>}</div>
        <div className="qpanel-wrap"><div className="hex qpanel"><span className="hex__border" /><span className="hex__fill" /><span className="hex__shine" /><span className="hex__content"><h1 className="qpanel__text">{q.text || 'נוסח השאלה'}</h1></span></div></div>
        <div className="answers">
          {opts.map((o, i) => (
            <div className="answer-cell" key={i}>
              <div className={`hex answer ${o.ok ? 'answer--reveal' : ''}`}><span className="hex__border" /><span className="hex__fill" /><span className="hex__shine" />
                <span className="hex__content"><span className="answer__letter">{L[i]}.</span><span className="answer__text">{o.t || '—'}</span></span></div>
            </div>
          ))}
        </div>
      </div>
      <div className="a-hint">סדר התשובות מוגרל בכל משחק. התשובה הנכונה מסומנת כאן בירוק לצורך הבדיקה.</div>
    </div>
  );
}
