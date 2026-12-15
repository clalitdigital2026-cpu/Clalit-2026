import { ReactNode, useState } from 'react';
import { media } from '../data/media';

/**
 * Shows the original product picture when it exists in src/assets/products,
 * otherwise a technical illustration with a discreet "original image" tag.
 */
export function SmartImage({
  mediaKey,
  alt,
  fallback,
  className = '',
  fit = 'cover',
  tag = true,
}: {
  mediaKey: string;
  alt: string;
  fallback: ReactNode;
  className?: string;
  fit?: 'cover' | 'contain';
  tag?: boolean;
}) {
  const src = media(mediaKey);
  const [broken, setBroken] = useState(false);
  if (src && !broken) {
    return (
      <div className={`smart-img ${className}`}>
        <img src={src} alt={alt} style={{ objectFit: fit }} onError={() => setBroken(true)} draggable={false} />
      </div>
    );
  }
  return (
    <div className={`smart-img smart-img-fallback ${className}`} role="img" aria-label={alt}>
      {fallback}
      {tag && <span className="img-tag">המחשה · תמונת המוצר המקורית תשולב כאן</span>}
    </div>
  );
}
