'use client';

import { useCallback, useState, useSyncExternalStore, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Play, ChevronRight, X } from 'lucide-react';
import { useNodeModal } from '../ClassroomDisplay/hooks/useNodeModal';
import styles from './MobileSimulationPreview.module.css';

const subscribe = (listener: () => void) => {
  const media = window.matchMedia?.('(max-width: 768px)');
  media?.addEventListener('change', listener);
  return () => media?.removeEventListener('change', listener);
};
const snapshot = () => window.matchMedia?.('(max-width: 768px)').matches ?? false;
const serverSnapshot = () => false;

export const MobileSimulationPreview = ({ title, inline, expanded }: {title: string; inline: ReactNode; expanded: ReactNode}) => {
  const mobile = useSyncExternalStore(subscribe, snapshot, serverSnapshot);
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const { mounted, dialogRef } = useNodeModal(mobile && open, close);
  if (!mobile) return inline;
  return <>
    <button type="button" className={styles.preview} onClick={() => setOpen(true)} aria-haspopup="dialog">
      <span className={styles.icon}><Play size={18} /></span>
      <span className={styles.label}><strong>{title}</strong><span>Preview simulation</span></span>
      <ChevronRight size={18} />
    </button>
    {open && mounted && createPortal(
      <div className={styles.overlay} onClick={close}>
        <div ref={dialogRef} className={styles.sheet} role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} onClick={event => event.stopPropagation()}>
          <div className={styles.handle} aria-hidden="true" />
          <div className={styles.header}><strong>{title}</strong><button type="button" onClick={close} aria-label="Close simulation"><X size={20} /></button></div>
          <div className={styles.content}>{expanded}</div>
        </div>
      </div>, document.body
    )}
  </>;
};
