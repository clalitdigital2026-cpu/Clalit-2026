import { useEffect, useMemo, useState } from 'react';
import { useData } from '../state';
import type { Difficulty, Question, Settings } from '../engine/types';
import { DEFAULT_LADDER, DIFFICULTIES, DIFFICULTY_LABEL } from '../engine/types';
import { checkAvailability, playableQuestions } from '../engine/core';
import { Field, Toggle } from './common';
import { gameHref } from './Admin';
import type { LocalAiConfig } from '../backend/types';

export function SettingsPanel({ questions }: { questions: Question[] }) {
  const { backend, settings, categories } = useData();
  const [s, setS] = useState<Settings>(settings);
  const [saved, setSaved] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => { setS(settings); }, [settings]);
  const dirty = JSON.stringify(s) !== JSON.stringify(settings);
  const set = (p: Partial<Settings>) => setS((x) => ({ ...x, ...p }));
  const shortages = useMemo(() => checkAvailability(playableQuestions(questions, categories, s), s.ladder), [questions, categories, s]);

  const setCount = (n: number) => {
    n = Math.max(3, Math.min(20, n));
    const lad = s.ladder.slice(0, n);
    while (lad.length < n) {
      const last = lad[lad.length - 1] ?? { amount: 100, difficulty: 'easy' as Difficulty };
      lad.push({ amount: last.amount * 2, difficulty: last.difficulty });
    }
    set({ ladder: lad });
  };
  const save = async () => {
    setBusy(true);
    try { await backend.saveSettings(s); setSaved('ההגדרות נשמרו והן פעילות בכל העמדות'); setTimeout(() => setSaved(null), 3000); }
    catch (e) { setSaved((e as Error).message); } finally { setBusy(false); }
  };

  return (
    <div className="a-stack">
      <div className="a-sticky-save">
        <button className="a-btn a-btn--primary" disabled={!dirty || busy} onClick={save}>{busy ? 'שומר…' : 'שמירת ההגדרות'}</button>
        <button className="a-btn" disabled={!dirty} onClick={() => setS(settings)}>ביטול שינויים</button>
        <a className="a-btn a-btn--ghost" href={gameHref()} target="_blank" rel="noreferrer">תצוגה מקדימה של המשחק</a>
        {saved && <span className="a-ok">{saved}</span>}
        {dirty && <span className="a-muted">יש שינויים שלא נשמרו</span>}
      </div>

      <section className="a-card">
        <h3>פתיחה וסגירה</h3>
        <div className="a-form__row">
          <Toggle id="s-open" checked={s.gameOpen} onChange={(v) => set({ gameOpen: v })} label={s.gameOpen ? 'המשחק פתוח למשתתפים' : 'המשחק סגור'} />
        </div>
        <Field label="הודעה כשהמשחק סגור"><input id="s-closed" className="a-input" value={s.closedMessage} onChange={(e) => set({ closedMessage: e.target.value })} /></Field>
      </section>

      <section className="a-card">
        <h3>מבנה המשחק וסולם הפרסים</h3>
        <div className="a-form__row">
          <Field label="מספר השאלות במשחק"><input id="s-count" type="number" min={3} max={20} className="a-input a-input--sm" value={s.ladder.length} onChange={(e) => setCount(Number(e.target.value))} /></Field>
          <button className="a-btn a-btn--sm" onClick={() => set({ ladder: DEFAULT_LADDER })}>חזרה לסולם ברירת המחדל</button>
        </div>
        <div className="a-table-wrap">
          <table className="a-table a-table--ladder">
            <thead><tr><th>שאלה</th><th>רמת קושי</th><th>ניקוד מצטבר</th></tr></thead>
            <tbody>
              {s.ladder.map((st, i) => (
                <tr key={i}>
                  <td className="tabular">{i + 1}{i === s.ladder.length - 1 && ' 🏆'}</td>
                  <td>
                    <div className="a-seg a-seg--sm">
                      {DIFFICULTIES.map((d) => (
                        <button key={d} type="button" className={st.difficulty === d ? 'is-on' : ''} onClick={() => set({ ladder: s.ladder.map((x, j) => (j === i ? { ...x, difficulty: d } : x)) })}>{DIFFICULTY_LABEL[d]}</button>
                      ))}
                    </div>
                  </td>
                  <td><input id={`s-prize-${i}`} type="number" min={0} className="a-input a-input--sm" value={st.amount} onChange={(e) => set({ ladder: s.ladder.map((x, j) => (j === i ? { ...x, amount: Number(e.target.value) } : x)) })} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="a-hint">הניקוד בכל שלב הוא הסכום המצטבר החדש (לא תוספת). משתתף שנפסל שומר את הניקוד של השלב הקודם.</p>
        {shortages.length > 0
          ? <div className="a-alert a-alert--error">{shortages.map((x) => `חסרות ${x.missing} שאלות ברמת ${DIFFICULTY_LABEL[x.difficulty]} (נדרשות ${x.needed}, זמינות ${x.available})`).join(' · ')}</div>
          : <div className="a-alert a-alert--ok">יש מספיק שאלות פעילות לכל רמות הקושי במבנה הזה.</div>}
      </section>

      <section className="a-card">
        <h3>זמנים</h3>
        <div className="a-form__row">
          <Toggle id="s-timer" checked={s.timerEnabled} onChange={(v) => set({ timerEnabled: v })} label={s.timerEnabled ? 'מגבלת זמן פעילה' : 'ללא מגבלת זמן'} />
        </div>
        <div className="a-form__row">
          {DIFFICULTIES.map((d) => (
            <Field key={d} label={`זמן למענה – ${DIFFICULTY_LABEL[d]} (שניות)`}>
              <input id={`s-time-${d}`} type="number" min={5} max={180} disabled={!s.timerEnabled} className="a-input a-input--sm" value={s.timePerDifficulty[d]} onChange={(e) => set({ timePerDifficulty: { ...s.timePerDifficulty, [d]: Number(e.target.value) } })} />
            </Field>
          ))}
        </div>
        <div className="a-form__row">
          <Field label="מסך מעבר בין שאלות (שניות)"><input id="s-trans" type="number" min={3} max={15} className="a-input a-input--sm" value={s.transitionSeconds} onChange={(e) => set({ transitionSeconds: Number(e.target.value) })} /></Field>
          <Field label="השהיית מתח אחרי בחירה (שניות)"><input id="s-lock" type="number" min={0.3} max={5} step={0.1} className="a-input a-input--sm" value={s.lockSeconds} onChange={(e) => set({ lockSeconds: Number(e.target.value) })} /></Field>
          <Field label="הצגת התשובה הנכונה/שגויה (שניות)"><input id="s-reveal" type="number" min={1} max={15} step={0.1} className="a-input a-input--sm" value={s.revealSeconds} onChange={(e) => set({ revealSeconds: Number(e.target.value) })} /></Field>
          <Field label="חזרה אוטומטית למסך הפתיחה (שניות)"><input id="s-idle" type="number" min={10} max={600} className="a-input a-input--sm" value={s.idleReturnSeconds} onChange={(e) => set({ idleReturnSeconds: Number(e.target.value) })} /></Field>
        </div>
      </section>

      <section className="a-card">
        <h3>הודעות</h3>
        <Field label="שורת המשנה במסך הפתיחה" hint="{questions} = מספר השאלות, {categories} = מספר הקטגוריות הפעילות">
          <input id="s-tagline" className="a-input" value={s.attractTagline} onChange={(e) => set({ attractTagline: e.target.value })} />
        </Field>
        <Field label="שורות הפתיחה (שורה לכל הודעה)" hint="{name} = השם הפרטי של המשתתף, {questions} = מספר השאלות">
          <textarea id="s-intro" className="a-input" rows={4} value={s.introLines.join('\n')} onChange={(e) => set({ introLines: e.target.value.split('\n') })} onBlur={() => set({ introLines: s.introLines.map((l) => l.trim()).filter(Boolean) })} />
        </Field>
        <Field label="כותרת מסך הסיום"><input id="s-endtitle" className="a-input" value={s.endTitle} onChange={(e) => set({ endTitle: e.target.value })} /></Field>
      </section>

      <section className="a-card">
        <h3>סאונד ואפקטים</h3>
        <div className="a-form__row">
          <Field label={`עוצמת מוזיקה: ${Math.round(s.musicVolume * 100)}%`}><input id="s-music" type="range" min={0} max={1} step={0.05} value={s.musicVolume} onChange={(e) => set({ musicVolume: Number(e.target.value) })} /></Field>
          <Field label={`עוצמת אפקטים: ${Math.round(s.sfxVolume * 100)}%`}><input id="s-sfx" type="range" min={0} max={1} step={0.05} value={s.sfxVolume} onChange={(e) => set({ sfxVolume: Number(e.target.value) })} /></Field>
        </div>
        <div className="a-form__row">
          <Toggle id="s-ladder" checked={s.showLadder} onChange={(v) => set({ showLadder: v })} label="סולם פרסים בצד המסך (במסכים רחבים)" />
          <Toggle id="s-fx-p" checked={s.effects.particles} onChange={(v) => set({ effects: { ...s.effects, particles: v } })} label="חלקיקי דאטה" />
          <Toggle id="s-fx-b" checked={s.effects.beams} onChange={(v) => set({ effects: { ...s.effects, beams: v } })} label="אלומות אור" />
          <Toggle id="s-fx-r" checked={s.effects.rings} onChange={(v) => set({ effects: { ...s.effects, rings: v } })} label="טבעות אור" />
          <Toggle id="s-fx-c" checked={s.effects.confetti} onChange={(v) => set({ effects: { ...s.effects, confetti: v } })} label="קונפטי וזיקוקים" />
        </div>
      </section>

      {backend.aiConfig && <AiCard />}

      <section className="a-card">
        <h3>לוח המובילים</h3>
        <div className="a-form__row">
          <Toggle id="s-lb-dept" checked={s.leaderboard.showDepartments} onChange={(v) => set({ leaderboard: { ...s.leaderboard, showDepartments: v } })} label="הצגת דירוג מחלקות" />
          <Toggle id="s-lb-auto" checked={s.leaderboard.autoScroll} onChange={(v) => set({ leaderboard: { ...s.leaderboard, autoScroll: v } })} label="החלפה אוטומטית בין משתתפים למחלקות" />
        </div>
        <div className="a-form__row">
          <Field label="שורות בכל עמוד"><input id="s-lb-size" type="number" min={5} max={30} className="a-input a-input--sm" value={s.leaderboard.pageSize} onChange={(e) => set({ leaderboard: { ...s.leaderboard, pageSize: Number(e.target.value) } })} /></Field>
          <Field label="משך מחזור תצוגה (שניות)"><input id="s-lb-rot" type="number" min={8} max={300} className="a-input a-input--sm" value={s.leaderboard.rotateSeconds} onChange={(e) => set({ leaderboard: { ...s.leaderboard, rotateSeconds: Number(e.target.value) } })} /></Field>
          <Field label="מינימום משתתפים לדירוג מחלקה"><input id="s-lb-min" type="number" min={1} max={50} className="a-input a-input--sm" value={s.leaderboard.minDeptParticipants} onChange={(e) => set({ leaderboard: { ...s.leaderboard, minDeptParticipants: Number(e.target.value) } })} /></Field>
        </div>
      </section>
    </div>
  );
}

/** AI key for the free Firebase plan: saved only in this browser, never in the database or the code. */
function AiCard() {
  const { backend } = useData();
  const cfg = backend.aiConfig!;
  const [c, setC] = useState<LocalAiConfig>(() => cfg.get() ?? { provider: 'gemini', apiKey: '', model: 'gemini-2.5-flash' });
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const test = async () => {
    setBusy(true); setMsg(null);
    try {
      cfg.set(c);
      const r = await backend.generateWrongAnswers({ question: 'באיזו טכנולוגיה נבנה אתר המידע החדש של כללית?', correct: 'Umbraco', difficulty: 'easy', style: 'funny', count: 3, avoid: [] });
      setMsg('החיבור עובד ✓ דוגמה: ' + r.join(' · '));
    } catch (e) { setMsg((e as Error).message); } finally { setBusy(false); }
  };
  return (
    <section className="a-card">
      <h3>חיבור AI ליצירת תשובות מצחיקות</h3>
      <p className="a-hint">בתוכנית החינמית אין שרת שיכול לשמור מפתח בסוד, ולכן המפתח נשמר <b>רק בדפדפן של המחשב הזה</b>. הוא לא נשמר במסד הנתונים ולא בקוד, ולא מגיע לעמדות המשחק. מפתח Gemini חינמי: aistudio.google.com ← Get API key.</p>
      <div className="a-form__row">
        <Field label="ספק">
          <select id="ai-provider" className="a-input a-input--sm" value={c.provider} onChange={(e) => { const p = e.target.value as LocalAiConfig['provider']; setC({ ...c, provider: p, model: p === 'gemini' ? 'gemini-2.5-flash' : 'claude-sonnet-5-5' }); }}>
            <option value="gemini">Google Gemini (יש מסלול חינמי)</option>
            <option value="anthropic">Anthropic Claude (בתשלום לפי שימוש)</option>
          </select>
        </Field>
        <Field label="מודל"><input id="ai-model" className="a-input a-input--sm" value={c.model} onChange={(e) => setC({ ...c, model: e.target.value })} /></Field>
        <Field label="מפתח API"><input id="ai-key" type="password" autoComplete="off" className="a-input" value={c.apiKey} onChange={(e) => setC({ ...c, apiKey: e.target.value.trim() })} /></Field>
      </div>
      <div className="a-row">
        <button className="a-btn a-btn--primary" disabled={!c.apiKey || busy} onClick={test}>{busy ? 'בודק…' : 'שמירה ובדיקה'}</button>
        <button className="a-btn" onClick={() => { cfg.set(null); setC({ ...c, apiKey: '' }); setMsg('המפתח נמחק מהדפדפן הזה'); }}>מחיקת המפתח</button>
      </div>
      {msg && <div className="a-alert">{msg}</div>}
    </section>
  );
}
