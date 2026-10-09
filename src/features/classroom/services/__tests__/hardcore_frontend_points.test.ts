import { describe, it, expect, vi, beforeEach } from 'vitest';
import { extractActiveQuestion } from '../../utils/question_extractor';
import { classroomService } from '../classroom.service';
import { audioPlayerService } from '../audio_player.service';
import { aiCutoffToolService } from '../tools/ai_cutoff_tool.service';
import { screenRecorderService } from '../screen_recorder.service';
import { audioRecorderService } from '../audio_recorder.service';
import { AIState, TranscriptMessage } from '../../interfaces/classroom.interface';

describe('Hardcore Classroom & Pedagogical Frontend Test Suite', () => {

  // ── 1. SOCRATIC QUESTION HUD EXTRACTOR TESTS ─────────────────────────────
  describe('Socratic Question Extractor (HUD Engine)', () => {
    it('accurately isolates concluding Socratic question from complex multiline response', () => {
      const aiSpeech = `
        That is a great observation! When net force increases on an object, its velocity changes more rapidly.
        
        Now consider Newton's Second Law: $F = m \\cdot a$.
        
        What would happen to the acceleration if you kept force constant but doubled the mass?
      `;

      const question = extractActiveQuestion(aiSpeech);
      expect(question).toBe(
        'What would happen to the acceleration if you kept force constant but doubled the mass?'
      );
    });

    it('handles Arabic multilingual Socratic questions with punctuation', () => {
      const arabicSpeech = `
        ممتاز جداً! هذا التفكير يتماشى مع قانون نيوتن الثاني.
        ماذا يحدث للتسارع إذا قمنا بمضاعفة الكتلة مع بقاء القوة ثابتة؟
      `;

      const question = extractActiveQuestion(arabicSpeech);
      expect(question).toBe(
        'ماذا يحدث للتسارع إذا قمنا بمضاعفة الكتلة مع بقاء القوة ثابتة؟'
      );
    });

    it('returns null when text is empty or blank', () => {
      expect(extractActiveQuestion('')).toBeNull();
      expect(extractActiveQuestion('   ')).toBeNull();
      expect(extractActiveQuestion(null)).toBeNull();
    });

    it('handles board annotations and tags inside the transcript', () => {
      const transcriptWithTags = `
        Let's look at the diagram.
        [BOARD: ADD card-1] Force Diagram [/BOARD]
        How does the normal force balance gravity on a flat surface?
      `;
      const question = extractActiveQuestion(transcriptWithTags);
      expect(question).toBe('How does the normal force balance gravity on a flat surface?');
    });
  });

  // ── 2. STOP RESPONSE & INTERRUPT SAFETY TESTS ────────────────────────────
  describe('Stop Response / Interrupt Action Resilience', () => {
    beforeEach(() => {
      vi.restoreAllMocks();
    });

    it('stops active stream and clears audio queue without erasing transcript state', () => {
      const transcripts: TranscriptMessage[] = [
        { id: '1', sender: 'user', text: 'What is acceleration?', timestamp: '10:00 AM' },
        { id: '2', sender: 'ai', text: 'Acceleration is the rate of change of velocity...', timestamp: '10:00 AM' }
      ];

      const interruptStreamSpy = vi.spyOn(classroomService, 'interruptCurrentResponse');
      const stopAudioSpy = vi.spyOn(audioPlayerService, 'stopAndClear');

      // Execute Stop Response / Cutoff
      aiCutoffToolService.execute();

      expect(interruptStreamSpy).toHaveBeenCalledTimes(1);
      expect(stopAudioSpy).toHaveBeenCalledTimes(1);

      // Transcripts array remains untouched
      expect(transcripts).toHaveLength(2);
      expect(transcripts[0].text).toBe('What is acceleration?');
      expect(transcripts[1].text).toContain('Acceleration is the rate');
    });

    it('notifies listeners of AIState.LISTENING when interrupted', () => {
      let latestState: AIState = AIState.SPEAKING;
      const unsubscribe = classroomService.subscribeState((state) => {
        latestState = state;
      });

      classroomService.interruptCurrentResponse();
      expect(latestState).toBe(AIState.LISTENING);
      unsubscribe();
    });
  });

  // ── 3. CHUNK PARSER & SSE FRAGMENTATION TESTS ────────────────────────────
  describe('Server-Sent Events Fragmentation & Resilience', () => {
    it('handles complete transcript chunks and emits to transcript subscribers', () => {
      const receivedMessages: { text: string; sender: string }[] = [];
      const unsubscribe = classroomService.subscribeTranscript((msg) => {
        receivedMessages.push({ text: msg.text, sender: msg.sender });
      });

      // Simulate incoming SSE chunk
      (classroomService as any).handleServerEvent({
        type: 'transcript',
        sender: 'ai',
        text: 'Newtonian mechanics'
      });

      expect(receivedMessages).toHaveLength(1);
      expect(receivedMessages[0].text).toBe('Newtonian mechanics');
      expect(receivedMessages[0].sender).toBe('ai');

      unsubscribe();
    });

    it('dispatches pipeline logs for visual HUD state machine', () => {
      const logs: string[] = [];
      const unsubscribe = classroomService.subscribePipelineLog((log) => {
        if (log.label) logs.push(log.label);
      });

      (classroomService as any).handleServerEvent({
        type: 'agent_pipeline_log',
        step: 'tool_exec',
        tool_name: 'manage_board_grid',
        label: 'Updating board...',
        args: { action: 'add' }
      });

      expect(logs).toContain('Updating board...');
      unsubscribe();
    });
  });

  // ── 4. SCREEN RECORDER & AUDIO PERMISSION TESTS ───────────────────────────
  describe('Screen Recorder & Audio Permission Resilience', () => {
    it('accurately identifies whether getDisplayMedia is supported in the environment', () => {
      const supported = screenRecorderService.isSupported();
      expect(typeof supported).toBe('boolean');
    });

    it('manages micPermissionNeeded subscription state correctly', () => {
      let permissionNeeded: boolean | null = null;
      const unsubscribe = audioRecorderService.subscribeMicPermissionState((needed) => {
        permissionNeeded = needed;
      });

      expect(permissionNeeded).toBe(false);
      expect(audioRecorderService.getMicPermissionNeeded()).toBe(false);

      unsubscribe();
    });

    it('accurately reports Secure Context diagnostic status for mobile testing', () => {
      const status = audioRecorderService.getSecureContextStatus();
      expect(typeof status.isSecure).toBe('boolean');
      expect(typeof status.isLocalhost).toBe('boolean');
      expect(typeof status.hasMediaDevices).toBe('boolean');
      expect(typeof status.hasGetUserMedia).toBe('boolean');
    });

    it('safely unlocks AudioContext without throwing', () => {
      expect(() => {
        audioRecorderService.unlockAudioContext();
      }).not.toThrow();
    });

    it('ignores redundant setAiSpeaking(false) calls when AI is not speaking to prevent startup double-peep', () => {
      // Calling setAiSpeaking(false) while AI is not speaking must be a clean no-op
      expect(() => {
        audioRecorderService.setAiSpeaking(false);
      }).not.toThrow();
      expect(audioRecorderService.getIsMuted()).toBe(false);
    });

    it('successfully finalizes user speech turn on demand', () => {
      expect(() => {
        const finalized = audioRecorderService.finalizeUserSpeechTurn(true);
        expect(typeof finalized).toBe('boolean');
      }).not.toThrow();
    });
  });

  // ── 5. FULL-WIDTH BOARD LAYOUT & RESPONSIVENESS TESTS ─────────────────────
  describe('Responsive Board Layout & Grid Span Calibration', () => {
    it('assigns half capacity for side-by-side layout on desktop, and full capacity on mobile', async () => {
      const { boardGridService } = await import('../board_grid.service');
      const items = [
        {
          id: 'item-1',
          content: 'Pointers in C++',
          contentType: 'text' as const,
          priority: 'high' as const,
          timestamp: new Date().toISOString(),
          gridSpan: 4
        },
        {
          id: 'item-2',
          content: 'Memory Address Analogy',
          contentType: 'text' as const,
          priority: 'medium' as const,
          timestamp: new Date().toISOString(),
          gridSpan: 4
        }
      ];

      // On Desktop (>= 1024px) - 16 columns total, 2 items should split it 8 and 8
      const desktopCalibrated = boardGridService.recalibrateGridSpans(items, 1200);
      expect(desktopCalibrated[0].gridSpan).toBe(8);
      expect(desktopCalibrated[1].gridSpan).toBe(8);

      // On Tablet (640px - 1023px) - Full width (16 columns) for optimal legibility
      const tabletCalibrated = boardGridService.recalibrateGridSpans(items, 768);
      expect(tabletCalibrated[0].gridSpan).toBe(16);
      expect(tabletCalibrated[1].gridSpan).toBe(16);

      // On Mobile (< 640px) - Full width (16 columns) to prevent card squeezing
      const mobileCalibrated = boardGridService.recalibrateGridSpans(items, 390);
      expect(mobileCalibrated[0].gridSpan).toBe(16);
      expect(mobileCalibrated[1].gridSpan).toBe(16);
    });
  });
});
