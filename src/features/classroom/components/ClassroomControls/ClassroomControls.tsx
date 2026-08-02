import React, { useState } from 'react';
import { Mic, MicOff, Volume2, VolumeX, Paperclip, FileText, PhoneOff, StopCircle, Plus, X, HelpCircle, Video, VideoOff } from 'lucide-react';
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
  isSpeechSupported = true,
  onInterruptAi,
  onHelpToggle,
  isHelpOpen,
  isRecording = false,
  recordingTimeDisplay = '0:00',
  onScreenRecordToggle,
  isUserSpeaking = false
}) => {
  const {
    micTooltipText,
    aiVoiceTooltipText
  } = useClassroomControls(isMuted, isAiMuted, isSpeechSupported, onSendUserMessage);

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showTip, setShowTip] = useState(true);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      setShowTip(false);
    }, 8000);
    return () => clearTimeout(timer);
  }, []);

  const handleGridAction = (action?: () => void) => {
    if (action) action();
    setIsMobileMenuOpen(false);
  };

  const isSpeechActive = !isMuted && isSpeechSupported && isUserSpeaking;

  return (
    <div className={styles.controlsContainer}>
      {/* 1. Desktop Floating Dock */}
      <div className={styles.floatingBar}>
        {/* Mic */}
        <div className={styles.btnWrapper}>
          {/* Animated Soundwave Listening Indicator directly above Mic button */}
          {isSpeechActive && (
            <div className={styles.listeningPopover}>
              <div className={styles.soundWaveform}>
                <span className={styles.waveBar1} />
                <span className={styles.waveBar2} />
                <span className={styles.waveBar3} />
              </div>
              <span>Listening...</span>
            </div>
          )}

          <button 
            className={`${styles.floatingBtn} ${isMuted ? styles.mutedBtn : ''} ${!isSpeechSupported ? styles.unsupportedBtn : ''} ${isSpeechActive ? styles.activeMicBtn : ''}`}
            onClick={onMicMuteToggle}
            disabled={isCompleted || !isSpeechSupported}
            aria-label={micTooltipText}
          >
            {isMuted || !isSpeechSupported ? <MicOff size={22} /> : <Mic size={22} />}
          </button>
          <span className={styles.tooltip}>{micTooltipText}</span>
        </div>

        {/* AI Voice */}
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

        {/* Interrupt AI */}
        <div className={styles.btnWrapper}>
          <button 
            className={`${styles.floatingBtn} ${styles.cutoffBtn}`}
            onClick={onInterruptAi}
            disabled={isCompleted}
            aria-label="Interrupt AI Response"
          >
            <StopCircle size={22} />
          </button>
          <span className={styles.tooltip}>Interrupt AI</span>
        </div>

        {/* Transcripts */}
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

        {/* Study Materials */}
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

        {/* Screen & Audio Recorder */}
        {onScreenRecordToggle && (
          <div className={styles.btnWrapper}>
            {showTip && !isRecording && (
              <div className={styles.recordingTipPopover}>
                <span>💡 Tip: You can record this session! Saved to your device.</span>
                <button 
                  className={styles.dismissTipBtn}
                  onClick={() => setShowTip(false)}
                  aria-label="Dismiss tip"
                >
                  <X size={12} />
                </button>
              </div>
            )}
            <button 
              className={`${styles.floatingBtn} ${isRecording ? styles.recordingBtn : ''}`}
              onClick={onScreenRecordToggle}
              aria-label={isRecording ? `Stop Screen Recording (${recordingTimeDisplay})` : 'Start Local Screen Recording'}
              title={isRecording ? `Recording... ${recordingTimeDisplay}` : 'Record Screen & Audio'}
            >
              {isRecording ? <VideoOff size={22} /> : <Video size={22} />}
            </button>
            <span className={styles.tooltip}>
              {isRecording ? `REC ${recordingTimeDisplay}` : 'Record Screen'}
            </span>
          </div>
        )}

        {/* End Call */}
        <div className={styles.btnWrapper}>
          <button 
            className={`${styles.floatingBtn} ${styles.endBtn}`} 
            onClick={onSessionEnd}
            disabled={isCompleted}
            aria-label="End Session & Return"
          >
            <PhoneOff size={18} />
            <span className={styles.endBtnText}>End Call</span>
          </button>
          <span className={styles.tooltip}>End Session</span>
        </div>
      </div>

      {/* 2. Mobile Quick Bar (Mic, Transcripts, Record, End Call, Plus Button) */}
      <div className={styles.mobileQuickBar}>
        {/* 1. Mic */}
        <button 
          className={`${styles.quickBtn} ${isMuted ? styles.quickBtnMuted : ''} ${!isSpeechSupported ? styles.unsupportedBtn : ''}`}
          onClick={onMicMuteToggle}
          disabled={isCompleted || !isSpeechSupported}
          aria-label={micTooltipText}
        >
          {isMuted || !isSpeechSupported ? <MicOff size={22} /> : <Mic size={22} />}
        </button>

        {/* 2. Transcripts */}
        <button 
          className={`${styles.quickBtn} ${isTranscriptOpen ? styles.quickBtnActive : ''}`}
          onClick={onTranscriptPanelToggle}
          aria-label="Toggle Transcripts"
        >
          <FileText size={22} />
        </button>

        {/* 3. Screen Record */}
        {onScreenRecordToggle && (
          <button 
            className={`${styles.quickBtn} ${isRecording ? styles.quickBtnMuted : ''}`}
            onClick={onScreenRecordToggle}
            aria-label="Record Screen"
          >
            {isRecording ? <VideoOff size={22} /> : <Video size={22} />}
          </button>
        )}

        {/* 4. End Call */}
        <button 
          className={`${styles.quickBtn} ${styles.quickBtnEnd}`}
          onClick={onSessionEnd}
          disabled={isCompleted}
          aria-label="End Call"
        >
          <PhoneOff size={20} />
        </button>

        {/* 5. Plus Button (+) */}
        <button 
          className={`${styles.quickBtn} ${styles.quickBtnPlus}`}
          onClick={() => setIsMobileMenuOpen(true)}
          aria-label="All Controls Grid"
        >
          <Plus size={24} />
        </button>
      </div>

      {/* 3. Mobile Grid Sheet Overlay */}
      {isMobileMenuOpen && (
        <>
          <div className={styles.mobileOverlay} onClick={() => setIsMobileMenuOpen(false)} />
          <div className={styles.mobileGridSheet}>
            <div className={styles.sheetHeader}>
              <h3 className={styles.sheetTitle}>All Controls</h3>
              <button 
                className={styles.closeSheetBtn} 
                onClick={() => setIsMobileMenuOpen(false)}
                aria-label="Close menu"
              >
                <X size={18} />
              </button>
            </div>

            <div className={styles.mobileGrid}>
              {/* Mic */}
              <button 
                className={`${styles.gridItem} ${isMuted ? styles.gridItemMuted : ''}`}
                onClick={() => handleGridAction(onMicMuteToggle)}
                disabled={isCompleted || !isSpeechSupported}
              >
                <div className={styles.gridItemIcon}>
                  {isMuted || !isSpeechSupported ? <MicOff size={22} /> : <Mic size={22} />}
                </div>
                <span className={styles.gridItemLabel}>
                  {isMuted || !isSpeechSupported ? 'Mic Off' : 'Mic On'}
                </span>
              </button>

              {/* AI Voice */}
              <button 
                className={`${styles.gridItem} ${isAiMuted ? styles.gridItemMuted : ''}`}
                onClick={() => handleGridAction(onAiVoiceMuteToggle)}
                disabled={isCompleted}
              >
                <div className={styles.gridItemIcon}>
                  {isAiMuted ? <VolumeX size={22} /> : <Volume2 size={22} />}
                </div>
                <span className={styles.gridItemLabel}>
                  {isAiMuted ? 'Voice Off' : 'Voice On'}
                </span>
              </button>

              {/* Interrupt AI */}
              <button 
                className={`${styles.gridItem} ${styles.gridItemInterrupt}`}
                onClick={() => handleGridAction(onInterruptAi)}
                disabled={isCompleted}
              >
                <div className={styles.gridItemIcon}>
                  <StopCircle size={22} />
                </div>
                <span className={styles.gridItemLabel}>Interrupt</span>
              </button>

              {/* Transcripts */}
              <button 
                className={`${styles.gridItem} ${isTranscriptOpen ? styles.gridItemActive : ''}`}
                onClick={() => handleGridAction(onTranscriptPanelToggle)}
              >
                <div className={styles.gridItemIcon}>
                  <FileText size={22} />
                </div>
                <span className={styles.gridItemLabel}>Transcripts</span>
              </button>

              {/* Study Materials */}
              <button 
                className={`${styles.gridItem} ${isDocsOpen ? styles.gridItemActive : ''}`}
                onClick={() => handleGridAction(onStudyMaterialsToggle)}
                disabled={isCompleted}
              >
                <div className={styles.gridItemIcon}>
                  <Paperclip size={22} />
                </div>
                <span className={styles.gridItemLabel}>Materials</span>
              </button>

              {/* Screen & Audio Recorder */}
              {onScreenRecordToggle && (
                <button 
                  className={`${styles.gridItem} ${isRecording ? styles.gridItemMuted : ''}`}
                  onClick={() => handleGridAction(onScreenRecordToggle)}
                >
                  <div className={styles.gridItemIcon}>
                    {isRecording ? <VideoOff size={22} /> : <Video size={22} />}
                  </div>
                  <span className={styles.gridItemLabel}>
                    {isRecording ? `REC ${recordingTimeDisplay}` : 'Record'}
                  </span>
                </button>
              )}

              {/* End Call */}
              <button 
                className={`${styles.gridItem} ${styles.gridItemEnd}`}
                onClick={() => handleGridAction(onSessionEnd)}
                disabled={isCompleted}
              >
                <div className={styles.gridItemIcon}>
                  <PhoneOff size={22} />
                </div>
                <span className={styles.gridItemLabel}>End Call</span>
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
