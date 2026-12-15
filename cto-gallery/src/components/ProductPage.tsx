import { CSSProperties } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { products } from '../data/products';
import { renderVisual } from '../visuals/registry';
import { FullscreenButton } from './FullscreenButton';
import { IconArrowNext, IconArrowPrev, IconGrid } from './Icons';
import logo from '../assets/brand/cto-logo.webp';

interface Props {
  index: number;
  chapter: number;
  dir: number;
  first: boolean;
  onChapter: (c: number) => void;
  onNext: () => void;
  onPrev: () => void;
  onProduct: (delta: number) => void;
  onHome: () => void;
}

const EASE = [0.2, 0.8, 0.2, 1] as const;

export function ProductPage({ index, chapter, dir, first, onChapter, onNext, onPrev, onProduct, onHome }: Props) {
  const p = products[index];
  const ch = p.chapters[chapter];
  const total = products.length;
  const prevP = products[(index - 1 + total) % total];
  const nextP = products[(index + 1) % total];
  const isLastChapter = chapter === p.chapters.length - 1;
  const d0 = first ? 0.35 : 0;
  const wide = ch.layout === 'wide';

  const style = { '--accent': p.accent, '--accent2': p.accent2 } as CSSProperties;

  return (
    <div className="page" style={style}>
      <div className="page-glow" />

      {/* ---------- top bar ---------- */}
      <motion.div className="page-top" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: d0, duration: 0.5 }}>
        <button className="btn btn-ghost" onClick={onHome}>
          <IconGrid /> <span>חזרה לגלריה</span>
        </button>

        <nav className="chapters" aria-label="פרקים">
          {p.chapters.map((c, i) => (
            <button key={c.id} className={`chapter-tab ${i === chapter ? 'active' : ''} ${i < chapter ? 'done' : ''}`} onClick={() => onChapter(i)}>
              <span className="chapter-idx num">{String(i + 1).padStart(2, '0')}</span>
              <span>{c.label}</span>
              <span className="chapter-bar">{i === chapter && <motion.span layoutId="chapter-fill" className="chapter-fill" />}</span>
            </button>
          ))}
        </nav>

        <div className="page-top-left">
          <div className="counter num" dir="ltr">
            <b>{String(index + 1).padStart(2, '0')}</b>
            <span>/ {total}</span>
          </div>
          <img src={logo} alt="CTO" className="mini-logo" draggable={false} />
          <FullscreenButton compact />
        </div>
      </motion.div>

      {/* ---------- body ---------- */}
      <div className="page-body">
        <AnimatePresence mode="wait" custom={dir}>
          <motion.div
            key={`${p.id}-${ch.id}`}
            className={`chapter ${wide ? 'chapter-wide' : 'chapter-split'}`}
            custom={dir}
            initial={{ opacity: 0, x: -60 * dir, filter: 'blur(8px)' }}
            animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, x: 60 * dir, filter: 'blur(8px)' }}
            transition={{ duration: 0.45, ease: EASE, delay: d0 }}
          >
            <div className="copy">
              <div className="copy-kicker">
                <span className="kicker-dot" />
                {p.kicker}
              </div>
              <h1 className="product-name" dir="auto">
                {p.name}
              </h1>
              <h2 className="chapter-title">{ch.title}</h2>
              {ch.body && <p className="chapter-body">{ch.body}</p>}
              {ch.points && ch.points.length > 0 && (
                <ul className="points">
                  {ch.points.map((pt, i) => (
                    <motion.li key={pt} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: d0 + 0.25 + i * 0.08 }}>
                      <span className="point-mark" />
                      <span dir="auto">{pt}</span>
                    </motion.li>
                  ))}
                </ul>
              )}
            </div>
            <motion.div className="stage-visual" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: d0 + 0.1, duration: 0.6, ease: EASE }}>
              <div className="stage-visual-inner">{renderVisual(ch.visual, 'hero', ch)}</div>
              {ch.note && <div className="visual-note">{ch.note}</div>}
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* ---------- bottom bar ---------- */}
      <motion.div className="page-bottom" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: d0 + 0.1, duration: 0.5 }}>
        <button className="btn btn-ghost prod-nav" onClick={() => onProduct(-1)}>
          <IconArrowPrev />
          <span>
            <small>המוצר הקודם</small>
            <b dir="auto">{prevP.name}</b>
          </span>
        </button>

        <div className="story-nav" style={p.chapters.length === 1 ? { visibility: 'hidden' } : undefined}>
          <button className="btn btn-round" onClick={onPrev} aria-label="הקודם">
            <IconArrowPrev />
          </button>
          <div className="dots">
            {p.chapters.map((c, i) => (
              <button key={c.id} className={`dot ${i === chapter ? 'active' : ''} ${i < chapter ? 'done' : ''}`} onClick={() => onChapter(i)} aria-label={c.label} />
            ))}
          </div>
          {!isLastChapter && (
            <button className="btn btn-primary" onClick={onNext}>
              <span>{`המשך: ${p.chapters[chapter + 1].label}`}</span>
              <IconArrowNext />
            </button>
          )}
        </div>

        <button className={`btn prod-nav prod-nav-next ${isLastChapter ? 'btn-primary' : 'btn-ghost'}`} onClick={() => onProduct(1)}>
          <span>
            <small>המוצר הבא</small>
            <b dir="auto">{nextP.name}</b>
          </span>
          <IconArrowNext />
        </button>
      </motion.div>
    </div>
  );
}
