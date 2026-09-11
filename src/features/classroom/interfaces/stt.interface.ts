export enum SpeechLanguage {
  ENGLISH = 'en-US',
  SPANISH = 'es',
  FRENCH = 'fr',
  GERMAN = 'de',
  ARABIC = 'ar',
}

export interface SpeechLanguageOption {
  code: SpeechLanguage;
  label: string;
  shortLabel: string;
  direction?: 'ltr' | 'rtl';
}

export const SUPPORTED_SPEECH_LANGUAGES: SpeechLanguageOption[] = [
  { code: SpeechLanguage.ENGLISH, label: 'English', shortLabel: 'EN', direction: 'ltr' },
  { code: SpeechLanguage.SPANISH, label: 'Español', shortLabel: 'ES', direction: 'ltr' },
  { code: SpeechLanguage.FRENCH, label: 'Français', shortLabel: 'FR', direction: 'ltr' },
  { code: SpeechLanguage.GERMAN, label: 'Deutsch', shortLabel: 'DE', direction: 'ltr' },
  { code: SpeechLanguage.ARABIC, label: 'العربية', shortLabel: 'AR', direction: 'rtl' },
];

export const STT_CONSTANTS = {
  MAX_DURATION_SECONDS: 25,
  PROGRESS_RING_TRIGGER_SECONDS: 10, // Remaining seconds at which the circular progress appears
  INITIAL_SILENCE_TIMEOUT_MS: 3000,   // Auto-close if no speech within 3 seconds of opening mic
  INACTIVITY_SILENCE_MS: 1200,       // 1.2 seconds of silence after speech to auto-submit
  SPEECH_FINAL_SILENCE_MS: 750,      // Fast turn completion when Deepgram detects semantic end of sentence
  PRE_ROLL_BUFFER_MS: 800,           // Rolling audio buffer during standby to prevent first-word clipping
  MAX_CHAR_LIMIT: 500,               // Max allowed speech input characters
  STORAGE_KEY: 'learny_speech_language',
} as const;

export interface DeepgramSTTState {
  isRecording: boolean;
  isConnecting: boolean;
  isStreaming: boolean;
  timeRemainingSeconds: number;
  progressPercent: number; // 0 to 100 during the last 10 seconds
  showProgressRing: boolean;
  interimTranscript: string;
  selectedLanguage: SpeechLanguage;
  error: string | null;
}
