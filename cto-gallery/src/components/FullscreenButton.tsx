import { useFullscreen } from '../hooks/useFullscreen';
import { IconCollapse, IconExpand } from './Icons';

export function FullscreenButton({ compact = false }: { compact?: boolean }) {
  const { isFull, toggle } = useFullscreen();
  return (
    <button className={`btn btn-ghost fs-btn ${compact ? 'compact' : ''}`} onClick={toggle} aria-label={isFull ? 'יציאה ממסך מלא' : 'מסך מלא'}>
      {isFull ? <IconCollapse /> : <IconExpand />}
      {!compact && <span>{isFull ? 'יציאה ממסך מלא' : 'מסך מלא'}</span>}
    </button>
  );
}
