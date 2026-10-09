'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { DEMO_LESSONS } from '../constants/lesson-demo.constants';
import { trackLandingEvent } from '../services/landing-analytics.service';
const STEP_MS = 8000;
export function useLessonDemo(autoCycle = false) {
  const [lessonIndex, setLessonIndex] = useState(0);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(autoCycle);
  const [completed, setCompleted] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const lesson = DEMO_LESSONS[lessonIndex];
  const rootRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => { setReducedMotion(media.matches); if (media.matches && autoCycle) setPlaying(false); };
    update(); media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, [autoCycle]);
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(root);
    const onVisibility = () => { if (document.hidden) setVisible(false); else setVisible(root.getBoundingClientRect().bottom > 0 && root.getBoundingClientRect().top < window.innerHeight); };
    document.addEventListener('visibilitychange', onVisibility);
    return () => { observer.disconnect(); document.removeEventListener('visibilitychange', onVisibility); };
  }, []);
  useEffect(() => {
    if (!playing || !visible) return;
    const timer = window.setTimeout(() => {
      if (step < lesson.steps.length - 1) setStep(step + 1);
      else if (autoCycle) { setStep(0); setLessonIndex((lessonIndex + 1) % DEMO_LESSONS.length); }
      else { setPlaying(false); setCompleted(true); trackLandingEvent('try_it_completed', { topic: lesson.id }); }
    }, autoCycle ? 4000 : STEP_MS);
    return () => window.clearTimeout(timer);
  }, [playing, visible, step, lesson, lessonIndex, autoCycle]);
  const selectLesson = useCallback((index: number) => {
    setLessonIndex(index); setStep(0); setCompleted(false); setPlaying(true);
    trackLandingEvent('try_it_prompt_selected', { topic: DEMO_LESSONS[index].id });
  }, []);
  const toggle = () => {
    if (completed) { setStep(0); setCompleted(false); }
    setPlaying(!playing);
    if (!playing) trackLandingEvent(autoCycle ? 'hero_demo_played' : 'try_it_played', { topic: lesson.id });
  };
  const replay = () => { setStep(0); setCompleted(false); setPlaying(true); };
  const back = () => { setStep(Math.max(0, step - 1)); setCompleted(false); setPlaying(false); };
  return { lesson, lessonIndex, step, playing, completed, reducedMotion, rootRef, selectLesson, toggle, replay, back };
}
