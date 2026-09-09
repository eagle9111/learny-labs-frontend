import { describe, it, expect } from 'vitest';
import { extractActiveQuestion } from '../question_extractor';

describe('extractActiveQuestion', () => {
  it('extracts explicit <question> tags when provided', () => {
    const text = 'Welcome back! <question>What is the difference between a pointer and a reference?</question> Let me know.';
    const result = extractActiveQuestion(text);
    expect(result).toBe('What is the difference between a pointer and a reference?');
  });

  it('strips leading commas or punctuation from extracted questions', () => {
    const text = 'Now, <question>, do you think that gives me the address, or the value inside?</question>';
    const result = extractActiveQuestion(text);
    expect(result).toBe('Do you think that gives me the address, or the value inside?');
  });

  it('extracts questions from untagged text and cleans leading commas', () => {
    const text = 'Look at line 10. , do you think this allocates memory on the stack or heap?';
    const result = extractActiveQuestion(text);
    expect(result).toBe('Do you think this allocates memory on the stack or heap?');
  });

  it('falls back to the last instructional sentence when no question mark exists', () => {
    const text = 'Here is the diagram. Please review the memory layout and pointers.';
    const result = extractActiveQuestion(text);
    expect(result).toBe('Please review the memory layout and pointers.');
  });

  it('returns null for empty or invalid text', () => {
    expect(extractActiveQuestion('')).toBeNull();
    expect(extractActiveQuestion(null)).toBeNull();
    expect(extractActiveQuestion(undefined)).toBeNull();
  });
});
