import { useState, useEffect, useRef, useCallback } from 'react';

export const useInteractiveFeaturesScroll = () => {
  // scrollProgress goes from 0.0 to 1.0 representing the progress through the sticky track
  const [scrollProgress, setScrollProgress] = useState(0);

  const targetProgressRef = useRef<number>(0);
  const currentProgressRef = useRef<number>(0);
  const animFrameRef = useRef<number | null>(null);

  // We need a ref to the container to calculate its offset
  const trackRef = useRef<HTMLDivElement | null>(null);

  // 60 FPS Loop for Smooth Lerp
  useEffect(() => {
    const updateMotion = () => {
      const targetP = targetProgressRef.current;
      const currentP = currentProgressRef.current;
      
      // Lerp for smooth momentum
      currentProgressRef.current += (targetP - currentP) * 0.08;
      
      // Update state if there's a meaningful change
      if (Math.abs(currentProgressRef.current - scrollProgress) > 0.001) {
         setScrollProgress(currentProgressRef.current);
      }

      animFrameRef.current = requestAnimationFrame(updateMotion);
    };

    animFrameRef.current = requestAnimationFrame(updateMotion);
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [scrollProgress]);

  const handleScroll = useCallback(() => {
    if (!trackRef.current) return;
    
    // We get the bounding rect of the track
    const rect = trackRef.current.getBoundingClientRect();
    
    // rect.top is the distance from the top of the viewport to the top of the track.
    // When rect.top <= 0, it means the track has hit the top of the screen (it is sticking).
    // The track is sticking until rect.bottom reaches window.innerHeight.
    
    const viewportHeight = window.innerHeight;
    const trackHeight = rect.height;
    
    // The total distance we can scroll while sticking is (trackHeight - viewportHeight)
    const totalScrollableDistance = trackHeight - viewportHeight;
    
    // How far we have scrolled PAST the top of the track
    const scrolledPastTop = -rect.top;
    
    let progress = 0;
    
    if (scrolledPastTop > 0) {
      progress = scrolledPastTop / totalScrollableDistance;
    }
    
    // Clamp between 0 and 1
    progress = Math.max(0, Math.min(1, progress));
    
    targetProgressRef.current = progress;
  }, []);

  useEffect(() => {
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll);
    handleScroll();
    
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, [handleScroll]);

  return { scrollProgress, trackRef };
};
