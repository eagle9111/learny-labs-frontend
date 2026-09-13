'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { ttsApi, TTSLandingSampleItem } from '@/core/apis/tts.api';
import { audioPlayerService } from '@/features/classroom/services/audio_player.service';

export type LanguageId = 'ar' | 'en' | 'es' | 'fr' | 'de';

export interface LanguageVoiceOption {
  id: LanguageId;
  label: string;
  tutorName: string;
  voiceName: string;
  transcript: string;
  locale: string;
}

export interface SubFeatureItem {
  id: string;
  eyebrow?: string;
  name: string;
  shortDescription: string;
  icon: 'mic' | 'brain' | 'download' | 'sparkles';
  imageSrc: string;
}

export const DEFAULT_LANGUAGE_OPTIONS: Record<LanguageId, LanguageVoiceOption> = {
  ar: {
    id: 'ar',
    label: 'العربية',
    tutorName: 'Salma',
    voiceName: 'Salma (Neural, Edge TTS)',
    transcript: 'مَرْحَبًا بِكِ فِي لِيرْنِي لَابْسْ. أَنَا مُعَلِّمَتُكِ الذَّكِيَّةُ، وَمُسْتَعِدَّةٌ لِمُسَاعَدَتِكِ فِي فَهْمِ كُلِّ خَطْوَةٍ بِوُضُوحٍ.',
    locale: 'ar-EG',
  },
  en: {
    id: 'en',
    label: 'English',
    tutorName: 'Aria',
    voiceName: 'Lessac (Female, Piper)',
    transcript: "Welcome to Learny Labs. I'm your personal tutor, ready to explore any concept with you step by step.",
    locale: 'en-US',
  },
  es: {
    id: 'es',
    label: 'Español',
    tutorName: 'Sofia',
    voiceName: 'Sharvard (Female, Piper)',
    transcript: 'Bienvenida a Learny Labs. Soy tu tutora personal, lista para explorar cualquier concepto paso a paso.',
    locale: 'es-ES',
  },
  fr: {
    id: 'fr',
    label: 'Français',
    tutorName: 'Claire',
    voiceName: 'UPMC (Female, Piper)',
    transcript: 'Bienvenue sur Learny Labs. Je suis votre tutrice personnelle, prête à vous guider pas à pas.',
    locale: 'fr-FR',
  },
  de: {
    id: 'de',
    label: 'Deutsch',
    tutorName: 'Hannah',
    voiceName: 'Kerstin (Female, Piper)',
    transcript: 'Willkommen bei Learny Labs. Ich bin deine persönliche Tutorin und begleite dich Schritt für Schritt.',
    locale: 'de-DE',
  },
};

export const SUB_FEATURES: SubFeatureItem[] = [
  {
    id: 'live-sessions',
    eyebrow: 'Live Tutoring',
    name: '1-Hour Live Sessions.',
    shortDescription:
      'Have real, back-and-forth study sessions for up to an hour. Your tutor talks with you, draws on a live board, and remembers everything you worked on.',
    icon: 'mic',
    imageSrc: '/images/feat_live_session.jpg',
  },
  {
    id: 'diagnosis',
    eyebrow: 'Diagnostics',
    name: 'Weakness & Gap Diagnosis.',
    shortDescription:
      'Spots exactly where you get stuck or confused, then explains things from a fresh angle until it finally clicks — with zero judgment.',
    icon: 'brain',
    imageSrc: '/images/feat_diagnosis.jpg',
  },
  {
    id: 'exports',
    eyebrow: 'Memory & Sync',
    name: 'Full Auto-Save & Exports.',
    shortDescription:
      'Never lose a breakthrough. All your board notes, step-by-step solutions, and practice quizzes are saved automatically to review or export anytime.',
    icon: 'download',
    imageSrc: '/images/feat_auto_save.jpg',
  },
  {
    id: 'unbounded',
    eyebrow: 'Unbounded',
    name: 'Learn Any Subject.',
    shortDescription:
      'Whether it’s calculus, coding, history, or chess — just upload your slides, notes, or textbook, and your tutor is ready to teach your exact class.',
    icon: 'sparkles',
    imageSrc: '/images/Learn Any Subject..jpeg',
  },
];

export const useWhyLearnyLabs = () => {
  const [activeLanguage, setActiveLanguage] = useState<LanguageId>('ar');

  // Real TTS audio samples from backend cache (Edge TTS for Arabic, Piper for others)
  const [audioSamples, setAudioSamples] = useState<Record<string, TTSLandingSampleItem>>({});
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isAudioLoading, setIsAudioLoading] = useState<boolean>(false);
  const isPlayingRef = useRef<boolean>(false);
  const isWebSpeakingRef = useRef<boolean>(false);

  const stopAllAudio = useCallback(() => {
    audioPlayerService.stopAndClear();
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      isWebSpeakingRef.current = false;
    }
    setIsPlaying(false);
    isPlayingRef.current = false;
  }, []);

  // Subscribe to audioPlayerService playing events
  useEffect(() => {
    const unsubscribe = audioPlayerService.subscribePlaying((playing) => {
      if (!isWebSpeakingRef.current) {
        setIsPlaying(playing);
        isPlayingRef.current = playing;
      }
    });
    return () => {
      unsubscribe();
      stopAllAudio();
    };
  }, [stopAllAudio]);

  // Fetch pre-synthesized TTS audio samples from backend on mount
  useEffect(() => {
    let isMounted = true;
    const loadSamples = async () => {
      try {
        const res = await ttsApi.getLandingSamples();
        if (isMounted && res && res.samples) {
          setAudioSamples(res.samples);
        }
      } catch (err) {
        console.warn('[useWhyLearnyLabs] Could not preload landing TTS samples, will fallback gracefully:', err);
      }
    };
    loadSamples();
    return () => {
      isMounted = false;
    };
  }, []);

  // Fallback to local Web Speech API (Browser Native Speech Synthesis)
  const speakViaWebSpeech = useCallback((text: string, langId: LanguageId) => {
    if (typeof window === 'undefined' || !window.speechSynthesis) {
      setIsPlaying(false);
      isPlayingRef.current = false;
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const option = DEFAULT_LANGUAGE_OPTIONS[langId];
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = option.locale;
      utterance.rate = 0.95;
      utterance.pitch = 1.05; // Slightly higher pitch for natural female tone

      // Try selecting a female voice matching the language
      const voices = window.speechSynthesis.getVoices();
      const matchingVoice = voices.find((v) => {
        const matchesLang = v.lang.toLowerCase().startsWith(langId);
        const nameLower = v.name.toLowerCase();
        const isFemale =
          nameLower.includes('female') ||
          nameLower.includes('salma') ||
          nameLower.includes('zira') ||
          nameLower.includes('samantha') ||
          nameLower.includes('victoria') ||
          nameLower.includes('karen') ||
          nameLower.includes('hortense') ||
          nameLower.includes('katja') ||
          nameLower.includes('monica');
        return matchesLang && isFemale;
      }) || voices.find((v) => v.lang.toLowerCase().startsWith(langId));

      if (matchingVoice) {
        utterance.voice = matchingVoice;
      }

      utterance.onstart = () => {
        isWebSpeakingRef.current = true;
        setIsPlaying(true);
        isPlayingRef.current = true;
      };

      utterance.onend = () => {
        isWebSpeakingRef.current = false;
        setIsPlaying(false);
        isPlayingRef.current = false;
      };

      utterance.onerror = (e) => {
        console.warn('[useWhyLearnyLabs] Web Speech error:', e);
        isWebSpeakingRef.current = false;
        setIsPlaying(false);
        isPlayingRef.current = false;
      };

      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.warn('[useWhyLearnyLabs] Failed to use Web Speech API:', e);
      setIsPlaying(false);
      isPlayingRef.current = false;
    }
  }, []);

  const playVoiceSample = useCallback(
    async (langId: LanguageId) => {
      // If already playing the same language, toggle stop
      if (isPlayingRef.current && activeLanguage === langId) {
        stopAllAudio();
        return;
      }

      stopAllAudio();
      setIsAudioLoading(true);

      const targetOption = DEFAULT_LANGUAGE_OPTIONS[langId];

      try {
        let b64 = audioSamples[langId]?.audio_base64;

        // If not cached yet, try fetching landing samples once
        if (!b64 || b64 === 'FALLBACK_TO_WEB_TTS') {
          try {
            const res = await ttsApi.getLandingSamples();
            if (res?.samples) {
              setAudioSamples(res.samples);
              b64 = res.samples[langId]?.audio_base64;
            }
          } catch {
            // Backend sample fetch failed, proceed directly to Web Speech API fallback
          }
        }

        // Tier 1 & Tier 2: Edge-TTS / Piper Audio from backend
        if (b64 && b64 !== 'FALLBACK_TO_WEB_TTS') {
          console.log(
            `[useWhyLearnyLabs] 🔊 Playing Backend Audio: [${langId}] Engine: ${
              audioSamples[langId]?.voice_name || 'Neural TTS'
            }`
          );
          await audioPlayerService.playBase64Audio(b64);
        } else {
          // Tier 3: Local Web Speech API Fallback
          console.log(`[useWhyLearnyLabs] 📱 Using Web Speech API Fallback for [${langId}]`);
          speakViaWebSpeech(targetOption.transcript, langId);
        }
      } catch (err) {
        console.warn('[useWhyLearnyLabs] Backend TTS failed, falling back to Web Speech API:', err);
        speakViaWebSpeech(targetOption.transcript, langId);
      } finally {
        setIsAudioLoading(false);
      }
    },
    [activeLanguage, audioSamples, speakViaWebSpeech, stopAllAudio]
  );

  const selectLanguage = useCallback(
    (lang: LanguageId) => {
      setActiveLanguage(lang);
      playVoiceSample(lang);
    },
    [playVoiceSample]
  );

  const togglePlayCurrentVoice = useCallback(() => {
    playVoiceSample(activeLanguage);
  }, [activeLanguage, playVoiceSample]);

  const currentLanguageOption = DEFAULT_LANGUAGE_OPTIONS[activeLanguage];
  const backendSample = audioSamples[activeLanguage];

  return {
    activeLanguage,
    selectLanguage,
    currentLanguageSample: {
      ...currentLanguageOption,
      voiceName: backendSample?.voice_name || currentLanguageOption.voiceName,
      tutorName: backendSample?.tutor_name || currentLanguageOption.tutorName,
      transcript: backendSample?.transcript || currentLanguageOption.transcript,
    },
    availableLanguages: Object.values(DEFAULT_LANGUAGE_OPTIONS),
    subFeatures: SUB_FEATURES,
    isPlaying,
    isAudioLoading,
    togglePlayCurrentVoice,
  };
};
