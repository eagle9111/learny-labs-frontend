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
}
