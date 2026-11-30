import { useState } from 'react';
import { useData } from '../state';
import type { GameSession, Question } from '../engine/types';
import { DangerConfirm, Toggle } from './common';

export function DemoPanel({ questions, games }: { questions: Question[]; games: GameSession[] }) {
  const { backend, settings, leaderboard, departments } = useData();
  const [loadOpen, setLoadOpen] = useState(false);
  const [clearOpen, setClearOpen] = useState(false);
  const [modeOpen, setModeOpen] = useState(false);
  const [opts, setOpts] = useState({ results: true, questions: false, departments: false });
  const [msg, setMsg] = useState<string | null>(null);
  const demoQ = questions.filter((q) => q.isDemo && q.needsApproval).length;
  const demoGames = games.filter((g) => g.isDemo).length;
  const demoBoard = leaderboard.filter((e) => e.isDemo).length;
  const demoDepts = departments.filter((d) => d.isDemo).length;

  return (
    <div className="a-stack">
      <section className="a-card">
        <h3>סביבת המשחק</h3>
        <p>
          {settings.demoMode
            ? <>המשחק נמצא כעת ב<b>סביבת בדיקה</b>: שאלות הדגמה שממתינות לאישור משתתפות במשחק, וכל התוצאות מסומנות כ"הדגמה" ומוצגות בנפרד.</>
            : <>המשחק נמצא ב<b>מצב כנס</b>: רק שאלות מאושרות משתתפות, ותוצאות הדגמה לא מוצגות בלוח המובילים ובנתונים.</>}
        </p>
        <button className={`a-btn ${settings.demoMode ? 'a-btn--primary' : ''}`} onClick={() => setModeOpen(true)}>
          {settings.demoMode ? 'מעבר למצב כנס' : 'חזרה לסביבת בדיקה'}
        </button>
      </section>

      <section className="a-card">
        <h3>נתוני הדגמה</h3>
        <ul className="a-list">
          <li>{demoQ} שאלות הדגמה שטרם אושרו</li>
          <li>{demoBoard} רשומות הדגמה בלוח המובילים (משתתפים פיקטיביים ומשחקי בדיקה)</li>
          <li>{demoGames} משחקים ששוחקו בסביבת הבדיקה</li>
          <li>{demoDepts} מחלקות לדוגמה</li>
        </ul>
        <div className="a-row">
          <button className="a-btn" onClick={() => setLoadOpen(true)}>טעינת נתוני הדגמה</button>
          <button className="a-btn a-btn--danger-ghost" onClick={() => setClearOpen(true)}>מחיקת נתוני הדגמה לפני הכנס</button>
        </div>
        {msg && <div className="a-alert a-alert--ok">{msg}</div>}
      </section>

      <section className="a-card">
        <h3>חיבורים</h3>
        <p className="a-muted">{backend.label}</p>
        <p className="a-muted">
          {backend.serverAuthoritative
            ? 'הניקוד מחושב בשרת (Cloud Functions) והתשובה הנכונה נשלחת לדפדפן רק אחרי הבחירה.'
            : 'בגרסה הזו לוגיקת המשחק רצה בדפדפן. לכנס עם מאות משתתפים מומלץ לפרוס את גרסת Firebase (ראו README).'}
        </p>
      </section>

      <DangerConfirm open={loadOpen} title="טעינת נתוני הדגמה" onClose={() => setLoadOpen(false)}
        body={<>ייטענו 4 קטגוריות לדוגמה, 44 שאלות (מסומנות "ממתינה לאישור"), 10 מחלקות ו-12 משתתפים פיקטיביים. פריטים קיימים עם אותו מזהה יוחלפו.</>}
        onConfirm={async () => { await backend.loadDemoData(); setMsg('נתוני ההדגמה נטענו'); }} />
      <DangerConfirm open={clearOpen} title="מחיקת נתוני הדגמה" word="מחיקה" onClose={() => setClearOpen(false)}
        body={
          <div className="a-stack">
            <span>בחרו מה למחוק:</span>
            <Toggle id="cl-res" checked={opts.results} onChange={(v) => setOpts({ ...opts, results: v })} label="תוצאות ומשתתפי הדגמה" />
            <Toggle id="cl-q" checked={opts.questions} onChange={(v) => setOpts({ ...opts, questions: v })} label="שאלות הדגמה שלא אושרו" />
            <Toggle id="cl-d" checked={opts.departments} onChange={(v) => setOpts({ ...opts, departments: v })} label="מחלקות לדוגמה" />
          </div>
        }
        onConfirm={async () => { await backend.clearDemoData(opts); setMsg('נתוני ההדגמה שנבחרו נמחקו'); }} />
      <DangerConfirm open={modeOpen} title={settings.demoMode ? 'מעבר למצב כנס' : 'חזרה לסביבת בדיקה'} onClose={() => setModeOpen(false)}
        body={settings.demoMode
          ? <>במצב כנס ישתתפו רק שאלות מאושרות ({questions.filter((q) => !q.needsApproval && q.active).length} כרגע), ותוצאות ההדגמה יוסתרו.</>
          : <>שאלות שממתינות לאישור יחזרו למשחק, ומשחקים חדשים יסומנו כ"הדגמה".</>}
        onConfirm={async () => { await backend.saveSettings({ ...settings, demoMode: !settings.demoMode }); }} />
    </div>
  );
}
