import React from 'react';
import { Mic, MicOff, Volume2, VolumeX, Paperclip, FileText, PhoneOff } from 'lucide-react';
import { ClassroomControlsProps } from './interfaces/classroom-controls.interface';
import { useClassroomControls } from './hooks/useClassroomControls';
import styles from './ClassroomControls.module.css';

export const ClassroomControls: React.FC<ClassroomControlsProps> = ({ 
  isMuted, 
  onMicMuteToggle, 
  isAiMuted,
  onAiVoiceMuteToggle,
  onSessionEnd,
  onStudyMaterialsToggle,
  isDocsOpen,
  onTranscriptPanelToggle,
  isTranscriptOpen,
  isCompleted = false,
  onSendUserMessage,
  isSpeechSupported = true
}) => {
  const {
    micTooltipText,
    aiVoiceTooltipText
  } = useClassroomControls(isMuted, isAiMuted, isSpeechSupported, onSendUserMessage);

  return (
    <div className={styles.floatingBar}>

      {/* 2. Mute Microphone / Web Speech STT */}
      <div className={styles.btnWrapper}>
        <button 
          className={`${styles.floatingBtn} ${isMuted ? styles.mutedBtn : ''} ${!isSpeechSupported ? styles.unsupportedBtn : ''}`}
          onClick={onMicMuteToggle}
          disabled={isCompleted || !isSpeechSupported}
          aria-label={micTooltipText}
        >
          {isMuted || !isSpeechSupported ? <MicOff size={22} /> : <Mic size={22} />}
        </button>
        <span className={styles.tooltip}>{micTooltipText}</span>
      </div>

      {/* 3. Mute AI Voice */}
      <div className={styles.btnWrapper}>
        <button 
          className={`${styles.floatingBtn} ${isAiMuted ? styles.mutedBtn : ''}`}
          onClick={onAiVoiceMuteToggle}
          disabled={isCompleted}
          aria-label={aiVoiceTooltipText}
        >
          {isAiMuted ? <VolumeX size={22} /> : <Volume2 size={22} />}
        </button>
        <span className={styles.tooltip}>{aiVoiceTooltipText}</span>
      </div>

      {/* 4. Live Transcripts Panel Toggle (ALWAYS ENABLED) */}
      <div className={styles.btnWrapper}>
        <button 
          className={`${styles.floatingBtn} ${isTranscriptOpen ? styles.activeBtn : ''}`} 
          onClick={onTranscriptPanelToggle}
          aria-label="Toggle Transcripts"
        >
          <FileText size={22} />
        </button>
        <span className={styles.tooltip}>Transcripts</span>
      </div>

      {/* 5. Files & Study Materials Upload Drawer Toggle */}
      <div className={styles.btnWrapper}>
        <button 
          className={`${styles.floatingBtn} ${isDocsOpen ? styles.activeBtn : ''}`} 
          onClick={onStudyMaterialsToggle}
          disabled={isCompleted}
          aria-label="Upload & Manage Study Materials"
        >
          <Paperclip size={22} />
        </button>
        <span className={styles.tooltip}>Study Materials</span>
      </div>

      {/* 6. End Session & Return */}
      <div className={styles.btnWrapper}>
        <button 
          className={`${styles.floatingBtn} ${styles.endBtn}`} 
          onClick={onSessionEnd}
          disabled={isCompleted}
          aria-label="End Session & Return"
        >
          <PhoneOff size={18} />
          <span>End Call</span>
        </button>
        <span className={styles.tooltip}>End Session</span>
      </div>
    </div>
  );
};

