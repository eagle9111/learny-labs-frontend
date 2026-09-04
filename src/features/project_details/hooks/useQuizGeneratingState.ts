import { useState, useEffect, useMemo } from 'react';
import { QuizGeneratingStage } from '@/core/interfaces/quiz.interface';

export interface QuizGeneratingStateInfo {
  stage: QuizGeneratingStage;
  stageIndex: number;
  loaderText: string;
  badgeText: string;
  subText: string;
  progressClassKey: 'progressBarStage1' | 'progressBarStage2' | 'progressBarStage3' | 'progressBarStage4';
}

const parseUtcDateMs = (createdAtStr?: string): number => {
  if (!createdAtStr) return Date.now();
  const hasTimezone = createdAtStr.endsWith('Z') || /[+-]\d{2}:\d{2}$/.test(createdAtStr);
  const normalized = hasTimezone ? createdAtStr : `${createdAtStr}Z`;
  const parsed = new Date(normalized).getTime();
  return isNaN(parsed) ? Date.now() : parsed;
};

const getElapsed = (createdAtStr?: string): number => {
  if (!createdAtStr) return 0;
  const createdMs = parseUtcDateMs(createdAtStr);
  const diff = Math.floor((Date.now() - createdMs) / 1000);
  if (diff < 0 || diff > 3600) return 0;
  return diff;
};

/**
 * Custom hook to manage realistic, single-message loading states during quiz generation.
 * Accurately parses UTC timestamps and smoothly transitions based on actual question count.
 */
export const useQuizGeneratingState = (
  isGenerating: boolean,
  createdAt?: string,
  maxQuestions: number = 10
): QuizGeneratingStateInfo => {
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(() => {
    if (!isGenerating || !createdAt) return 0;
    return getElapsed(createdAt);
  });

  useEffect(() => {
    if (!isGenerating) {
      setElapsedSeconds(0);
      return;
    }

    if (createdAt) {
      setElapsedSeconds(getElapsed(createdAt));
    }

    const timer = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);

    return () => {
      clearInterval(timer);
    };
  }, [isGenerating, createdAt]);

  const stateInfo = useMemo<QuizGeneratingStateInfo>(() => {
    const mq = Math.max(10, Math.min(200, maxQuestions || 10));

    // Dynamic scaled duration based on question count:
    // 10 questions -> ~12s
    // 50 questions -> ~20s
    // 100 questions -> ~30s
    // 150 questions -> ~38s
    // 200 questions -> ~48s
    const scaledDuration = Math.round(12 + ((mq - 10) / 190) * 36);

    const t1 = Math.max(3, Math.round(scaledDuration * 0.25));
    const t2 = Math.max(t1 + 3, Math.round(scaledDuration * 0.55));
    const t3 = Math.max(t2 + 3, Math.round(scaledDuration * 0.82));

    if (elapsedSeconds < t1) {
      return {
        stage: QuizGeneratingStage.GENERATING,
        stageIndex: 1,
        loaderText: 'Generating questions...',
        badgeText: 'Generating...',
        subText: '',
        progressClassKey: 'progressBarStage1',
      };
    }

    if (elapsedSeconds < t2) {
      return {
        stage: QuizGeneratingStage.HERE_WE_GO,
        stageIndex: 2,
        loaderText: 'Drafting options & answers...',
        badgeText: 'Drafting...',
        subText: '',
        progressClassKey: 'progressBarStage2',
      };
    }

    if (elapsedSeconds < t3) {
      return {
        stage: QuizGeneratingStage.LITTLE_REMAIN,
        stageIndex: 3,
        loaderText: 'Reviewing explanations...',
        badgeText: 'Reviewing...',
        subText: '',
        progressClassKey: 'progressBarStage3',
      };
    }

    return {
      stage: QuizGeneratingStage.ALMOST_READY,
      stageIndex: 4,
      loaderText: 'Almost ready...',
      badgeText: 'Almost ready...',
      subText: '',
      progressClassKey: 'progressBarStage4',
    };
  }, [elapsedSeconds, maxQuestions]);

  return stateInfo;
};
