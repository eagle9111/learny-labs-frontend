import { describe, it, expect } from 'vitest';
import { ClassroomTranscriptProcessorService } from '../classroom_transcript_processor.service';
import { SessionTranscript } from '@/core/interfaces/session.interface';

describe('ClassroomTranscriptProcessorService', () => {
  it('does NOT merge separate AI messages from backend into a single box', () => {
    const rawTranscripts: SessionTranscript[] = [
      {
        id: '0f862170-14de-4ad6-89b0-57d67d0c5674',
        session_id: 'b99ce538-3e48-4b2f-8a03-8d36abdb53ac',
        sender: 'ai',
        text: "Hello! Great to have you here. Let's get your rocket simulator working — check your board for the Fuel slider and slide it up.\n\nI'll wait right here while you try it. What do you see happen when you move that slider?",
        created_at: '2026-09-09T05:21:48.114737',
      },
      {
        id: '1e994280-25ef-5be7-9ab1-68e78e1d6785',
        session_id: 'b99ce538-3e48-4b2f-8a03-8d36abdb53ac',
        sender: 'ai',
        text: "Welcome back! Let's pick up exactly where we left off. Still with me? Feel free to ask a question whenever you're ready.",
        created_at: '2026-09-09T05:22:15.220100',
      },
    ];

    const processed = ClassroomTranscriptProcessorService.groupSessionTranscripts(rawTranscripts);

    expect(processed).toHaveLength(2);
    expect(processed[0].id).toBe('0f862170-14de-4ad6-89b0-57d67d0c5674');
    expect(processed[0].text).toContain("Hello! Great to have you here.");
    expect(processed[0].text).not.toContain("Welcome back!");

    expect(processed[1].id).toBe('1e994280-25ef-5be7-9ab1-68e78e1d6785');
    expect(processed[1].text).toContain("Welcome back! Let's pick up exactly where we left off.");
  });

  it('keeps user messages separate as well', () => {
    const rawTranscripts: SessionTranscript[] = [
      {
        id: 'user-1',
        session_id: 'sess-1',
        sender: 'user',
        text: 'I moved the slider.',
        created_at: '2026-09-09T05:22:20.000000',
      },
      {
        id: 'user-2',
        session_id: 'sess-1',
        sender: 'user',
        text: 'Now it says thrust is 500N.',
        created_at: '2026-09-09T05:22:25.000000',
      },
    ];

    const processed = ClassroomTranscriptProcessorService.groupSessionTranscripts(rawTranscripts);
    expect(processed).toHaveLength(2);
    expect(processed[0].text).toBe('I moved the slider.');
    expect(processed[1].text).toBe('Now it says thrust is 500N.');
  });
});
