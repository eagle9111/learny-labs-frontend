import { describe, it, expect } from 'vitest';
import { formatThinkingStepLabel } from '../thinking_label.helper';

describe('formatThinkingStepLabel', () => {
  it('returns default English label when empty or null in English session', () => {
    expect(formatThinkingStepLabel(null, 'en-US')).toBe('Planning the next response...');
    expect(formatThinkingStepLabel('', 'en-US')).toBe('Planning the next response...');
  });

  it('returns default Arabic label when empty or null in Arabic session', () => {
    expect(formatThinkingStepLabel(null, 'ar-SA')).toBe('جاري التفكير والتخطيط للإجابة...');
    expect(formatThinkingStepLabel('', 'ar-EG')).toBe('جاري التفكير والتخطيط للإجابة...');
  });

  it('localizes pipeline steps to Arabic when session is Arabic', () => {
    expect(formatThinkingStepLabel('Planning the next response...', 'ar-SA')).toBe('جاري التفكير والتخطيط للإجابة...');
    expect(formatThinkingStepLabel('Preparing interactive simulation...', 'ar-SA')).toBe('جاري بناء المحاكاة التفاعلية...');
    expect(formatThinkingStepLabel('Clearing blackboard...', 'ar-SA')).toBe('جاري تنظيم وتحديث السبورة...');
    expect(formatThinkingStepLabel('Checking the calculation for accuracy...', 'ar-SA')).toBe('التحقق من صحة العملية الحسابية...');
  });

  it('preserves existing Arabic labels intact', () => {
    expect(formatThinkingStepLabel('جاري إعداد الدرس...', 'ar-SA')).toBe('جاري إعداد الدرس...');
  });

  it('strips raw Thinking: prefix in English sessions', () => {
    expect(formatThinkingStepLabel('Thinking: analyzing context now...', 'en-US')).toBe('Planning the next response...');
  });

  it('preserves clean English pipeline labels in English session', () => {
    expect(formatThinkingStepLabel('Preparing interactive simulation...', 'en-US')).toBe('Preparing interactive simulation...');
    expect(formatThinkingStepLabel('Clearing blackboard...', 'en-US')).toBe('Clearing blackboard...');
  });
});
