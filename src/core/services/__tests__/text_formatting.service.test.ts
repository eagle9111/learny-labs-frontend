import { describe, it, expect } from 'vitest';
import { TextFormattingService } from '../text_formatting.service';

describe('TextFormattingService', () => {
  it('formats complex scientific notation and fraction equations for board display', () => {
    const raw = 'Example: How many moles are in 1.204 × 10²⁴ molecules of water?\nn = \\frac{1.204 × 10²⁴}{6.022 × 10²³} = 2 moles';
    const formatted = TextFormattingService.formatForBoard(raw);

    // Should normalize superscripts to LaTeX ^{24} and ^{23}, times to \times, and wrap math properly
    expect(formatted).toContain('10^{24}');
    expect(formatted).toContain('10^{23}');
    expect(formatted).toContain('\\frac{1.204 \\times 10^{24}}{6.022 \\times 10^{23}}');
  });

  it('formats complex equations for speech and plain display', () => {
    const raw = 'n = \\frac{1.204 × 10²⁴}{6.022 × 10²³} = 2 moles';
    const display = TextFormattingService.formatForDisplay(raw);

    expect(display).toBe('n = 1.204 × 10²⁴ / (6.022 × 10²³) = 2 moles');
  });

  it('handles Greek letters and common typos like lamda', () => {
    const raw = 'Wavelength is lamda = \\frac{h}{p} and alpha is \\alpha';
    const board = TextFormattingService.formatForBoard(raw);
    const display = TextFormattingService.formatForDisplay(raw);

    expect(board).toContain('\\lambda');
    expect(display).toContain('λ');
    expect(display).toContain('α');
  });

  it('normalizes literal /n and \\n into clean line breaks', () => {
    const raw = 'Step 1: Calculate moles/nStep 2: Check balance\\nStep 3: Conclude';
    const display = TextFormattingService.formatForDisplay(raw);

    expect(display).toBe('Step 1: Calculate moles\nStep 2: Check balance\nStep 3: Conclude');
  });

  it('cleans markdown, file extensions, and glued punctuation for TTS speech', () => {
    const raw = 'The image is displayed for you.Let me refresh image.png on your board.I have put it back';
    const clean = TextFormattingService.cleanForSpeech(raw);

    expect(clean).toBe('The image is displayed for you. Let me refresh image on your board. I have put it back');
    expect(clean).not.toContain('.png');
    expect(clean).not.toContain('you.Let');
  });

  it('cleans bold, lists, ellipses, and slashes for speech', () => {
    const raw = '**Great!** Look at this... and/or that.';
    const clean = TextFormattingService.cleanForSpeech(raw);

    expect(clean).toBe('Great! Look at this, and or that.');
    expect(clean).not.toContain('**');
    expect(clean).not.toContain('...');
  });

  it('strips thinking, reasoning, and intent tags from display text', () => {
    const raw = '<think>I need to explain thermodynamics.</think><intent>{"action":"none"}</intent>[THINKING]Rethinking[/THINKING]Thermodynamics is the study of heat and energy transfer.';
    const display = TextFormattingService.formatForDisplay(raw);

    expect(display).toBe('Thermodynamics is the study of heat and energy transfer.');
    expect(display).not.toContain('think');
    expect(display).not.toContain('THINKING');
    expect(display).not.toContain('intent');
  });

  describe('mergeSpeechTranscripts', () => {
    it('returns incoming if existing is empty or vice versa', () => {
      expect(TextFormattingService.mergeSpeechTranscripts('', 'hello world')).toBe('hello world');
      expect(TextFormattingService.mergeSpeechTranscripts('hello world', '')).toBe('hello world');
    });

    it('prevents repeating phrases when incoming extends existing (the "can can you" bug)', () => {
      // User says "can you", then incoming is "can you hear me"
      const result = TextFormattingService.mergeSpeechTranscripts('can you', 'can you hear me');
      expect(result).toBe('can you hear me');
      expect(result).not.toBe('can you can you hear me');
    });

    it('prevents repeating phrases across multiple progressive steps', () => {
      let accumulated = 'can';
      accumulated = TextFormattingService.mergeSpeechTranscripts(accumulated, 'can you');
      accumulated = TextFormattingService.mergeSpeechTranscripts(accumulated, 'can you hear');
      accumulated = TextFormattingService.mergeSpeechTranscripts(accumulated, 'can you hear me');
      accumulated = TextFormattingService.mergeSpeechTranscripts(accumulated, 'can you hear me well');

      expect(accumulated).toBe('can you hear me well');
    });

    it('merges overlapping words at boundary seamlessly', () => {
      // E.g. "I want to understand" + "understand pointers in C"
      const result = TextFormattingService.mergeSpeechTranscripts('I want to understand', 'understand pointers in C');
      expect(result).toBe('I want to understand pointers in C');
    });

    it('joins non-overlapping phrases with a space', () => {
      const result = TextFormattingService.mergeSpeechTranscripts('First sentence.', 'Second sentence.');
      expect(result).toBe('First sentence. Second sentence.');
    });
  });

  describe('stripDuplicateTurnGreetings and contraction fixes', () => {
    it('fixes split brand names and apostrophe spaces in formatForDisplay and cleanForSpeech', () => {
      const raw = "Welcome! I 'm your Lear ny Labs tutor. Today we 're exploring physics. Let 's start !";
      const display = TextFormattingService.formatForDisplay(raw);
      expect(display).toBe("Welcome! I'm your Learny Labs tutor. Today we're exploring physics. Let's start!");

      const speech = TextFormattingService.cleanForSpeech(raw);
      expect(speech).toContain("I'm your Learny Labs tutor");
      expect(speech).not.toContain("Lear ny");
      expect(speech).not.toContain("I 'm");
    });

    it('strips duplicate greeting blocks from multi-step tool iterations', () => {
      const duplicated =
        "Welcome! I'm your Learny Labs tutor. Today we're exploring physics simulations — what they are and why we build them. " +
        "Let's start simple: what do you think a physics simulation actually does? " +
        "Welcome! I'm your Learny Labs tutor, and today we're diving into physics simulations. So, what do you think a physics simulation actually does?";
      const cleaned = TextFormattingService.stripDuplicateTurnGreetings(duplicated);

      expect(cleaned).toBe(
        "Welcome! I'm your Learny Labs tutor. Today we're exploring physics simulations — what they are and why we build them. " +
        "Let's start simple: what do you think a physics simulation actually does?"
      );
    });
  });
});


