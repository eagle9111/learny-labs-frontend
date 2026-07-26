'use client';
import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Info } from 'lucide-react';
import styles from './InfoTooltip.module.css';

interface InfoTooltipProps {
  content: string;
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

export const InfoTooltip: React.FC<InfoTooltipProps> = ({ content, children, className, style }) => {
  const [visible, setVisible] = useState(false);
  const [pos, setPos] = useState({ 
    top: 0, 
    left: 0, 
    placement: 'top' as 'top' | 'bottom',
    transformX: '-50%',
    align: 'center' as 'center' | 'left' | 'right'
  });
  const iconRef = useRef<HTMLDivElement>(null);

  const showTooltip = () => {
    if (!iconRef.current || !content) return;
    const rect = iconRef.current.getBoundingClientRect();
    const tooltipHeightGuess = 120;
    const spaceAbove = rect.top;
    const placeBottom = spaceAbove < tooltipHeightGuess;

    const windowWidth = typeof window !== 'undefined' ? window.innerWidth : 1200;
    const targetCenter = rect.left + rect.width / 2;
    const tooltipHalfWidth = 160; // half of max-width (320px)

    let align: 'center' | 'left' | 'right' = 'center';
    let leftPos = targetCenter;
    let transformX = '-50%';

    if (targetCenter + tooltipHalfWidth > windowWidth - 16) {
      align = 'right';
      leftPos = Math.min(rect.right, windowWidth - 16);
      transformX = '-100%';
    } else if (targetCenter - tooltipHalfWidth < 16) {
      align = 'left';
      leftPos = Math.max(rect.left, 16);
      transformX = '0%';
    }

    setPos({
      top: placeBottom ? rect.bottom + 8 : rect.top - 8,
      left: leftPos,
      placement: placeBottom ? 'bottom' : 'top',
      transformX,
      align
    });
    setVisible(true);
  };

  const hideTooltip = () => setVisible(false);

  useEffect(() => {
    if (!visible) return;
    const hide = () => setVisible(false);
    window.addEventListener('scroll', hide, true);
    return () => window.removeEventListener('scroll', hide, true);
  }, [visible]);

  return (
    <div
      ref={iconRef}
      className={className || (children ? undefined : styles.tooltipContainer)}
      style={style}
      onMouseEnter={showTooltip}
      onMouseLeave={hideTooltip}
    >
      {children || <Info size={16} className={styles.icon} />}

      {visible && typeof document !== 'undefined' && createPortal(
        <div
          className={`${styles.tooltipContent} ${pos.placement === 'bottom' ? styles.placeBottom : ''}`}
          style={{
            top: pos.top,
            left: pos.left,
            transform: pos.placement === 'bottom' ? `translate(${pos.transformX}, 0)` : `translate(${pos.transformX}, -100%)`,
            zIndex: 99999,
          }}
        >
          {content}
          <span 
            className={`${styles.arrow} ${pos.placement === 'bottom' ? styles.arrowBottom : ''}`} 
            style={
              pos.align === 'right' ? { left: 'auto', right: '16px' } :
              pos.align === 'left' ? { left: '16px' } : undefined
            }
          />
        </div>,
        document.body
      )}
    </div>
  );
};
