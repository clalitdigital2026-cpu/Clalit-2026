import { useMemo, useState } from 'react';
import { useData } from '../state';
import type { GameSession, Question } from '../engine/types';
import { DIFFICULTY_LABEL } from '../engine/types';
import { formatDuration, formatPoints } from '../engine/core';
import { Bars, DangerConfirm, Kpi, Modal, computeStats, pct, saveFile, toCsv } from './common';

export function Dashboard({ games, questions }: { games: GameSession[]; questions: Question[] }) {
  const { backend, settings, categories } = useData();
  const [includeDemo, setIncludeDemo] = useState(settings.demoMode);
  const s = useMemo(() => computeStats(games, questions, categories, includeDemo), [games, questions, categories, includeDemo]);
  const [search, setSearch] = useState('');
  const [qSort, setQSort] = useState<'fail' | 'rate' | 'shown'>('fail');
  const [viewPlayer, setViewPlayer] = useState<string | null>(null);
  const [delGame, setDelGame] = useState<GameSession | null>(null);
  const [resetOpen, setResetOpen] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const players = s.players.filter((p) => !search.trim() || p.name.includes(search.trim()) || p.dept.includes(search.trim()));
  const qrows = s.questions.slice().sort((a, b) => (qSort === 'fail' ? b.failed - a.failed : qSort === 'rate' ? a.rate - b.rate : b.shown - a.shown));
  const catName = (id: string) => categories.find((c) => c.id === id)?.name ?? id;
  const player = s.players.find((p) => p.key === viewPlayer);

  const exportResults = () => saveFile(`digitalionaire-results-${new Date().toISOString().slice(0, 10)}.csv`, toCsv([
    ['מזהה משחק', 'שם', 'מחלקה', 'התחלה', 'סיום', 'ניקוד', 'תשובות נכונות', 'שאלות שנענו', 'זמן מענה (שניות)', 'סיבת סיום', 'זכייה במיליון', 'הדגמה', 'גרסת הגדרות'],
    ...games.filter((g) => includeDemo || !g.isDemo).map((g) => [
      g.id, g.playerName, g.departmentName, new Date(g.startedAt).toLocaleString('he-IL'), g.endedAt ? new Date(g.endedAt).toLocaleString('he-IL') : '',
      g.score, g.correctCount, g.answers.length, (g.totalTimeMs / 1000).toFixed(1), endLabel(g), g.won ? 'כן' : 'לא', g.isDemo ? 'כן' : 'לא', g.settingsVersion,
    ]),
  ])).catch((e) => setMsg(e.message));
  const exportPlayers = () => saveFile(`digitalionaire-participants-${new Date().toISOString().slice(0, 10)}.csv`, toCsv([
    ['שם', 'מחלקה', 'מספר משחקים', 'ניקוד הכי גבוה', 'משחק אחרון'],
    ...s.players.map((p) => [p.name, p.dept, p.attempts, p.best, new Date(p.last).toLocaleString('he-IL')]),
  ])).catch((e) => setMsg(e.message));

  return (
    <div className="a-stack">
      <div className="a-toolbar">
        <label className="a-check"><input id="inc-demo" type="checkbox" checked={includeDemo} onChange={(e) => setIncludeDemo(e.target.checked)} /> כולל משחקי הדגמה</label>
        <span className="a-spacer" />
        <button className="a-btn" onClick={exportResults}>ייצוא כל המשחקים ל-CSV</button>
        <button className="a-btn" onClick={exportPlayers}>ייצוא משתתפים ל-CSV</button>
        <button className="a-btn a-btn--danger-ghost" onClick={() => setResetOpen(true)}>איפוס כל התוצאות</button>
      </div>
      {msg && <div className="a-alert">{msg}</div>}

      <div className="a-kpis">
        <Kpi label="משתתפים שונים" value={s.participants} sub="לפי שם + מחלקה" />
        <Kpi label="משחקים" value={s.games} sub={`${s.completed} הושלמו`} />
        <Kpi label="דיגיטליונרים" value={s.millionaires} tone="gold" sub="זכו במיליון" />
        <Kpi label="ניקוד ממוצע" value={formatPoints(s.avgScore)} tone="green" />
        <Kpi label="שאלה ממוצעת שאליה מגיעים" value={s.avgReached ? s.avgReached.toFixed(1) : '—'} sub={`מתוך ${settings.ladder.length}`} />
      </div>

      <div className="a-grid2">
        <section className="a-card">
          <h3>אחוזי הצלחה לפי קטגוריה</h3>
          <Bars rows={s.categories.map((c) => ({ label: c.name, value: c.rate, color: c.color, note: `(${c.shown})` }))} max={1} format={pct} />
        </section>
        <section className="a-card">
          <h3>התפלגות משתתפים לפי מחלקה</h3>
          <Bars rows={s.departments.map((d) => ({ label: d.name, value: d.players }))} color="#1BA6E0" />
        </section>
        <section className="a-card">
          <h3>ניקוד ממוצע לפי מחלקה</h3>
          <Bars rows={s.departments.slice().sort((a, b) => b.avg - a.avg).map((d) => ({ label: d.name, value: d.avg }))} format={formatPoints} color="#00A14B" />
          <p className="a-hint">ממוצע של התוצאה הטובה ביותר של כל משתתף</p>
        </section>
        <section className="a-card">
          <h3>השאלות שבהן הכי הרבה נפסלו</h3>
          <Bars rows={s.questions.slice().sort((a, b) => b.failed - a.failed).slice(0, 6).map((q) => ({ label: q.text, value: q.failed, color: '#E3324A' }))} />
        </section>
      </div>

      <section className="a-card">
        <div className="a-card__head">
          <h3>הצלחה בכל שאלה</h3>
          <select id="q-sort" className="a-input a-input--sm" value={qSort} onChange={(e) => setQSort(e.target.value as any)}>
            <option value="fail">לפי מספר פסילות</option>
            <option value="rate">לפי אחוז הצלחה (נמוך קודם)</option>
            <option value="shown">לפי מספר הופעות</option>
          </select>
        </div>
        <div className="a-table-wrap">
          <table className="a-table">
            <thead><tr><th>שאלה</th><th>קטגוריה</th><th>קושי</th><th>הופעות</th><th>הצלחה</th><th>נפסלו</th></tr></thead>
            <tbody>
              {qrows.map((q) => (
                <tr key={q.id}>
                  <td className="a-td-text">{q.text}</td><td>{catName(q.categoryId)}</td><td>{DIFFICULTY_LABEL[q.difficulty as 'easy']}</td>
                  <td className="tabular">{q.shown}</td>
                  <td><span className="a-rate"><span style={{ width: pct(q.rate) }} /></span> <span className="tabular">{pct(q.rate)}</span></td>
                  <td className="tabular">{q.failed}</td>
                </tr>
              ))}
              {!qrows.length && <tr><td colSpan={6} className="a-empty">עדיין לא שוחקו משחקים</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      <section className="a-card">
        <div className="a-card__head">
          <h3>משתתפים</h3>
          <input id="player-search" className="a-input a-input--sm" placeholder="חיפוש לפי שם או מחלקה" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="a-table-wrap">
          <table className="a-table">
            <thead><tr><th>שם</th><th>מחלקה</th><th>ניסיונות</th><th>ניקוד הכי גבוה</th><th>משחק אחרון</th><th /></tr></thead>
            <tbody>
              {players.slice(0, 300).map((p) => (
                <tr key={p.key}>
                  <td><b>{p.name}</b></td><td>{p.dept}</td><td className="tabular">{p.attempts}</td><td className="tabular">{formatPoints(p.best)}</td>
                  <td>{new Date(p.last).toLocaleString('he-IL', { dateStyle: 'short', timeStyle: 'short' })}</td>
                  <td><button className="a-link" onClick={() => setViewPlayer(p.key)}>תוצאות</button></td>
                </tr>
              ))}
              {!players.length && <tr><td colSpan={6} className="a-empty">אין משתתפים</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      <Modal open={!!player} title={player ? `${player.name} · ${player.dept}` : ''} onClose={() => setViewPlayer(null)} wide>
        {player && (
          <table className="a-table">
            <thead><tr><th>מועד</th><th>ניקוד</th><th>נכונות</th><th>זמן</th><th>סיום</th><th /></tr></thead>
            <tbody>
              {player.games.slice().sort((a, b) => b.startedAt - a.startedAt).map((g) => (
                <tr key={g.id}>
                  <td>{new Date(g.startedAt).toLocaleString('he-IL', { dateStyle: 'short', timeStyle: 'short' })}</td>
                  <td className="tabular">{formatPoints(g.score)}</td><td className="tabular">{g.correctCount}/{g.steps.length}</td>
                  <td>{formatDuration(g.totalTimeMs)}</td><td>{endLabel(g)}{g.isDemo ? ' · הדגמה' : ''}</td>
                  <td><button className="a-link a-link--danger" onClick={() => setDelGame(g)}>מחיקה</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Modal>

      <DangerConfirm open={!!delGame} title="מחיקת תוצאה" onClose={() => setDelGame(null)}
        body={delGame && <>למחוק את המשחק של <b>{delGame.playerName}</b> עם {formatPoints(delGame.score)} נקודות? לוח המובילים יחושב מחדש למשתתף הזה.</>}
        onConfirm={async () => { if (delGame) await backend.deleteGame(delGame.id); }} />
      <DangerConfirm open={resetOpen} title="איפוס כל תוצאות התחרות" word="איפוס" onClose={() => setResetOpen(false)}
        body={<>כל המשחקים, התוצאות ולוח המובילים יימחקו לצמיתות. <b>בנק השאלות, הקטגוריות, המחלקות וההגדרות יישמרו.</b> מומלץ לייצא קודם ל-CSV.</>}
        onConfirm={async () => { await backend.resetResults(); setMsg('כל התוצאות אופסו'); }} />
    </div>
  );
}

function endLabel(g: GameSession) {
  if (g.status === 'active') return 'בתהליך';
  return { won: 'זכייה במיליון', wrong: 'תשובה שגויה', timeout: 'נגמר הזמן', abandoned: 'יציאה מהמשחק' }[g.endReason ?? 'abandoned'];
}
