import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useData } from '../state';
import { ClalitLogo, GameLogo } from '../components/ui';
import { UiIcon } from '../components/Icons';
import { stageFx, GOLD } from '../components/stageFx';
import { celebrate } from '../components/Celebration';
import { soundManager } from '../sound/SoundManager';
import { formatDuration, formatPoints, rankEntries, type RankedEntry } from '../engine/core';
import type { LeaderboardEntry } from '../engine/types';
import qrPlay from '../assets/qr-play.svg';

const PLAY_URL_LABEL = 'clalitdigital2026-cpu.github.io/Clalit-2026/digitalionaire';

type View = 'players' | 'departments';
const DEPT_PLAYERS = 5; // participants listed under each department card
interface Announcement { kind: 'leader' | 'million'; entry: LeaderboardEntry; id: number }

export function Leaderboard() {
  const { leaderboard, settings, departments } = useData();
  const cfg = settings.leaderboard;
  const ranked = useMemo(() => rankEntries(leaderboard), [leaderboard]);
  const [view, setView] = useState<View>('players');
  const [page, setPage] = useState(0);
  const [paused, setPaused] = useState(false);
  const [search, setSearch] = useState('');
  const [announce, setAnnounce] = useState<Announcement | null>(null);
  const [fresh, setFresh] = useState<Set<string>>(new Set());
  const prev = useRef<Map<string, LeaderboardEntry> | null>(null);
  const prevLeader = useRef<string | null>(null);

  const armed = useRef(false);
  useEffect(() => {
    stageFx.setMood('attract');
    const t = setTimeout(() => { armed.current = true; }, 3000);
    return () => clearTimeout(t);
  }, []);

  // detect changes: new leader, new millionaire, new top-10 entries
  useEffect(() => {
    const map = new Map(leaderboard.map((e) => [e.key, e]));
    const leader = ranked[0]?.key ?? null;
    if (prev.current && armed.current) {
      const newTop = new Set<string>();
      ranked.slice(0, 10).forEach((e) => {
        const p = prev.current!.get(e.key);
        if (!p || p.score !== e.score || p.timeMs !== e.timeMs) newTop.add(e.key);
      });
      if (newTop.size) { setFresh(newTop); setTimeout(() => setFresh(new Set()), 6000); }
      const millionaire = leaderboard.find((e) => e.won && !(prev.current!.get(e.key)?.won));
      if (leader && leader !== prevLeader.current && ranked[0].score > 0) {
        setAnnounce({ kind: 'leader', entry: ranked[0], id: Date.now() });
        soundManager.play('firstPlace');
        celebrate.confetti(1, ['#FFD36B', '#FFFFFF', '#3DFFA2'], { x: 0.5, y: 0.35 });
        stageFx.pulse(GOLD, 0.5, 0.35, 1.4);
      } else if (millionaire) {
        setAnnounce({ kind: 'million', entry: millionaire, id: Date.now() });
        soundManager.play('winFanfare');
        celebrate.rain(4);
      }
    }
    prev.current = map;
    prevLeader.current = leader;
  }, [leaderboard, ranked]);

  useEffect(() => {
    if (!announce) return;
    const t = setTimeout(() => setAnnounce(null), 6500);
    return () => clearTimeout(t);
  }, [announce]);

  const rest = useMemo(() => {
    const r = ranked.slice(3);
    const s = search.trim();
    return s ? ranked.filter((e) => e.name.includes(s) || e.departmentName.includes(s)) : r;
  }, [ranked, search]);
  const pageSize = Math.max(5, cfg.pageSize || 10);
  const pages = Math.max(1, Math.ceil(rest.length / pageSize));

  const deptRows = useMemo(() => {
    const groups = new Map<string, RankedEntry[]>();
    ranked.forEach((e) => { const g = groups.get(e.departmentId) ?? []; g.push(e); groups.set(e.departmentId, g); });
    return Array.from(groups.entries())
      .map(([id, list]) => ({
        id,
        name: departments.find((d) => d.id === id)?.name ?? list[0].departmentName,
        players: list.length,
        avg: Math.round(list.reduce((n, e) => n + e.score, 0) / list.length),
        millionaires: list.filter((e) => e.won).length,
        top: list[0],
        list,
      }))
      .sort((a, b) => b.avg - a.avg || b.players - a.players);
  }, [ranked, departments]); // every department with at least one player is shown

  const deptPageSize = 10; // department cards: 5 x 2 on the big screen
  const deptPages = Math.max(1, Math.ceil(deptRows.length / deptPageSize));
  const [deptPage, setDeptPage] = useState(0);
  const rotate = cfg.showDepartments && cfg.autoScroll;

  // Auto-rotation as an explicit cycle: player pages → department pages → back to players.
  // Each step is a single timeout computed from the current state (no state changes inside updaters).
  useEffect(() => {
    if (paused || search) return;
    const n = view === 'players' ? pages : deptPages;
    const ms = Math.max(6, cfg.rotateSeconds / n) * 1000;
    const t = window.setTimeout(() => {
      if (view === 'players') {
        if (page + 1 < pages) setPage(page + 1);
        else if (rotate && deptRows.length) { setView('departments'); setDeptPage(0); }
        else setPage(0);
      } else if (deptPage + 1 < deptPages) {
        setDeptPage(deptPage + 1);
      } else if (rotate) {
        setView('players'); setPage(0);
      } else {
        setDeptPage(0);
      }
    }, ms);
    return () => clearTimeout(t);
  }, [view, page, deptPage, pages, deptPages, paused, search, rotate, cfg.rotateSeconds, deptRows.length]);

  useEffect(() => { if (page >= pages) setPage(0); }, [page, pages]);
  useEffect(() => { if (deptPage >= deptPages) setDeptPage(0); }, [deptPage, deptPages]);

  const top3 = ranked.slice(0, 3);
  // ⚡ fastest player: lowest average time per correct answer, among players with at least 5 correct answers
  const fastestKey = useMemo(() => {
    let best: RankedEntry | null = null;
    for (const e of ranked) {
      if (e.correctCount < 5 || !(e.timeMs > 0)) continue;
      if (!best || e.timeMs / e.correctCount < best.timeMs / best.correctCount) best = e;
    }
    return best?.key ?? null;
  }, [ranked]);
  const fastTag = (e: RankedEntry) => (e.key === fastestKey ? <span className="fast-tag" title="הממוצע הכי מהיר לתשובה">⚡ הכי מהיר</span> : null);
  const visibleRows = search ? rest : rest.slice(page * pageSize, page * pageSize + pageSize);

  return (
    <div className="board">
      <header className="board__head">
        <ClalitLogo height={40} />
        <div className="board__titles">
          <h1>הדיגיטליונרים של כללית</h1>
          <p>{view === 'players' ? 'מי יכבוש את פסגת הדיגיטל?' : 'איזו מחלקה הכי דיגיטלית בחטיבה?'}</p>
        </div>
        <div className="board__live"><span className="live-dot" /> מתעדכן בזמן אמת · {ranked.length} משתתפים</div>
      </header>

      <div className="board__tools">
        {cfg.showDepartments && (
          <div className="seg-tabs" role="tablist">
            <button role="tab" aria-selected={view === 'players'} className={view === 'players' ? 'is-on' : ''} onClick={() => setView('players')}>משתתפים</button>
            <button role="tab" aria-selected={view === 'departments'} className={view === 'departments' ? 'is-on' : ''} onClick={() => setView('departments')}>מחלקות</button>
          </div>
        )}
        <label className="board__search">
          <UiIcon name="search" size={18} />
          <input id="board-search" placeholder="חיפוש משתתף או מחלקה" value={search} onChange={(e) => { setSearch(e.target.value); setView('players'); }} />
        </label>
        <button className="corner-btn" onClick={() => setPaused((p) => !p)} aria-label={paused ? 'המשך גלילה אוטומטית' : 'עצירת גלילה אוטומטית'}>
          <UiIcon name={paused ? 'play' : 'pause'} size={16} /> {paused ? 'המשך גלילה' : 'עצירת גלילה'}
        </button>
        <a className="corner-btn" href={location.pathname.endsWith('/leaderboard') ? location.pathname.replace(/\/leaderboard$/, '/') : '#'}>← למשחק</a>
      </div>

      {view === 'players' ? (
        <LayoutGroup>
          {!search && (
            <div className="podium">
              {[1, 0, 2].map((pos) => {
                const e = top3[pos];
                return (
                  <motion.div key={pos} layout className={`podium__spot podium__spot--${pos + 1} ${e && fresh.has(e.key) ? 'is-fresh' : ''}`}
                    initial={{ opacity: 0, y: 60 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 * pos, type: 'spring', stiffness: 160, damping: 18 }}>
                    {e ? (
                      <>
                        <div className="podium__medal">{e.rank}</div>
                        <div className="podium__name">{e.name}{e.won && <span className="crown" title="דיגיטליונר"> ★</span>}</div>
                        <div className="podium__dept">{e.departmentName}</div>
                        <div className="podium__score tabular">{formatPoints(e.score)}</div>
                        <div className="podium__time tabular">⏱ {formatDuration(e.timeMs)}{fastTag(e)}</div>
                        <div className="podium__meta">{e.correctCount}/{e.totalQuestions} נכונות</div>
                      </>
                    ) : <div className="podium__empty">המקום הזה מחכה לך</div>}
                    <div className="podium__base"><span>{pos + 1}</span></div>
                  </motion.div>
                );
              })}
            </div>
          )}
          <div className="board-table" role="table" aria-label="דירוג המשתתפים">
            <div className="board-row board-row--head" role="row">
              <span>מקום</span><span>שם</span><span>מחלקה</span><span>ניקוד</span><span>נכונות</span><span>זמן מענה</span>
            </div>
            <AnimatePresence mode="popLayout">
              {visibleRows.map((e) => (
                <motion.div layout key={e.key} role="row" className={`board-row ${fresh.has(e.key) ? 'is-fresh' : ''} ${e.won ? 'is-million' : ''}`}
                  initial={{ opacity: 0, x: -40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 40 }} transition={{ type: 'spring', stiffness: 200, damping: 24 }}>
                  <span className="board-row__rank tabular">{e.rank}</span>
                  <span className="board-row__name">{e.name}{fastTag(e)}</span>
                  <span className="board-row__dept">{e.departmentName}</span>
                  <span className="board-row__score tabular">{formatPoints(e.score)}</span>
                  <span className="tabular">{e.correctCount}/{e.totalQuestions}</span>
                  <span className="board-row__time tabular">⏱ {formatDuration(e.timeMs)}</span>
                </motion.div>
              ))}
            </AnimatePresence>
            {!visibleRows.length && <div className="board-empty">{search ? 'לא נמצאו משתתפים' : ranked.length ? '' : 'עוד אין תוצאות – מי יהיה הראשון?'}</div>}
          </div>
          {!search && pages > 1 && (
            <div className="board-pages">{Array.from({ length: pages }, (_, i) => <button key={i} className={i === page ? 'is-on' : ''} onClick={() => setPage(i)} aria-label={`עמוד ${i + 1}`} />)}</div>
          )}
        </LayoutGroup>
      ) : (
        <div className="dept-grid-wrap">
          <div className="dept-grid" aria-label="דירוג המחלקות">
            {deptRows.slice(deptPage * deptPageSize, deptPage * deptPageSize + deptPageSize).map((d, j) => {
              const i = deptPage * deptPageSize + j;
              const shown = d.list.slice(0, DEPT_PLAYERS);
              return (
                <motion.section layout key={d.id} className={`dept-card ${i < 3 ? `dept-card--${i + 1}` : ''}`}
                  initial={{ opacity: 0, y: 30, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay: j * 0.06, type: 'spring', stiffness: 180, damping: 20 }}>
                  <header className="dept-card__head">
                    <span className="dept-card__rank tabular">{i + 1}</span>
                    <h3 className="dept-card__name">{d.name}</h3>
                  </header>
                  <div className="dept-card__avg tabular">{formatPoints(d.avg)}</div>
                  <div className="dept-card__label">ניקוד ממוצע</div>
                  <div className="dept-card__stats">
                    <span>{d.players === 1 ? <>משתתף <b>אחד</b></> : <><b className="tabular">{d.players}</b> משתתפים</>}</span>
                    {d.millionaires > 0 && <span className="dept-card__mil">★ <b className="tabular">{d.millionaires}</b></span>}
                  </div>
                  <ol className="dept-card__players">
                    {shown.map((e) => (
                      <li key={e.key} className={fresh.has(e.key) ? 'is-fresh' : ''}>
                        <span className="dept-card__pname">{e.name}{e.won && <span className="crown"> ★</span>}</span>
                        <span className="dept-card__pscore tabular">{formatPoints(e.score)}</span>
                      </li>
                    ))}
                  </ol>
                  {d.list.length > shown.length && <div className="dept-card__more">{d.list.length - shown.length === 1 ? 'ועוד משתתף אחד' : `ועוד ${d.list.length - shown.length} משתתפים`}</div>}
                </motion.section>
              );
            })}
          </div>
          {deptPages > 1 && (
            <div className="board-pages">{Array.from({ length: deptPages }, (_, k) => <button key={k} className={k === deptPage ? 'is-on' : ''} onClick={() => setDeptPage(k)} aria-label={`עמוד ${k + 1}`} />)}</div>
          )}
          {!deptRows.length && <div className="board-empty">עוד אין תוצאות – איזו מחלקה תהיה הראשונה?</div>}
        </div>
      )}

      <AnimatePresence>
        {announce && (
          <motion.div key={announce.id} className={`announce announce--${announce.kind}`} initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.1 }} transition={{ type: 'spring', stiffness: 200, damping: 16 }}>
            <div className="announce__kicker">{announce.kind === 'leader' ? 'יש לנו מוביל חדש!' : 'יש לנו דיגיטליונר!'}</div>
            <div className="announce__name">{announce.entry.name}</div>
            <div className="announce__dept">{announce.entry.departmentName}</div>
            <div className="announce__score tabular">{formatPoints(announce.entry.score)} נקודות</div>
          </motion.div>
        )}
      </AnimatePresence>
      <aside className="board__qr" aria-label="סרקו כדי לשחק מהנייד">
        <div className="board__qr-kicker">רוצים לנסות?</div>
        <div className="board__qr-title">סרקו ושחקו<br />מהנייד</div>
        <img src={qrPlay} alt={`קוד QR למשחק: ${PLAY_URL_LABEL}`} width={220} height={220} />
        <div className="board__qr-hint">התוצאה שלכם תופיע כאן</div>
      </aside>
      <div className="board__logo"><GameLogo size="sm" /></div>
    </div>
  );
}
