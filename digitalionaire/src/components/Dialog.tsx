import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, type ReactNode } from 'react';

export function ConfirmDialog({ open, title, body, confirm, cancel, onConfirm, onCancel, danger, children }: {
  open: boolean; title: string; body?: ReactNode; confirm: string; cancel: string; onConfirm: () => void; onCancel: () => void; danger?: boolean; children?: ReactNode;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    ref.current?.focus();
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onCancel(); };
    addEventListener('keydown', k);
    return () => removeEventListener('keydown', k);
  }, [open, onCancel]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="dialog-veil" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onCancel}>
          <motion.div
            className="dialog" role="dialog" aria-modal="true" aria-label={title}
            initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2>{title}</h2>
            {body && <div className="dialog__body">{body}</div>}
            {children}
            <div className="dialog__actions">
              <button ref={ref} className={`btn ${danger ? 'btn--danger' : 'btn--primary'}`} onClick={onConfirm}>{confirm}</button>
              <button className="btn btn--ghost" onClick={onCancel}>{cancel}</button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
