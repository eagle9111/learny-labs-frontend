'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { screenRecorderService } from '../services/screen_recorder.service';

export const useScreenRecorder = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const startTimer = useCallback(() => {
    setRecordingSeconds(0);
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setRecordingSeconds((prev) => prev + 1);
    }, 1000);
  }, []);

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const toggleRecording = useCallback(async () => {
    if (!screenRecorderService.isSupported()) {
      if (typeof window !== 'undefined') {
        alert('Media recording is not supported on this browser.');
      }
      return;
    }

    const isMobile = typeof navigator !== 'undefined' && /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    if (isMobile) {
      if (typeof window !== 'undefined') {
        alert('Screen recording from the browser is only supported on desktops.\nFor your phone, please use your device\'s built-in manual screen recorder.');
      }
      return;
    }

    if (isRecording) {
      screenRecorderService.stopRecording();
      setIsRecording(false);
      stopTimer();
    } else {
      const success = await screenRecorderService.startRecording(() => {
        setIsRecording(false);
        stopTimer();
      });
      if (success) {
        setIsRecording(true);
        startTimer();
      }
    }
  }, [isRecording, startTimer, stopTimer]);

  useEffect(() => {
    return () => {
      stopTimer();
      if (screenRecorderService.getIsRecording()) {
        screenRecorderService.stopRecording();
      }
    };
  }, [stopTimer]);

  const formatRecordingTime = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return {
    isRecording,
    recordingSeconds,
    recordingTimeDisplay: formatRecordingTime(recordingSeconds),
    isSupported: screenRecorderService.isSupported(),
    toggleRecording
  };
};
