import { useState, useRef, useCallback, useEffect } from 'react';

export interface Position {
  x: number;
  y: number;
}

export const useCanvasDrag = () => {
  const [itemPositions, setItemPositions] = useState<Record<string, Position>>({});
  const activeDragRef = useRef<{
    id: string;
    element: HTMLElement;
    startX: number;
    startY: number;
    initialX: number;
    initialY: number;
    currentX: number;
    currentY: number;
    rafId: number | null;
  } | null>(null);

  const updatePositionRAF = useCallback(() => {
    const drag = activeDragRef.current;
    if (!drag) return;

    drag.element.style.transform = `translate3d(${drag.currentX}px, ${drag.currentY}px, 0)`;

    drag.rafId = requestAnimationFrame(updatePositionRAF);
  }, []);

  const handlePointerDown = useCallback((e: React.PointerEvent, id: string, targetElement: HTMLElement) => {
    // Only primary mouse button or touch
    if (e.button !== 0) return;

    const currentPos = itemPositions[id] || { x: 0, y: 0 };
    
    // Stop any existing animation frame
    if (activeDragRef.current?.rafId) {
      cancelAnimationFrame(activeDragRef.current.rafId);
    }

    activeDragRef.current = {
      id,
      element: targetElement,
      startX: e.clientX,
      startY: e.clientY,
      initialX: currentPos.x,
      initialY: currentPos.y,
      currentX: currentPos.x,
      currentY: currentPos.y,
      rafId: null
    };

    targetElement.style.zIndex = '99';
    targetElement.classList.add('isDraggingCanvas');

    try {
      (e.target as HTMLElement).setPointerCapture(e.pointerId);
    } catch (err) {
      // Fallback if pointer capture unavailable
    }

    activeDragRef.current.rafId = requestAnimationFrame(updatePositionRAF);
  }, [itemPositions, updatePositionRAF]);

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    const drag = activeDragRef.current;
    if (!drag) return;

    const deltaX = e.clientX - drag.startX;
    const deltaY = e.clientY - drag.startY;

    drag.currentX = drag.initialX + deltaX;
    drag.currentY = drag.initialY + deltaY;
  }, []);

  const handlePointerUp = useCallback((e: React.PointerEvent) => {
    const drag = activeDragRef.current;
    if (!drag) return;

    if (drag.rafId) {
      cancelAnimationFrame(drag.rafId);
    }

    drag.element.style.zIndex = '';
    drag.element.classList.remove('isDraggingCanvas');

    try {
      const target = e.target as HTMLElement;
      if (target && typeof target.hasPointerCapture === 'function' && target.hasPointerCapture(e.pointerId)) {
        target.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore if pointer capture is already released
    }

    const finalPos = { x: drag.currentX, y: drag.currentY };
    const dragId = drag.id;

    activeDragRef.current = null;

    setItemPositions((prev) => ({
      ...prev,
      [dragId]: finalPos
    }));
  }, []);

  const getItemStyle = useCallback((id: string): React.CSSProperties => {
    const pos = itemPositions[id];
    return {
      transform: pos ? `translate3d(${pos.x}px, ${pos.y}px, 0)` : undefined,
      touchAction: 'none',
      willChange: 'transform'
    };
  }, [itemPositions]);

  return {
    itemPositions,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    getItemStyle,
    activeDragId: activeDragRef.current?.id || null
  };
};
