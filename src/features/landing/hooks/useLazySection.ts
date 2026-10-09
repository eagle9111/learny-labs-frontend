'use client';

import { useEffect, useRef, useState } from 'react';

export function useLazySection(rootMargin = '700px') {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [shouldRender, setShouldRender] = useState(false);

  useEffect(() => {
    const element = sectionRef.current;
    if (!element || shouldRender) return;

    if (!('IntersectionObserver' in window)) {
      const fallbackTimer = globalThis.setTimeout(() => setShouldRender(true), 0);
      return () => globalThis.clearTimeout(fallbackTimer);
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setShouldRender(true);
        observer.disconnect();
      },
      { rootMargin }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [rootMargin, shouldRender]);

  return { sectionRef, shouldRender };
}
