import { CSSProperties, forwardRef, useRef } from 'react';
import { motion } from 'framer-motion';
import type { Product } from '../data/products';
import { renderVisual } from '../visuals/registry';
import { IconArrowNext } from './Icons';

interface Props {
  product: Product;
  index: number;
  spotlight: boolean;
  onOpen: (index: number) => void;
}

export const initials = (n: string) =>
  n
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('');

export const archList = (a?: string | string[]): string[] => (a ? (Array.isArray(a) ? a : [a]) : []);
export const archNames = (a: string[]): string => (a.length > 1 ? `${a.slice(0, -1).join(', ')} ו${a[a.length - 1]}` : a[0]);

/** Bento card with pointer-following light, 3D tilt and a unique live visual. */
export const ProductCard = forwardRef<HTMLButtonElement, Props>(function ProductCard({ product, index, spotlight, onOpen }, ref) {
  const inner = useRef<HTMLDivElement>(null);
  const arch = archList(product.architect);

  const onMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    const el = inner.current;
    if (!el) return;
    el.style.setProperty('--mx', `${x * 100}%`);
    el.style.setProperty('--my', `${y * 100}%`);
    el.style.setProperty('--rx', `${(0.5 - y) * 7}deg`);
    el.style.setProperty('--ry', `${(x - 0.5) * 9}deg`);
  };
  const onLeave = () => {
    const el = inner.current;
    if (!el) return;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
  };

  const style = {
    gridArea: product.area,
    '--accent': product.accent,
    '--accent2': product.accent2,
  } as CSSProperties;

  return (
    <motion.button
      ref={ref}
      className={`card card-${product.size} ${product.pending ? 'card-pending' : ''} ${spotlight ? 'spotlight' : ''}`}
      style={style}
      onClick={() => onOpen(index)}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      initial={{ opacity: 0, y: 40, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay: 0.25 + index * 0.06, duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
      aria-label={`${product.name}: ${product.tagline}`}
    >
      <div className="card-inner" ref={inner}>
        <div className="card-visual">{renderVisual(product.cardVisual, 'card')}</div>
        <div className="card-shade" />
        <div className="card-light" />
        <span className="card-num num">{String(index + 1).padStart(2, '0')}</span>
        {arch.length > 0 && (
          <span className="card-arch" title={`ארכיטקטורה: ${archNames(arch)}`}>
            <span className="arch-avs">
              {arch.map((a) => (
                <span key={a} className="arch-av">
                  {initials(a)}
                </span>
              ))}
            </span>
            <span>{product.size === 'single' && arch.length > 1 ? arch.map((a) => a.split(' ')[0]).join(' ו') : archNames(arch)}</span>
          </span>
        )}
        <div className="card-text">
          <span className="card-kicker">{product.kicker}</span>
          <span className="card-name" dir="auto">
            {product.name}
          </span>
          {product.size !== 'single' && <span className="card-tagline">{product.tagline}</span>}
        </div>
        <span className="card-cta">
          {product.size === 'feature' && <span className="card-cta-t">לגלות</span>}
          <IconArrowNext />
        </span>
      </div>
    </motion.button>
  );
});
