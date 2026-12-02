import { useMemo, useState, type ReactNode } from 'react';
import type { OutcomeKind, Slot } from '../config/types';
import { SLOT_LABEL, SLOTS } from '../config/types';
import { ARCHITECTS, DEFAULT_SETTINGS } from '../config/gameConfig';
import { DEFAULT_TIPS } from '../config/tips';
import { useGame, type ImageSlot } from '../store/gameStore';
import { correctSet, useArchitects, useParts } from '../characters/registry';
import { Character, PartSvg } from '../characters/Character';
import { ArchitectToken } from '../components/SymbolArt';
import { fileToDataUrl } from '../lib/storage';
import { normalizeOdds } from '../lib/outcome';
import { sound } from '../lib/audio';

type Tab = 'overview' | 'settings' | 'architects' | 'parts' | 'tips' | 'demo';
const TABS: { id: Tab; label: string }[] = [
  { id: 'overview', label: 'סקירה ופרסים' },
  { id: 'settings', label: 'הגדרות משחק' },
  { id: 'architects', label: 'ארכיטקטים' },
  { id: 'parts', label: 'חלקים קומיים' },
  { id: 'tips', label: 'טיפים' },
  { id: 'demo', label: 'מצב הדגמה' },
];

const IMAGE_SLOTS: { id: ImageSlot; label: string; hint: string }[] = [
  { id: 'face', label: 'פנים (מכונת המזל)', hint: 'ריבועי, מומלץ 512x512 עם רקע שקוף' },
  { id: 'full', label: 'תמונת ייחוס מלאה', hint: 'יחס 400x780 (למשל 800x1560)' },
  { id: 'head', label: 'ראש', hint: '800x500, הצוואר במרכז התחתון' },
  { id: 'body', label: 'גוף וידיים', hint: '800x500, הצוואר במרכז העליון' },
  { id: 'legs', label: 'רגליים', hint: '800x380, קרסוליים ב-40% וב-60% מהרוחב' },
  { id: 'shoes', label: 'נעליים', hint: '800x180, מרכזי הנעליים ב-40% וב-60%' },
];

function Card({ title, children, className = '' }: { title?: string; children: ReactNode; className?: string }) {
  return (
    <section className={`adm-card ${className}`}>
      {title && <h3>{title}</h3>}
      {children}
    </section>
  );
}

function Num({ id, label, value, onChange, min = 0, max = 9999, suffix }: { id: string; label: string; value: number; onChange: (n: number) => void; min?: number; max?: number; suffix?: string }) {
  return (
    <label className="adm-field" htmlFor={id}>
      <span>{label}</span>
      <div className="adm-num">
        <input id={id} type="number" min={min} max={max} value={value} onChange={(e) => onChange(Math.max(min, Math.min(max, Number(e.target.value) || 0)))} />
        {suffix && <em>{suffix}</em>}
      </div>
    </label>
  );
}

function Toggle({ id, label, checked, onChange }: { id: string; label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="adm-toggle" htmlFor={id}>
      <input id={id} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="knob" />
      <span>{label}</span>
    </label>
  );
}

/** In-page confirmation (native confirm() is not reliable everywhere). */
function ConfirmButton({ label, confirmLabel, onConfirm, danger }: { label: string; confirmLabel: string; onConfirm: () => void; danger?: boolean }) {
  const [armed, setArmed] = useState(false);
  if (!armed) return <button type="button" className={`adm-btn ${danger ? 'danger' : ''}`} onClick={() => setArmed(true)}>{label}</button>;
  return (
    <span className="adm-confirm">
      <button type="button" className="adm-btn danger" onClick={() => { onConfirm(); setArmed(false); }}>{confirmLabel}</button>
      <button type="button" className="adm-btn ghost" onClick={() => setArmed(false)}>ביטול</button>
    </span>
  );
}

function Login({ onOk, onClose }: { onOk: () => void; onClose: () => void }) {
  const code = useGame((s) => s.settings.adminCode);
  const [v, setV] = useState('');
  const [err, setErr] = useState(false);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (v === code) onOk();
    else {
      setErr(true);
      setV('');
    }
  };
  return (
    <div className="adm-login">
      <form onSubmit={submit} className="adm-card">
        <h2>מסך מפעיל</h2>
        <p>הזינו קוד גישה כדי לנהל את המשחק.</p>
        <input id="admin-code" type="password" inputMode="numeric" autoFocus value={v} onChange={(e) => { setV(e.target.value); setErr(false); }} placeholder="קוד גישה" />
        {err && <p className="adm-err">הקוד שגוי. נסו שוב.</p>}
        <div className="adm-row">
          <button type="submit" className="adm-btn primary">כניסה</button>
          <button type="button" className="adm-btn ghost" onClick={onClose}>חזרה למשחק</button>
        </div>
      </form>
    </div>
  );
}

export function AdminScreen({ onClose }: { onClose: () => void }) {
  const [authed, setAuthed] = useState(false);
  const [tab, setTab] = useState<Tab>('overview');
  if (!authed) return <Login onOk={() => setAuthed(true)} onClose={onClose} />;
  return (
    <div className="adm" dir="rtl">
      <header className="adm-top">
        <div>
          <strong dir="ltr">ARCHITECT JACKPOT</strong>
          <span>מסך מפעיל</span>
        </div>
        <nav>
          {TABS.map((t) => (
            <button key={t.id} type="button" className={tab === t.id ? 'on' : ''} onClick={() => setTab(t.id)}>{t.label}</button>
          ))}
        </nav>
        <button type="button" className="adm-btn primary" onClick={onClose}>חזרה למשחק</button>
      </header>
      <main className="adm-main">
        {tab === 'overview' && <Overview />}
        {tab === 'settings' && <SettingsTab />}
        {tab === 'architects' && <ArchitectsTab />}
        {tab === 'parts' && <PartsTab />}
        {tab === 'tips' && <TipsTab />}
        {tab === 'demo' && <DemoTab onClose={onClose} />}
      </main>
    </div>
  );
}

/* ---------------------------------------------------------------- overview */
function Overview() {
  const stats = useGame((s) => s.stats);
  const prizesLeft = useGame((s) => s.prizesLeft);
  const prizesTotal = useGame((s) => s.prizesTotal);
  const setPrizes = useGame((s) => s.setPrizes);
  const resetStats = useGame((s) => s.resetStats);
  const resetForEvent = useGame((s) => s.resetForEvent);
  const abortGame = useGame((s) => s.abortGame);
  const phase = useGame((s) => s.phase);
  const demo = useGame((s) => s.settings.demoMode);
  const [left, setLeft] = useState(prizesLeft);
  const [total, setTotal] = useState(prizesTotal);

  const tiles: [string, number, string?][] = [
    ['משחקים', stats.games],
    ['זכיות ישירות', stats.jackpots, 'gold'],
    ['משימות פאזל', stats.puzzles, 'teal'],
    ['פאזלים שהושלמו', stats.puzzleWins, 'teal'],
    ['פאזלים שנכשלו', stats.puzzleFails],
    ['הפסדים (טיפים)', stats.losses],
    ['פרסים שנמסרו', stats.prizesHanded, 'gold'],
  ];
  return (
    <div className="adm-grid">
      <Card title="סטטיסטיקה" className="span-2">
        <div className="adm-tiles">
          {tiles.map(([l, v, c]) => (
            <div key={l} className={`adm-tile ${c ?? ''}`}>
              <b>{v}</b>
              <span>{l}</span>
            </div>
          ))}
        </div>
        {demo && <p className="adm-warn">מצב הדגמה פעיל: משחקים לא נספרים ומלאי הפרסים לא משתנה.</p>}
      </Card>
      <Card title="מלאי פרסים">
        <div className={`adm-big ${prizesLeft === 0 ? 'empty' : ''}`}>
          <b>{prizesLeft}</b> / {prizesTotal}
          <span>{prizesLeft === 0 ? 'המלאי נגמר: זכיות ומשימות פאזל מושבתות' : 'פרסים זמינים'}</span>
        </div>
        <div className="adm-row">
          <Num id="prizes-left" label="פרסים זמינים כעת" value={left} onChange={setLeft} />
          <Num id="prizes-total" label="מלאי התחלתי לכנס" value={total} onChange={setTotal} />
        </div>
        <button type="button" className="adm-btn primary" onClick={() => setPrizes(left, Math.max(total, left))}>שמירת מלאי</button>
      </Card>
      <Card title="איפוס וניהול">
        <p className="adm-muted">משחק נוכחי: <b>{phaseLabel(phase)}</b></p>
        <div className="adm-stack">
          <ConfirmButton label="ביטול המשחק הנוכחי" confirmLabel="כן, לבטל ולחזור למכונה" onConfirm={abortGame} />
          <ConfirmButton label="איפוס סטטיסטיקה בלבד" confirmLabel="כן, לאפס סטטיסטיקה" onConfirm={resetStats} danger />
          <ConfirmButton label="איפוס מלא לקראת הכנס" confirmLabel="כן, לאפס הכול ולמלא מלאי" onConfirm={() => { resetForEvent(); setLeft(prizesTotal); }} danger />
        </div>
        <p className="adm-muted">איפוס לכנס מאפס סטטיסטיקה, ממלא את מלאי הפרסים למלאי ההתחלתי ומערבב מחדש את הטיפים. תמונות והגדרות נשמרות.</p>
      </Card>
    </div>
  );
}

function phaseLabel(p: string) {
  return (
    {
      ready: 'ממתין לשחקן', spinning: 'גלגלים מסתובבים', jackpot: 'זכייה ממתינה לאישור', lose: 'הצגת טיפ', 'puzzle-intro': 'פתיחת משימת פאזל',
      puzzle: 'משימת פאזל פעילה', 'puzzle-success': 'פאזל הושלם, ממתין לאישור', 'puzzle-fail': 'פאזל נכשל', claim: 'ממתין לאישור מסירת פרס',
    } as Record<string, string>
  )[p] ?? p;
}

/* ---------------------------------------------------------------- settings */
function SettingsTab() {
  const settings = useGame((s) => s.settings);
  const update = useGame((s) => s.updateSettings);
  const [odds, setOdds] = useState({ pWin: settings.pWin, pPuzzle: settings.pPuzzle, pLose: settings.pLose });
  const sum = odds.pWin + odds.pPuzzle + odds.pLose;
  const [code, setCode] = useState('');
  const [codeMsg, setCodeMsg] = useState('');

  const setOdd = (k: keyof typeof odds, v: number) => {
    // keep the total at 100 by adjusting the "lose" share (or win when editing lose)
    const n = { ...odds, [k]: v };
    if (k !== 'pLose') n.pLose = Math.max(0, 100 - n.pWin - n.pPuzzle);
    setOdds(n);
  };
  const norm = normalizeOdds(odds);

  return (
    <div className="adm-grid">
      <Card title="הסתברויות (סכום חייב להיות 100%)" className="span-2">
        <div className="adm-odds">
          {([['pWin', 'זכייה ישירה', 'gold'], ['pPuzzle', 'משימת פאזל', 'teal'], ['pLose', 'הפסד + טיפ', 'grey']] as const).map(([k, l, c]) => (
            <div key={k} className="adm-odd">
              <label htmlFor={`odd-${k}`}>{l}</label>
              <input id={`odd-${k}`} type="range" min={0} max={100} value={odds[k]} onChange={(e) => setOdd(k, Number(e.target.value))} />
              <div className="adm-num">
                <input type="number" min={0} max={100} value={odds[k]} onChange={(e) => setOdd(k, Math.max(0, Math.min(100, Number(e.target.value) || 0)))} aria-label={l} />
                <em>%</em>
              </div>
              <div className={`adm-bar ${c}`} style={{ width: `${norm[k]}%` }} />
            </div>
          ))}
        </div>
        <div className="adm-row">
          <span className={sum === 100 ? 'adm-ok' : 'adm-err'}>סה״כ: {sum}%</span>
          <button type="button" className="adm-btn primary" disabled={sum !== 100} onClick={() => update(odds)}>שמירת הסתברויות</button>
          <button type="button" className="adm-btn ghost" onClick={() => setOdds({ pWin: DEFAULT_SETTINGS.pWin, pPuzzle: DEFAULT_SETTINGS.pPuzzle, pLose: DEFAULT_SETTINGS.pLose })}>ברירת מחדל 10/35/55</button>
        </div>
        <p className="adm-muted">שמור כעת: {settings.pWin}% / {settings.pPuzzle}% / {settings.pLose}%. כשמלאי הפרסים נגמר, כל המשחקים מסתיימים בטיפ.</p>
      </Card>
      <Card title="משימת הפאזל">
        <Num id="puzzle-seconds" label="משך המשימה" value={settings.puzzleSeconds} min={10} max={180} suffix="שניות" onChange={(n) => update({ puzzleSeconds: n })} />
        <Toggle id="hints" label="נורית ירוקה ליד כל חלק שהותאם" checked={settings.showPartHints} onChange={(v) => update({ showPartHints: v })} />
      </Card>
      <Card title="סאונד ותצוגה">
        <label className="adm-field" htmlFor="volume">
          <span>עוצמת סאונד: {Math.round(settings.volume * 100)}%</span>
          <input id="volume" type="range" min={0} max={100} value={Math.round(settings.volume * 100)} onChange={(e) => update({ volume: Number(e.target.value) / 100 })} onPointerUp={() => { sound.unlock(); sound.coin(); }} />
        </label>
        <Toggle id="muted" label="השתקה" checked={settings.muted} onChange={(v) => update({ muted: v })} />
        <Toggle id="reduced" label="הפחתת אנימציות" checked={settings.reducedMotion} onChange={(v) => update({ reducedMotion: v })} />
        <Num id="idle" label="מעבר למצב המתנה אחרי" value={settings.idleSeconds} min={15} max={600} suffix="שניות" onChange={(n) => update({ idleSeconds: n })} />
      </Card>
      <Card title="קוד גישה למסך המפעיל">
        <div className="adm-row">
          <input id="new-code" type="password" value={code} onChange={(e) => { setCode(e.target.value); setCodeMsg(''); }} placeholder="קוד חדש (לפחות 4 תווים)" />
          <button type="button" className="adm-btn" disabled={code.length < 4} onClick={() => { update({ adminCode: code }); setCode(''); setCodeMsg('הקוד עודכן'); }}>עדכון קוד</button>
        </div>
        {codeMsg && <p className="adm-ok">{codeMsg}</p>}
      </Card>
    </div>
  );
}

/* ---------------------------------------------------------------- architects */
function Upload({ id, label, hint, current, onFile, onClear }: { id: string; label: string; hint: string; current?: string; onFile: (f: File) => void; onClear?: () => void }) {
  return (
    <div className="adm-upload">
      <div className="adm-thumb">{current ? <img src={current} alt="" /> : <span>ציור זמני</span>}</div>
      <div>
        <label htmlFor={id} className="adm-btn small">{label}</label>
        <input id={id} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) onFile(f); e.target.value = ''; }} />
        {onClear && <button type="button" className="adm-btn small ghost" onClick={onClear}>הסרה</button>}
        <small>{hint}</small>
      </div>
    </div>
  );
}

function ArchitectsTab() {
  const architects = useArchitects();
  const parts = useParts();
  const overrides = useGame((s) => s.overrides);
  const setName = useGame((s) => s.setArchitectName);
  const setImg = useGame((s) => s.setArchitectImage);
  const [busy, setBusy] = useState('');
  const [err, setErr] = useState('');

  const upload = async (i: number, slot: ImageSlot, f: File) => {
    setBusy(`${i}-${slot}`);
    setErr('');
    try {
      await setImg(i, slot, await fileToDataUrl(f, slot === 'full' ? 1100 : 900));
    } catch {
      setErr('לא הצלחנו לקרוא את הקובץ. נסו PNG או JPG.');
    }
    setBusy('');
  };

  return (
    <div className="adm-arch">
      {err && <p className="adm-err">{err}</p>}
      {architects.map((a, i) => {
        const ov = overrides[i]?.images ?? {};
        return (
          <Card key={a.id}>
            <div className="adm-arch-head">
              <ArchitectToken a={a} size={84} />
              <label className="adm-field grow" htmlFor={`name-${i}`}>
                <span>שם ארכיטקט {i + 1}</span>
                <input id={`name-${i}`} value={overrides[i]?.name ?? ARCHITECTS[i].name} onChange={(e) => setName(i, e.target.value)} />
              </label>
              <div className="adm-arch-preview">
                <Character parts={correctSet(parts, i)} width={110} fullImage={a.images.full} />
              </div>
            </div>
            <div className="adm-uploads">
              {IMAGE_SLOTS.map((s) => (
                <Upload
                  key={s.id}
                  id={`up-${i}-${s.id}`}
                  label={busy === `${i}-${s.id}` ? 'טוען...' : s.label}
                  hint={s.hint}
                  current={a.images[s.id]}
                  onFile={(f) => upload(i, s.id, f)}
                  onClear={ov[s.id] ? () => setImg(i, s.id, null) : undefined}
                />
              ))}
            </div>
          </Card>
        );
      })}
      <p className="adm-muted">התמונות נשמרות בדפדפן של עמדה זו. להחלפה קבועה בקוד, ראו README.</p>
    </div>
  );
}

/* ---------------------------------------------------------------- comic parts */
function PartsTab() {
  const parts = useParts();
  const custom = useGame((s) => s.customParts);
  const add = useGame((s) => s.addCustomPart);
  const remove = useGame((s) => s.removeCustomPart);
  const [slot, setSlot] = useState<Slot>('head');
  const [label, setLabel] = useState('');
  const [msg, setMsg] = useState('');
  const comic = useMemo(() => parts[slot].filter((p) => p.owner === undefined), [parts, slot]);

  return (
    <div className="adm-grid">
      <Card title="הוספת חלק קומי">
        <label className="adm-field" htmlFor="part-slot">
          <span>רצועה</span>
          <select id="part-slot" value={slot} onChange={(e) => setSlot(e.target.value as Slot)}>
            {SLOTS.map((s) => <option key={s} value={s}>{SLOT_LABEL[s]}</option>)}
          </select>
        </label>
        <label className="adm-field" htmlFor="part-label">
          <span>שם החלק</span>
          <input id="part-label" value={label} onChange={(e) => setLabel(e.target.value)} placeholder="למשל: ראש של פינגווין" />
        </label>
        <label htmlFor="part-file" className="adm-btn primary">בחירת תמונה והוספה</label>
        <input
          id="part-file"
          type="file"
          accept="image/*"
          hidden
          onChange={async (e) => {
            const f = e.target.files?.[0];
            e.target.value = '';
            if (!f) return;
            await add(slot, label.trim() || 'חלק קומי', await fileToDataUrl(f));
            setLabel('');
            setMsg('החלק נוסף לרצועה');
          }}
        />
        {msg && <p className="adm-ok">{msg}</p>}
        <p className="adm-muted">PNG עם רקע שקוף, באותן פרופורציות ונקודות חיבור של החלקים הקיימים (ראו README).</p>
      </Card>
      <Card title={`חלקים ברצועת ${SLOT_LABEL[slot]}`} className="span-2">
        <div className="adm-parts">
          {comic.map((p) => {
            const c = custom.find((x) => x.id === p.id);
            return (
              <div key={p.id} className="adm-part">
                <div className={`adm-part-art slot-${slot}`}><PartSvg part={p} slot={slot} /></div>
                <span>{p.label}</span>
                {c ? <button type="button" className="adm-btn small danger" onClick={() => remove(c.id)}>מחיקה</button> : <em>מובנה</em>}
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

/* ---------------------------------------------------------------- tips */
function TipsTab() {
  const tips = useGame((s) => s.tips);
  const setTips = useGame((s) => s.setTips);
  const [text, setText] = useState(tips.join('\n'));
  const [saved, setSaved] = useState(false);
  const count = text.split('\n').filter((t) => t.trim()).length;
  return (
    <Card title="מאגר הטיפים">
      <p className="adm-muted">טיפ אחד בכל שורה. טיפים לא חוזרים על עצמם עד שהמאגר מוצה.</p>
      <textarea id="tips" value={text} onChange={(e) => { setText(e.target.value); setSaved(false); }} rows={22} />
      <div className="adm-row">
        <span>{count} טיפים</span>
        <button type="button" className="adm-btn primary" onClick={() => { setTips(text.split('\n')); setSaved(true); }}>שמירה</button>
        <button type="button" className="adm-btn ghost" onClick={() => setText(DEFAULT_TIPS.join('\n'))}>שחזור מאגר ברירת המחדל</button>
        {saved && <span className="adm-ok">נשמר</span>}
      </div>
    </Card>
  );
}

/* ---------------------------------------------------------------- demo */
function DemoTab({ onClose }: { onClose: () => void }) {
  const settings = useGame((s) => s.settings);
  const update = useGame((s) => s.updateSettings);
  const abortGame = useGame((s) => s.abortGame);
  const run = (k: OutcomeKind) => {
    abortGame();
    update({ demoMode: true, forcedOutcome: k });
    onClose();
  };
  return (
    <div className="adm-grid">
      <Card title="מצב הדגמה" className="span-2">
        <Toggle id="demo" label="מצב הדגמה פעיל (ללא השפעה על סטטיסטיקה ומלאי)" checked={settings.demoMode} onChange={(v) => update({ demoMode: v, forcedOutcome: v ? settings.forcedOutcome : 'none' })} />
        <div className="adm-radios">
          {([['none', 'אקראי לפי ההסתברויות'], ['jackpot', 'זכייה ישירה'], ['puzzle', 'משימת פאזל'], ['lose', 'הפסד וטיפ']] as const).map(([k, l]) => (
            <label key={k} htmlFor={`f-${k}`}>
              <input id={`f-${k}`} type="radio" name="forced" checked={settings.forcedOutcome === k} disabled={!settings.demoMode} onChange={() => update({ forcedOutcome: k })} />
              {l}
            </label>
          ))}
        </div>
        <p className="adm-muted">בזמן מצב הדגמה מוצג תג ״מצב הדגמה״ על המכונה. זכרו לכבות אותו לפני תחילת הכנס.</p>
      </Card>
      <Card title="בדיקה מהירה של תרחיש">
        <div className="adm-stack">
          <button type="button" className="adm-btn gold" onClick={() => run('jackpot')}>הדגמת JACKPOT</button>
          <button type="button" className="adm-btn teal" onClick={() => run('puzzle')}>הדגמת משימת פאזל</button>
          <button type="button" className="adm-btn" onClick={() => run('lose')}>הדגמת הפסד וטיפ</button>
          <button type="button" className="adm-btn ghost" onClick={() => update({ demoMode: false, forcedOutcome: 'none' })}>כיבוי מצב הדגמה</button>
        </div>
      </Card>
    </div>
  );
}
