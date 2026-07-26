import { useState, useEffect, useRef } from 'react';
import { AIState } from '../interfaces/classroom.interface';
import { audioRecorderService } from '../services/audio_recorder.service';
import { audioPlayerService } from '../services/audio_player.service';

export const useSilenceDetector = (
  aiState: AIState,
  timeoutMs: number = 30000,
  onSilenceTimeout: () => void
) => {
  const [isPaused, setIsPaused] = useState(false);
  const lastActivityRef = useRef<number>(Date.now());
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const isUserSpeakingRef = useRef<boolean>(false);
  const isAiSpeakingRef = useRef<boolean>(false);

  useEffect(() => {
    let unsubs: (() => void)[] = [];

    // Track user speaking state
    unsubs.push(
      audioRecorderService.subscribeSpeechState((isSpeaking) => {
        isUserSpeakingRef.current = isSpeaking;
        if (isSpeaking) {
          lastActivityRef.current = Date.now();
        }
      })
    );

    // Track AI speaking state
    unsubs.push(
      audioPlayerService.subscribePlaying((isPlaying) => {
        isAiSpeakingRef.current = isPlaying;
        if (isPlaying) {
          lastActivityRef.current = Date.now();
        }
      })
    );

    // Timer check loop
    intervalRef.current = setInterval(() => {
      if (aiState === AIState.SETUP || isPaused) {
        lastActivityRef.current = Date.now(); // reset if not running
        return;
      }
      
      // If either is actively talking, reset the timer continually
      if (isUserSpeakingRef.current || isAiSpeakingRef.current) {
        lastActivityRef.current = Date.now();
        return;
      }
      
      const now = Date.now();
      if (now - lastActivityRef.current > timeoutMs) {
        setIsPaused(true);
        onSilenceTimeout();
      }
    }, 1000);

    return () => {
      unsubs.forEach((unsub) => unsub());
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [aiState, isPaused, timeoutMs, onSilenceTimeout]);

  const resume = () => {
    setIsPaused(false);
    lastActivityRef.current = Date.now();
  };

  return { isPaused, resume };
};
