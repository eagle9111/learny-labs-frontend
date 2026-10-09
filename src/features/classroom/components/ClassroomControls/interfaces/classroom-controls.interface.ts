import { SpeechLanguage } from '../../../interfaces/stt.interface';

export interface ClassroomControlsProps {
  isMuted: boolean;
  onMicMuteToggle: () => void;
  isAiMuted: boolean;
  onAiVoiceMuteToggle: () => void;
  onSessionEnd: () => void;
  onStudyMaterialsToggle: () => void;
  isDocsOpen: boolean;
  onTranscriptPanelToggle: () => void;
  isTranscriptOpen: boolean;
  isCompleted?: boolean;
  isEndingSession?: boolean;
  isInputLocked?: boolean;
  isAiLoading?: boolean;
  pipelineStepLabel?: string | null;
  onSendUserMessage?: (text: string) => void;
  isSpeechSupported?: boolean;
  onInterruptAi?: () => void;
  onHelpToggle?: () => void;
  isHelpOpen?: boolean;
  isRecording?: boolean;
  recordingTimeDisplay?: string;
  onScreenRecordToggle?: () => void;
  isScreenRecordSupported?: boolean;
  isUserSpeaking?: boolean;
  micPermissionNeeded?: boolean;
  onRequestMicPermission?: () => void;
  isMicConnecting?: boolean;
  isSpeechStreaming?: boolean;
  interimSpeechText?: string;
  // Deepgram STT Language Selector & Circular Progress Props
  speechLanguageShortLabel?: string;
  onSelectSpeechLanguage?: (langCode: SpeechLanguage) => void;
  isLangMenuOpen?: boolean;
  onToggleLangMenu?: () => void;
  onCloseLangMenu?: () => void;
  speechProgressPercent?: number;
  showSpeechProgressRing?: boolean;
  speechTimeRemainingSeconds?: number;
}
