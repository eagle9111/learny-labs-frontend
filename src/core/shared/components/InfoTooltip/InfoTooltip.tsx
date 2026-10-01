'use client';
import React, { useState, useRef, useEffect, useLayoutEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { Info } from 'lucide-react';
import styles from './InfoTooltip.module.css';

interface InfoTooltipProps {
  content: string;
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export const InfoTooltip: React.FC<InfoTooltipProps> = ({ content, children, className, style }) => {
  const [visible, setVisible] = useState(false);
  const [coords, setCoords] = useState<{
    top: number;
    left: number;
    arrowLeft: number;
    placement: 'top' | 'bottom';
  }>({
    top: -9999,
    left: -9999,
    arrowLeft: 16,
    placement: 'top',
  });

  const iconRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  const updatePosition = useCallback(() => {
    if (!iconRef.current || !tooltipRef.current) return;

    const iconRect = iconRef.current.getBoundingClientRect();
    const tooltipRect = tooltipRef.current.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    const PADDING = 12; // Min gap from viewport edges
    const GAP = 8; // Gap between icon and tooltip

    // Horizontal placement: center above icon, then strictly clamp within [PADDING, viewportWidth - PADDING]
    const iconCenterX = iconRect.left + iconRect.width / 2;
    const idealLeft = iconCenterX - tooltipRect.width / 2;
    const maxLeft = Math.max(PADDING, viewportWidth - tooltipRect.width - PADDING);
    const clampedLeft = Math.max(PADDING, Math.min(maxLeft, idealLeft));

    // Arrow position relative to tooltip box (pointing directly to icon center)
    const arrowLeft = Math.max(12, Math.min(tooltipRect.width - 12, iconCenterX - clampedLeft));

    // Vertical placement: prefer top unless not enough space above
    const spaceAbove = iconRect.top;
    const spaceBelow = viewportHeight - iconRect.bottom;
    const fitsAbove = spaceAbove >= tooltipRect.height + GAP;
    const placement: 'top' | 'bottom' = fitsAbove || spaceAbove > spaceBelow ? 'top' : 'bottom';

    const top = placement === 'top' 
      ? Math.max(PADDING, iconRect.top - tooltipRect.height - GAP)
      : Math.min(viewportHeight - tooltipRect.height - PADDING, iconRect.bottom + GAP);

    setCoords({
      top,
      left: clampedLeft,
      arrowLeft,
      placement,
    });
  }, []);

  const showTooltip = () => {
    if (!content) return;
    setVisible(true);
  };

  const hideTooltip = () => {
    setVisible(false);
  };

  const toggleTooltip = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!content) return;
    setVisible((v) => !v);
  };

  useIsomorphicLayoutEffect(() => {
    if (visible) {
      updatePosition();
    }
  }, [visible, updatePosition]);

  useEffect(() => {
    if (!visible) return;

    const handleScrollOrResize = () => {
      updatePosition();
    };

    const handlePointerDownOutside = (e: PointerEvent) => {
      if (
        iconRef.current &&
        !iconRef.current.contains(e.target as Node) &&
        tooltipRef.current &&
        !tooltipRef.current.contains(e.target as Node)
      ) {
        setVisible(false);
      }
    };

    window.addEventListener('scroll', handleScrollOrResize, true);
    window.addEventListener('resize', handleScrollOrResize);
    document.addEventListener('pointerdown', handlePointerDownOutside);

    return () => {
      window.removeEventListener('scroll', handleScrollOrResize, true);
      window.removeEventListener('resize', handleScrollOrResize);
      document.removeEventListener('pointerdown', handlePointerDownOutside);
    };
  }, [visible, updatePosition]);

  return (
    <div
      ref={iconRef}
      className={className || (children ? undefined : styles.tooltipContainer)}
      style={style}
      onMouseEnter={showTooltip}
      onMouseLeave={hideTooltip}
      onClick={toggleTooltip}
    >
      {children || <Info size={16} className={styles.icon} />}

      {visible && typeof document !== 'undefined' && createPortal(
        <div
          ref={tooltipRef}
          className={`${styles.tooltipContent} ${coords.placement === 'bottom' ? styles.placeBottom : ''}`}
          style={{
            top: `${coords.top}px`,
            left: `${coords.left}px`,
            zIndex: 99999,
            visibility: coords.top === -9999 ? 'hidden' : 'visible',
          }}
        >
          {content}
          <span 
            className={`${styles.arrow} ${coords.placement === 'bottom' ? styles.arrowBottom : ''}`} 
            style={{
              left: `${coords.arrowLeft}px`,
            }}
          />
        </div>,
        document.body
      )}
    </div>
  );
};
