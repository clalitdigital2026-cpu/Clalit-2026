import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { gridAreas, products } from '../data/products';
import { ProductCard } from './ProductCard';
import { FullscreenButton } from './FullscreenButton';
import { IconTap } from './Icons';
import logo from '../assets/brand/cto-logo.webp';
import division from '../assets/brand/division.webp';

interface Props {
  attract: boolean;
  dimmed: boolean;
  hidden: boolean;
  cardRefs: React.MutableRefObject<(HTMLButtonElement | null)[]>;
  onOpen: (index: number) => void;
}

export function Home({ attract, dimmed, hidden, cardRefs, onOpen }: Props) {
  const [spot, setSpot] = useState(-1);

  // attract mode: light the cards one after another
  useEffect(() => {
    if (!attract) {
      setSpot(-1);
      return;
    }
    let i = 0;
    setSpot(0);
    const t = setInterval(() => {
      i = (i + 1) % products.length;
      setSpot(i);
    }, 1500);
    return () => clearInterval(t);
  }, [attract]);

  return (
    <div className={`home ${dimmed ? 'dim' : ''} ${attract ? 'attract' : ''}`} style={{ visibility: hidden ? 'hidden' : undefined }} aria-hidden={dimmed}>
      <header className="home-header">
        <motion.div className="titles" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }}>
          <div className="eyebrow">
            <span className="eyebrow-line" />
            <span dir="ltr">DigiTech27 | CTO Innovation Gallery</span>
          </div>
          <h1>
            גלריית החדשנות של <span className="h1-accent">ה-CTO</span>
          </h1>
          <p className="slogan">הטכנולוגיה שמעצבת את המחר של כללית</p>
        </motion.div>

        <motion.div className="brand" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.1, delay: 0.1 }}>
          <div className="logo-wrap">
            <div className="logo-halo" />
            <img src={logo} alt="CTO" className="logo" draggable={false} />
          </div>
          <FullscreenButton />
        </motion.div>
      </header>

      <main className="bento" style={{ gridTemplateAreas: gridAreas }}>
        {products.map((p, i) => (
          <ProductCard key={p.id} ref={(el) => {
            cardRefs.current[i] = el;
          }} product={p} index={i} spotlight={spot === i} onOpen={onOpen} />
        ))}
      </main>

      <footer className="home-footer">
        <img src={division} alt="חטיבת מערכות מידע ודיגיטל | כללית" className="division" draggable={false} />
        <div className="footer-hint">
          <IconTap /> בחרו מוצר כדי לגלות את הטכנולוגיה
        </div>
        <div className="footer-meta" dir="ltr">
          {products.length} PRODUCTS · 2027
        </div>
      </footer>

      <AnimatePresence>
        {attract && (
          <motion.div className="attract-cta" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} transition={{ duration: 0.6 }}>
            <span className="attract-pulse">
              <IconTap />
            </span>
            <div>
              <b>גלו את החדשנות של ה-CTO</b>
              <span>געו בכל מוצר כדי להתחיל</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
