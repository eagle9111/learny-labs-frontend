import { useRef, useCallback, useEffect } from 'react';

export const useChalkSound = () => {
  const audioCtxRef = useRef<AudioContext | null>(null);
  const noiseBufferRef = useRef<AudioBuffer | null>(null);
  const lastSoundTimeRef = useRef<number>(0);

  const getAudioContext = useCallback(() => {
    if (!audioCtxRef.current) {
      try {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          audioCtxRef.current = ctx;

          const bufferSize = ctx.sampleRate * 0.3;
          const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
          const data = buffer.getChannelData(0);
          for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * 0.12;
          }
          noiseBufferRef.current = buffer;
        }
      } catch {
        // Ignored
      }
    }
    return audioCtxRef.current;
  }, []);

  const playChalkScratch = useCallback(() => {
    const now = Date.now();
    // Throttle sound triggers to 120ms for minimum CPU overhead
    if (now - lastSoundTimeRef.current < 120) return;
    lastSoundTimeRef.current = now;

    const ctx = getAudioContext();
    const buffer = noiseBufferRef.current;
    if (!ctx || !buffer) return;

    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    try {
      const source = ctx.createBufferSource();
      source.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1400 + Math.random() * 600;
      filter.Q.value = 3.0;

      const gain = ctx.createGain();
      const startTime = ctx.currentTime;
      const duration = 0.04 + Math.random() * 0.03;
      gain.gain.setValueAtTime(0.01, startTime);
      gain.gain.exponentialRampToValueAtTime(0.09, startTime + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

      source.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      source.start(startTime);
      source.stop(startTime + duration + 0.01);
    } catch {
      // Ignore
    }
  }, [getAudioContext]);

  return { playChalkScratch };
};
