'use client';
import { ArrowRight, Pause, Play, RotateCcw, SkipBack } from 'lucide-react';
import { LearningCard } from '@/features/classroom/components/LearningCard/LearningCard';
import { DEMO_LESSONS } from '../../constants/lesson-demo.constants';
import { useLessonDemo } from '../../hooks/useLessonDemo';
import styles from './LessonDemo.module.css';
export function LessonDemo({ hero = false }: { hero?: boolean }) {
  const { lesson, lessonIndex, step, playing, completed, rootRef, selectLesson, toggle, replay, back } = useLessonDemo(hero);
  return <div ref={rootRef} className={`${styles.demo} ${hero ? styles.hero : ''}`}>
    {!hero && <div className={styles.topicList} aria-label="Example lesson topics">
      {DEMO_LESSONS.map((item, index) => <button key={item.id} type="button" aria-pressed={index === lessonIndex} onClick={() => selectLesson(index)} className={index === lessonIndex ? styles.selected : ''}>{item.topic}<ArrowRight size={14} /></button>)}
    </div>}
    <div className={styles.window}>
      <div className={styles.windowHeader}><span>Learny Labs / <span className={styles.topic}>{lesson.topic}</span></span><span className={styles.sessionLabel}>Example lesson</span></div>
      <p className={styles.prompt}>{lesson.prompt}</p>
      <div className={styles.board} key={`${lesson.id}-${step}`}><LearningCard type={lesson.type} data={lesson.steps[step].board} /></div>
      <div className={styles.caption} aria-live={playing ? 'off' : 'polite'}>{lesson.steps[step].caption}</div>
      <div className={styles.controls}>
        <div className={styles.controlButtons}>
          <button type="button" onClick={toggle} aria-label={playing ? 'Pause example lesson' : 'Play example lesson'}>{playing ? <Pause size={17} /> : <Play size={17} />}</button>
          <button type="button" onClick={back} disabled={step === 0} aria-label="Previous lesson step"><SkipBack size={17} /></button>
          <button type="button" onClick={replay} aria-label="Replay example lesson"><RotateCcw size={17} /></button>
        </div>
        <div className={styles.progress} aria-label={`Step ${step + 1} of ${lesson.steps.length}`}>{lesson.steps.map((_, index) => <span key={index} className={index <= step ? styles.filled : ''} />)}</div>
        <span className={styles.stepNumber}>{String(step + 1).padStart(2, '0')} / 04</span>
      </div>
      {completed && <p className={styles.finished} role="status">Want to ask your own question? <a href="/login?mode=register">Get started <ArrowRight size={14} /></a></p>}
    </div>
  </div>;
}
