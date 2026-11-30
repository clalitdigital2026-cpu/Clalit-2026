import { motion } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useData } from '../state';
import { ClalitLogo, GameLogo } from '../components/ui';
import { soundManager } from '../sound/SoundManager';
import { stageFx } from '../components/stageFx';
import { normalizeName } from '../engine/core';
import type { Player } from './Game';
import { UiIcon } from '../components/Icons';

export function RegisterScreen({ initial, busy, error, onBack, onSubmit }: {
  initial: Player | null; busy: boolean; error: string | null; onBack: () => void; onSubmit: (p: Player) => void;
}) {
  const { departments, settings } = useData();
  const visible = departments.filter((d) => !d.hidden);
  const [name, setName] = useState(initial?.name ?? '');
  const [dept, setDept] = useState(initial?.departmentId ?? '');
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState('');
  const [touched, setTouched] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    stageFx.setMood('intro');
    setTimeout(() => nameRef.current?.focus(), 400);
    // idle: return to attract after 90s without typing
    let t = setTimeout(onBack, 90000);
    const reset = () => { clearTimeout(t); t = setTimeout(onBack, 90000); };
    addEventListener('pointerdown', reset); addEventListener('keydown', reset);
    return () => { clearTimeout(t); removeEventListener('pointerdown', reset); removeEventListener('keydown', reset); };
  }, [onBack]);

  const filtered = useMemo(() => visible.filter((d) => d.name.includes(filter.trim())), [visible, filter]);
  const deptName = visible.find((d) => d.id === dept)?.name;
  const nameOk = normalizeName(name).length >= 2;
  const ok = nameOk && !!deptName;

  const submit = (e?: React.FormEvent) => {
    e?.preventDefault();
    setTouched(true);
    if (!ok || busy) return;
    soundManager.unlock();
    soundManager.play('start');
    onSubmit({ name: normalizeName(name), departmentId: dept });
  };

  return (
    <div className="register">
      <header className="register__top">
        <button className="link-btn" onClick={onBack}>→ חזרה</button>
        <GameLogo size="sm" />
        <ClalitLogo height={32} />
      </header>
      <motion.form className="register__card" onSubmit={submit} initial={{ y: 40, opacity: 0, rotateX: 18 }} animate={{ y: 0, opacity: 1, rotateX: 0 }} transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}>
        <h1 className="register__title">אז מי הולך לכבוש את המיליון?</h1>

        <label className="field">
          <span className="field__label">שם מלא</span>
          <input
            id="player-name" ref={nameRef} className="field__input" value={name} maxLength={40} autoComplete="off"
            placeholder="איך קוראים לך?" onChange={(e) => { setName(e.target.value); soundManager.play('type'); }}
            aria-invalid={touched && !nameOk}
          />
          {touched && !nameOk && <span className="field__err">נא להזין שם (לפחות 2 תווים)</span>}
        </label>

        <div className="field">
          <span className="field__label" id="dept-label">המחלקה שלך</span>
          <button type="button" className={`field__input select ${deptName ? '' : 'is-empty'}`} aria-haspopup="listbox" aria-expanded={open} aria-labelledby="dept-label"
            onClick={() => { setOpen((o) => !o); soundManager.play('click'); }}>
            <span>{deptName ?? 'בחירה מתוך הרשימה'}</span>
            <span className="select__chev" aria-hidden="true">▾</span>
          </button>
          {open && (
            <div className="dept-panel">
              {visible.length > 8 && (
                <input id="dept-filter" className="dept-panel__search" placeholder="חיפוש מחלקה…" value={filter} onChange={(e) => setFilter(e.target.value)} autoFocus />
              )}
              <ul role="listbox" aria-labelledby="dept-label">
                {filtered.map((d) => (
                  <li key={d.id}>
                    <button type="button" role="option" aria-selected={d.id === dept} className={d.id === dept ? 'is-sel' : ''}
                      onClick={() => { setDept(d.id); setOpen(false); setFilter(''); soundManager.play('click'); }}>
                      {d.name}
                    </button>
                  </li>
                ))}
                {!filtered.length && <li className="dept-panel__empty">לא נמצאה מחלקה</li>}
              </ul>
            </div>
          )}
          {touched && !deptName && <span className="field__err">נא לבחור מחלקה</span>}
        </div>

        <p className="register__note"><UiIcon name="trophy" size={16} /> השם, המחלקה והתוצאה עשויים להופיע בלוח המובילים של הכנס.</p>
        {!settings.gameOpen && <div className="form-error">{settings.closedMessage}</div>}
        {error && <div className="form-error" role="alert">{error}</div>}

        <button type="submit" className="cta cta--md" disabled={busy || !settings.gameOpen}>
          <span className="cta__glow" aria-hidden="true" />
          <span className="cta__label">{busy ? 'מכינים את האולפן…' : 'קדימה, למיליון!'}</span>
        </button>
      </motion.form>
    </div>
  );
}
