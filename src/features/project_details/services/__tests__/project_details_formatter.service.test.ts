import { describe, it, expect } from 'vitest';
import { ProjectDetailsFormatterService } from '../project_details_formatter.service';

describe('ProjectDetailsFormatterService.parseReportList', () => {
  it('does not split compound hyphenated words without spaces', () => {
    const text = 'None explicitly pending; student requested and received a multi-part example to solidify block method application.';
    const result = ProjectDetailsFormatterService.parseReportList(text);
    expect(result).toEqual([
      'None explicitly pending; student requested and received a multi-part example to solidify block method application.',
    ]);
  });

  it('correctly splits comma-separated items with hyphenated words', () => {
    const text = 'Complementary counting, block method for permutations with restrictions, and the distinction between fixed-order and permutable blocks.';
    const result = ProjectDetailsFormatterService.parseReportList(text);
    expect(result).toEqual([
      'Complementary counting',
      'block method for permutations with restrictions',
      'and the distinction between fixed-order and permutable blocks.',
    ]);
    expect(result.length).toBe(3);
  });

  it('splits bullet points on newlines and trims bullet characters', () => {
    const text = '- Topic 1\n- Topic 2\n* Topic 3\n• Topic 4';
    const result = ProjectDetailsFormatterService.parseReportList(text);
    expect(result).toEqual(['Topic 1', 'Topic 2', 'Topic 3', 'Topic 4']);
  });

  it('splits items delimited by dashes with spaces', () => {
    const text = 'Concept A - Concept B - Concept C';
    const result = ProjectDetailsFormatterService.parseReportList(text);
    expect(result).toEqual(['Concept A', 'Concept B', 'Concept C']);
  });

  it('splits numbered lists without breaking version numbers or decimals', () => {
    const text = '1. First topic 2. Second topic with Version 2.0 and Pi 3.1415';
    const result = ProjectDetailsFormatterService.parseReportList(text);
    expect(result).toEqual([
      'First topic',
      'Second topic with Version 2.0 and Pi 3.1415',
    ]);
  });

  it('filters out empty or placeholder strings like "None", "n/a", "null"', () => {
    expect(ProjectDetailsFormatterService.parseReportList('None')).toEqual([]);
    expect(ProjectDetailsFormatterService.parseReportList('none detected.')).toEqual([]);
    expect(ProjectDetailsFormatterService.parseReportList('N/A')).toEqual([]);
    expect(ProjectDetailsFormatterService.parseReportList(undefined)).toEqual([]);
    expect(ProjectDetailsFormatterService.parseReportList('')).toEqual([]);
  });

  it('calculates quiz accuracy percentage safely', () => {
    expect(ProjectDetailsFormatterService.calculateQuizAccuracy(3, 4)).toBe(75);
    expect(ProjectDetailsFormatterService.calculateQuizAccuracy(0, 0)).toBe(0);
    expect(ProjectDetailsFormatterService.calculateQuizAccuracy(undefined, undefined)).toBe(0);
  });
});
