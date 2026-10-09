import { useState, useEffect, useLayoutEffect, useCallback, useRef } from 'react';
import {
  SpeechLanguage,
  SUPPORTED_SPEECH_LANGUAGES,
  SpeechLanguageOption,
  STT_CONSTANTS,
} from '../interfaces/stt.interface';
import { deepgramSTTService } from '../services/stt/deepgram_stt.service';
import { audioPlayerService } from '../services/audio_player.service';
import { showAlert } from '@/core/shared/alert';

interface UseDeepgramSTTProps {
  initialLanguage?: string;
  isAiThinking?: boolean;
  onFinalTranscript?: (text: string) => void;
  onInterimTranscript?: (text: string) => void;
  onSpeechActivity?: (isSpeaking: boolean) => void;
  onError?: (err: string) => void;
}

export const useDeepgramSTT = ({
  initialLanguage,
  isAiThinking = false,
  onFinalTranscript,
  onInterimTranscript,
  onSpeechActivity,
  onError,
}: UseDeepgramSTTProps = {}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [timeRemainingSeconds, setTimeRemainingSeconds] = useState<number>(STT_CONSTANTS.MAX_DURATION_SECONDS);
  const [progressPercent, setProgressPercent] = useState<number>(0);
  const [showProgressRing, setShowProgressRing] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [isLangMenuOpen, setIsLangMenuOpen] = useState(false);

  // Language state initialized from localStorage or initialLanguage prop
  const [selectedLanguage, setSelectedLanguage] = useState<SpeechLanguage>(() => {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem(STT_CONSTANTS.STORAGE_KEY);
        if (stored && Object.values(SpeechLanguage).includes(stored as SpeechLanguage)) {
          return stored as SpeechLanguage;
        }
      } catch (e) {
        console.warn('Failed to read STT language from localStorage:', e);
      }
    }

    // Fallback based on initialLanguage
    if (initialLanguage) {
      const lower = initialLanguage.toLowerCase();
      if (lower.includes('arab') || lower.includes('ar')) return SpeechLanguage.ARABIC;
      if (lower.includes('span') || lower.includes('es')) return SpeechLanguage.SPANISH;
      if (lower.includes('fren') || lower.includes('fr')) return SpeechLanguage.FRENCH;
      if (lower.includes('germ') || lower.includes('de')) return SpeechLanguage.GERMAN;
    }

    return SpeechLanguage.ENGLISH;
  });

  const onFinalRef = useRef(onFinalTranscript);

  const onInterimRef = useRef(onInterimTranscript);

  const onSpeechActivityRef = useRef(onSpeechActivity);

  const onErrorRef = useRef(onError);
  useLayoutEffect(() => {
    onFinalRef.current = onFinalTranscript;
    onInterimRef.current = onInterimTranscript;
    onSpeechActivityRef.current = onSpeechActivity;
    onErrorRef.current = onError;
  }, [onFinalTranscript, onInterimTranscript, onSpeechActivity, onError]);

  // Gate echo detection on audible playback, not transcript or background-work UI state.
  useEffect(() => {
    deepgramSTTService.setAiSpeaking(audioPlayerService.getIsPlaying());
    return audioPlayerService.subscribePlaying((playing) => deepgramSTTService.setAiSpeaking(playing));
  }, []);

  // Gate speech turns and VAD while AI is thinking or generating a response.
  useEffect(() => {
    deepgramSTTService.setAiThinking(Boolean(isAiThinking));
  }, [isAiThinking]);


  // Persist and synchronize language selection
  const selectLanguage = useCallback((lang: SpeechLanguage) => {
    setSelectedLanguage(lang);
    deepgramSTTService.setLanguage(lang);
    setIsLangMenuOpen(false);
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(STT_CONSTANTS.STORAGE_KEY, lang);
      } catch (e) {
        console.warn('Failed to save STT language to localStorage:', e);
      }
    }
  }, []);

  const toggleLangMenu = useCallback(() => {
    setIsLangMenuOpen((prev) => !prev);
  }, []);

  const closeLangMenu = useCallback(() => {
    setIsLangMenuOpen(false);
  }, []);

  const startTurn = useCallback(async (): Promise<boolean> => {
    if (isRecording) return true;

    setIsConnecting(true);
    setInterimTranscript('');
    setShowProgressRing(false);
    setProgressPercent(0);
    setTimeRemainingSeconds(STT_CONSTANTS.MAX_DURATION_SECONDS);

    let reportedError = false;
    const success = await deepgramSTTService.startTurn({
      language: selectedLanguage,
      onProgress: ({ remainingSeconds, progressPercent: pct, showProgressRing: showRing }) => {
        setTimeRemainingSeconds(remainingSeconds);
        setProgressPercent(pct);
        setShowProgressRing(showRing);
      },
      onStreamingChange: (streaming) => {
        setIsStreaming(streaming);
        if (!streaming) {
          setShowProgressRing(false);
          setProgressPercent(0);
          setInterimTranscript('');
        }
      },
      onInterim: (text) => {
        setInterimTranscript(text);
        if (onInterimRef.current) {
          onInterimRef.current(text);
        }
      },
      onFinal: (finalText) => {
        // In Hands-Free Standby, the mic stays active in standby for the student's next response!
        setIsStreaming(false);
        setShowProgressRing(false);
        setProgressPercent(0);
        setInterimTranscript('');
        if (onFinalRef.current) {
          onFinalRef.current(finalText);
        }
      },
      onSpeechActivity: (speaking) => {
        if (onSpeechActivityRef.current) {
          onSpeechActivityRef.current(speaking);
        }
      },
      onError: (err) => {
        reportedError = true;
        console.warn('[useDeepgramSTT] STT turn error:', err);
        setIsRecording(deepgramSTTService.getIsRecording());
        setIsStreaming(false);
        setIsConnecting(false);
        setShowProgressRing(false);
        setProgressPercent(0);
        const fallbackMsg = 'Voice input could not start. Check microphone permission, then tap the microphone to reconnect. You can also type your question.';
        const message = err || fallbackMsg;
        showAlert.warning(message);
        if (onErrorRef.current) {
          onErrorRef.current(message);
        }
      },
    });

    setIsConnecting(false);
    if (success) {
      setIsRecording(true);
      return true;
    }

    if (reportedError) return false;
    const fallbackMsg = 'Voice input could not start. Check microphone permission, then tap the microphone to reconnect. You can also type your question.';
    showAlert.warning(fallbackMsg);
    if (onErrorRef.current) {
      onErrorRef.current(fallbackMsg);
    }
    return false;
  }, [isRecording, selectedLanguage]);

  const stopTurn = useCallback(async (sendFinal: boolean = false) => {
    setIsRecording(false);
    setIsStreaming(false);
    setIsConnecting(false);
    setShowProgressRing(false);
    setProgressPercent(0);
    setInterimTranscript('');
    await deepgramSTTService.stopTurn(sendFinal);
  }, []);

  const commitTurn = useCallback(() => {
    setShowProgressRing(false);
    setProgressPercent(0);
    setInterimTranscript('');
    deepgramSTTService.commitTurn();
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      deepgramSTTService.stopTurn(false);
    };
  }, []);

  const selectedLanguageOption: SpeechLanguageOption =
    SUPPORTED_SPEECH_LANGUAGES.find((opt) => opt.code === selectedLanguage) ||
    SUPPORTED_SPEECH_LANGUAGES[0];

  return {
    isRecording,
    isConnecting,
    isStreaming,
    timeRemainingSeconds,
    progressPercent,
    showProgressRing,
    interimTranscript,
    selectedLanguage,
    selectedLanguageOption,
    supportedLanguages: SUPPORTED_SPEECH_LANGUAGES,
    isLangMenuOpen,
    startTurn,
    stopTurn,
    commitTurn,
    selectLanguage,
    toggleLangMenu,
    closeLangMenu,
  };
};
