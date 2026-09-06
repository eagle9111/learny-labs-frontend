import React, { useState } from 'react';
import { Mic, MicOff, Volume2, VolumeX, BookOpen, MessageSquareText, PhoneOff, Hand, X, Sparkles, Video, VideoOff, Maximize, Minimize } from 'lucide-react';
import { ClassroomControlsProps } from './interfaces/classroom-controls.interface';
import { useClassroomControls } from './hooks/useClassroomControls';
import { useFullscreen } from '../../hooks/useFullscreen';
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
  isScreenRecordSupported = true,
  isUserSpeaking = false,
  micPermissionNeeded = false,
  onRequestMicPermission
}) => {
  const {
    micTooltipText,
    aiVoiceTooltipText,
    isMobileMenuOpen,
    toggleMobileMenu,
    closeMobileMenu,
    handleGridAction,
    handleQuickBarTouchStart,
    handleQuickBarTouchMove,
    handleQuickBarTouchEnd,
    handleSheetTouchStart,
    handleSheetTouchMove,
    handleSheetTouchEnd
  } = useClassroomControls(isMuted, isAiMuted, isSpeechSupported, onSendUserMessage);

  const { isFullscreen, isSupported: isFullscreenSupported, toggleFullscreen } = useFullscreen();

  const isSpeechActive = !isMuted && isSpeechSupported && isUserSpeaking;

  return (
    <div className={styles.controlsContainer}>
      {/* Tap to Enable Microphone Banner (Direct User Gesture for Mobile/Desktop) */}
      {micPermissionNeeded && (
        <button
          className={styles.micPermissionBanner}
          onClick={onRequestMicPermission || onMicMuteToggle}
          type="button"
          aria-label="Microphone permission required. Tap to enable."
        >
          <Mic size={16} />
          <span>Tap to enable microphone</span>
        </button>
      )}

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
            <Hand size={22} />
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
            <MessageSquareText size={22} />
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
            <BookOpen size={22} />
          </button>
          <span className={styles.tooltip}>Study Materials</span>
        </div>

        {/* Screen & Audio Recorder */}
        {onScreenRecordToggle && (
          <div className={styles.btnWrapper}>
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

        {/* Fullscreen Toggle */}
        {isFullscreenSupported && (
          <div className={styles.btnWrapper}>
            <button
              className={`${styles.floatingBtn} ${isFullscreen ? styles.activeBtn : ''}`}
              onClick={toggleFullscreen}
              aria-label={isFullscreen ? 'Exit Full Screen' : 'Enter Full Screen'}
              title={isFullscreen ? 'Exit Full Screen' : 'Full Screen'}
            >
              {isFullscreen ? <Minimize size={20} /> : <Maximize size={20} />}
            </button>
            <span className={styles.tooltip}>
              {isFullscreen ? 'Exit Full Screen' : 'Full Screen'}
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

      {/* 2. Mobile Quick Bar (Mic, Transcripts, Record, End Call + Swipe Up) */}
      <div 
        className={styles.mobileQuickBar}
        onTouchStart={handleQuickBarTouchStart}
        onTouchMove={handleQuickBarTouchMove}
        onTouchEnd={handleQuickBarTouchEnd}
      >
        <div 
          className={styles.swipeIndicatorBar}
          onClick={toggleMobileMenu}
          role="button"
          aria-label="Toggle All Controls"
        >
          <span className={styles.swipeHandle} />
        </div>

        <div className={styles.quickBarButtonsRow}>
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
            <MessageSquareText size={22} />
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

          {/* 4. Fullscreen (One-tap on Mobile) */}
          {isFullscreenSupported && (
            <button
              className={`${styles.quickBtn} ${isFullscreen ? styles.quickBtnActive : ''}`}
              onClick={toggleFullscreen}
              aria-label={isFullscreen ? 'Exit Full Screen' : 'Full Screen'}
              title={isFullscreen ? 'Exit Full Screen' : 'Full Screen'}
            >
              {isFullscreen ? <Minimize size={20} /> : <Maximize size={20} />}
            </button>
          )}

          {/* 5. End Call */}
          <button
            className={`${styles.quickBtn} ${styles.quickBtnEnd}`}
            onClick={onSessionEnd}
            disabled={isCompleted}
            aria-label="End Call"
          >
            <PhoneOff size={20} />
          </button>
        </div>
      </div>

      {/* 3. Mobile Grid Sheet Overlay */}
      {isMobileMenuOpen && (
        <>
          <div className={styles.mobileOverlay} onClick={closeMobileMenu} />
          <div 
            className={styles.mobileGridSheet}
            onTouchStart={handleSheetTouchStart}
            onTouchMove={handleSheetTouchMove}
            onTouchEnd={handleSheetTouchEnd}
          >
            <div 
              className={styles.swipeIndicatorBar}
              onClick={toggleMobileMenu}
              role="button"
              aria-label="Toggle All Controls"
            >
              <span className={styles.swipeHandle} />
            </div>

            <div className={styles.sheetHeader}>
              <h3 className={styles.sheetTitle}>All Controls</h3>
              <button
                className={styles.closeSheetBtn}
                onClick={closeMobileMenu}
                aria-label="Close menu"
              >
                <X size={18} />
              </button>
            </div>

            <div className={styles.mobileGrid}>
              {/* 1. Mic */}
              <button
                className={`${styles.gridItem} ${isMuted ? styles.gridItemMuted : ''}`}
                onClick={() => handleGridAction(onMicMuteToggle)}
                disabled={isCompleted || !isSpeechSupported}
              >
                <div className={styles.gridItemIcon}>
                  {isMuted || !isSpeechSupported ? <MicOff size={20} /> : <Mic size={20} />}
                </div>
                <span className={styles.gridItemLabel}>
                  {isMuted || !isSpeechSupported ? 'Mic Off' : 'Mic On'}
                </span>
              </button>

              {/* 2. AI Voice */}
              <button
                className={`${styles.gridItem} ${isAiMuted ? styles.gridItemMuted : ''}`}
                onClick={() => handleGridAction(onAiVoiceMuteToggle)}
                disabled={isCompleted}
              >
                <div className={styles.gridItemIcon}>
                  {isAiMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
                </div>
                <span className={styles.gridItemLabel}>
                  {isAiMuted ? 'Voice Off' : 'Voice On'}
                </span>
              </button>

              {/* 3. Transcripts */}
              <button
                className={`${styles.gridItem} ${isTranscriptOpen ? styles.gridItemActive : ''}`}
                onClick={() => handleGridAction(onTranscriptPanelToggle)}
              >
                <div className={styles.gridItemIcon}>
                  <MessageSquareText size={20} />
                </div>
                <span className={styles.gridItemLabel}>Transcripts</span>
              </button>

              {/* 4. Study Materials */}
              <button
                className={`${styles.gridItem} ${isDocsOpen ? styles.gridItemActive : ''}`}
                onClick={() => handleGridAction(onStudyMaterialsToggle)}
                disabled={isCompleted}
              >
                <div className={styles.gridItemIcon}>
                  <BookOpen size={20} />
                </div>
                <span className={styles.gridItemLabel}>Materials</span>
              </button>

              {/* 5. Screen & Audio Recorder */}
              {onScreenRecordToggle && (
                <button
                  className={`${styles.gridItem} ${isRecording ? styles.gridItemMuted : ''}`}
                  onClick={() => handleGridAction(onScreenRecordToggle)}
                >
                  <div className={styles.gridItemIcon}>
                    {isRecording ? <VideoOff size={20} /> : <Video size={20} />}
                  </div>
                  <span className={styles.gridItemLabel}>
                    {isRecording ? `REC ${recordingTimeDisplay}` : 'Record'}
                  </span>
                </button>
              )}

              {/* 6. AI Guide & Help */}
              {onHelpToggle && (
                <button
                  className={`${styles.gridItem} ${isHelpOpen ? styles.gridItemActive : ''}`}
                  onClick={() => handleGridAction(onHelpToggle)}
                >
                  <div className={styles.gridItemIcon}>
                    <Sparkles size={20} />
                  </div>
                  <span className={styles.gridItemLabel}>AI Guide</span>
                </button>
              )}

              {/* 7. Fullscreen Mode */}
              {isFullscreenSupported && (
                <button
                  className={`${styles.gridItem} ${isFullscreen ? styles.gridItemActive : ''}`}
                  onClick={() => handleGridAction(toggleFullscreen)}
                >
                  <div className={styles.gridItemIcon}>
                    {isFullscreen ? <Minimize size={20} /> : <Maximize size={20} />}
                  </div>
                  <span className={styles.gridItemLabel}>
                    {isFullscreen ? 'Exit Full' : 'Full Screen'}
                  </span>
                </button>
              )}

              {/* 8. Interrupt AI */}
              <button
                className={`${styles.gridItem} ${styles.gridItemInterrupt}`}
                onClick={() => handleGridAction(onInterruptAi)}
                disabled={isCompleted}
              >
                <div className={styles.gridItemIcon}>
                  <Hand size={20} />
                </div>
                <span className={styles.gridItemLabel}>Interrupt</span>
              </button>

              {/* 8. End Call */}
              <button
                className={`${styles.gridItem} ${styles.gridItemEnd}`}
                onClick={() => handleGridAction(onSessionEnd)}
                disabled={isCompleted}
              >
                <div className={styles.gridItemIcon}>
                  <PhoneOff size={20} />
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

