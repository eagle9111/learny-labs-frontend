import { describe, expect, it } from 'vitest';
import { isLearningCardType, parseLearningCard } from '../learning-card.service';
import { DEMO_LESSONS } from '@/features/landing/constants/lesson-demo.constants';
describe('learning cards shared by marketing and classroom', () => {
  it('accepts every authored demo step as a classroom card', () => {
    for (const lesson of DEMO_LESSONS) {
      expect(isLearningCardType(lesson.type)).toBe(true);
      expect(lesson.steps.length * 8).toBeGreaterThanOrEqual(20);
      expect(lesson.steps.length * 8).toBeLessThanOrEqual(40);
      for (const step of lesson.steps) expect(parseLearningCard(JSON.stringify(step.board))).toEqual(step.board);
    }
  });
  it('rejects malformed model responses instead of crashing the renderer', () => {
    for (const value of ['{', 'null', '[]', '{"title":12,"entries":[]}', '{"title":"Test","entries":[{"label":"Hola","detail":2}]}', '{"title":"Test","entries":[]}']) expect(parseLearningCard(value)).toBeNull();
  });
  it('keeps non-Latin content intact', () => {
    const data = { title: 'مرحبا', entries: [{ label: 'صباح الخير', detail: 'Good morning' }] };
    expect(parseLearningCard(JSON.stringify(data))).toEqual(data);
  });
});
