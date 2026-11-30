import { useEffect, useMemo, useState } from 'react';
import { useData } from '../state';
import type { AdminUser } from '../backend/types';
import type { GameSession, Question } from '../engine/types';
import { DIFFICULTY_LABEL } from '../engine/types';
import { checkAvailability, playableQuestions } from '../engine/core';
import logoUrl from '../assets/clalit-logo.png';
import { Dashboard } from './Dashboard';
import { QuestionsPanel } from './Questions';
import { CategoriesPanel } from './Categories';
import { DepartmentsPanel } from './Departments';
import { SettingsPanel } from './SettingsPanel';
import { DemoPanel } from './DemoPanel';

type Tab = 'overview' | 'questions' | 'categories' | 'departments' | 'settings' | 'demo';
const TABS: { id: Tab; label: string }[] = [
  { id: 'overview', label: 'נתונים ותוצאות' },
  { id: 'questions', label: 'שאלות' },
  { id: 'categories', label: 'קטגוריות' },
  { id: 'departments', label: 'מחלקות' },
  { id: 'settings', label: 'הגדרות המשחק' },
  { id: 'demo', label: 'סביבה ונתוני הדגמה' },
];

export function Admin() {
  const { backend } = useData();
  const [admin, setAdmin] = useState<AdminUser | null | undefined>(undefined);
  useEffect(() => backend.onAdmin(setAdmin), [backend]);
  return (
    <div className="admin">
      {admin === undefined ? <div className="a-center">טוען…</div> : admin ? <AdminShell user={admin} /> : <Login />}
    </div>
  );
}

function Login() {
  const { backend } = useData();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setErr(null);
    try { await backend.login(email, password); } catch (x) { setErr((x as Error).message); } finally { setBusy(false); }
  };
  return (
    <form className="a-login" onSubmit={submit}>
      <img src={logoUrl} alt="כללית" className="a-login__logo" />
      <h1>מערכת ניהול · מי רוצה להיות דיגיטליונר?</h1>
      {backend.authMode === 'platform' ? (
        <p className="a-muted">מערכת הניהול פתוחה רק לבעלי הדף ולעורכים שהוזמנו ב-claude.ai. פתחו את הדף מהחשבון שלכם, או בקשו מבעל המשחק הרשאת Editor.</p>
      ) : (
        <>
          {backend.authMode === 'password' && (
            <label className="a-field"><span className="a-field__label">אימייל</span>
              <input id="admin-email" className="a-input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" required />
            </label>
          )}
          <label className="a-field"><span className="a-field__label">{backend.authMode === 'local' ? 'קוד מנהל (סביבת הדגמה)' : 'סיסמה'}</span>
            <input id="admin-password" className="a-input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
          </label>
          {backend.authMode === 'local' && <p className="a-hint">בסביבת ההדגמה המקומית הקוד מוגדר ב-VITE_LOCAL_ADMIN_CODE (ברירת מחדל: 1234). בגרסת Firebase ההתחברות היא באימייל וסיסמה.</p>}
          {err && <div className="a-alert a-alert--error">{err}</div>}
          <button className="a-btn a-btn--primary" disabled={busy}>{busy ? 'מתחבר…' : 'כניסה'}</button>
        </>
      )}
      <a className="a-link" href={gameHref()}>← חזרה למשחק</a>
    </form>
  );
}

export function gameHref(route: '' | 'leaderboard' = '') {
  const onPath = /\/(admin|leaderboard)\/?$/.test(location.pathname);
  if (onPath) return location.pathname.replace(/\/(admin|leaderboard)\/?$/, route ? `/${route}` : '/');
  return route ? `#${route}` : '#';
}

function AdminShell({ user }: { user: AdminUser }) {
  const { backend, settings, categories } = useData();
  const [tab, setTab] = useState<Tab>(() => (sessionStorage.getItem('dgn:admin-tab') as Tab) || 'overview');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [games, setGames] = useState<GameSession[]>([]);
  useEffect(() => backend.onQuestions(setQuestions), [backend]);
  useEffect(() => backend.onGames(setGames), [backend]);
  useEffect(() => { try { sessionStorage.setItem('dgn:admin-tab', tab); } catch { /* ignore */ } }, [tab]);

  const shortages = useMemo(
    () => checkAvailability(playableQuestions(questions, categories, settings), settings.ladder),
    [questions, categories, settings],
  );
  const pendingApproval = questions.filter((q) => q.needsApproval).length;

  return (
    <div className="a-shell">
      <header className="a-header">
        <img src={logoUrl} alt="כללית" className="a-header__logo" />
        <div className="a-header__title">
          <b>מי רוצה להיות דיגיטליונר?</b>
          <span>מערכת ניהול</span>
        </div>
        <div className="a-header__env">
          <span className={`a-chip ${settings.demoMode ? 'a-chip--amber' : 'a-chip--green'}`}>{settings.demoMode ? 'סביבת בדיקה (הדגמה)' : 'מצב כנס'}</span>
          <span className={`a-chip ${settings.gameOpen ? 'a-chip--green' : 'a-chip--red'}`}>{settings.gameOpen ? 'המשחק פתוח' : 'המשחק סגור'}</span>
          <span className="a-chip" title={backend.label}>{backend.kind === 'firebase' ? 'Firebase' : backend.kind === 'artifact' ? 'claude.ai' : 'מקומי'}</span>
        </div>
        <nav className="a-header__links">
          <a className="a-btn a-btn--ghost" href={gameHref()} target="_blank" rel="noreferrer">תצוגה מקדימה של המשחק</a>
          <a className="a-btn a-btn--ghost" href={gameHref('leaderboard')} target="_blank" rel="noreferrer">לוח המובילים</a>
          {backend.authMode !== 'platform' && <button className="a-btn a-btn--ghost" onClick={() => backend.logout()}>יציאה ({user.name})</button>}
        </nav>
      </header>

      {shortages.length > 0 && (
        <div className="a-alert a-alert--error a-alert--banner" role="alert">
          <b>המשחק לא יוכל להתחיל:</b>{' '}
          {shortages.map((s) => `חסרות ${s.missing} שאלות ברמת ${DIFFICULTY_LABEL[s.difficulty]} (יש ${s.available} פעילות, נדרשות ${s.needed})`).join(' · ')}
          {!settings.demoMode && pendingApproval > 0 && ` · ${pendingApproval} שאלות ממתינות לאישור ולא נספרות במצב כנס`}
        </div>
      )}

      <nav className="a-tabs" role="tablist">
        {TABS.map((t) => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} className={tab === t.id ? 'is-on' : ''} onClick={() => setTab(t.id)}>
            {t.label}
            {t.id === 'questions' && pendingApproval > 0 && <span className="a-count">{pendingApproval}</span>}
          </button>
        ))}
      </nav>

      <main className="a-main">
        {tab === 'overview' && <Dashboard games={games} questions={questions} />}
        {tab === 'questions' && <QuestionsPanel questions={questions} />}
        {tab === 'categories' && <CategoriesPanel questions={questions} />}
        {tab === 'departments' && <DepartmentsPanel games={games} />}
        {tab === 'settings' && <SettingsPanel questions={questions} />}
        {tab === 'demo' && <DemoPanel questions={questions} games={games} />}
      </main>
      <footer className="a-footer">{backend.label}</footer>
    </div>
  );
}
