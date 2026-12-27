import { CSSProperties } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { products } from '../data/products';
import { renderVisual } from '../visuals/registry';
import { FullscreenButton } from './FullscreenButton';
import { IconArrowNext, IconArrowPrev, IconGrid } from './Icons';
import { archList, archNames, initials } from './ProductCard';
import { lite } from '../hooks/device';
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
  const arch = archList(p.architect);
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
            <button
              key={c.id}
              className={`chapter-tab ${i === chapter ? 'active' : ''} ${i < chapter ? 'done' : ''} ${i === chapter + 1 ? 'next-hint' : ''}`}
              onClick={() => onChapter(i)}
            >
              <span className="chapter-idx num">{String(i + 1).padStart(2, '0')}</span>
              <span>{c.label}</span>
              <span className="chapter-bar">{i === chapter && <motion.span layoutId="chapter-fill" className="chapter-fill" />}</span>
            </button>
          ))}
          {!isLastChapter && (
            <button className="btn btn-primary chapter-next" onClick={onNext}>
              <span>המשך</span>
              <IconArrowNext />
            </button>
          )}
        </nav>

        <div className="page-top-left">
          {arch.length > 0 && (
            <div className="page-arch">
              <span className="arch-avs">
                {arch.map((a) => (
                  <span key={a} className="arch-av">
                    {initials(a)}
                  </span>
                ))}
              </span>
              <span className="page-arch-t">
                <small>ארכיטקטורה</small>
                <b>{archNames(arch)}</b>
              </span>
            </div>
          )}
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
            initial={lite ? { opacity: 0 } : { opacity: 0, x: -60 * dir, filter: 'blur(8px)' }}
            animate={lite ? { opacity: 1 } : { opacity: 1, x: 0, filter: 'blur(0px)' }}
            exit={lite ? { opacity: 0 } : { opacity: 0, x: 60 * dir, filter: 'blur(8px)' }}
            transition={{ duration: lite ? 0.25 : 0.45, ease: EASE, delay: d0 }}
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
            <motion.div className="stage-visual" initial={lite ? false : { opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: d0 + 0.1, duration: 0.6, ease: EASE }}>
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
