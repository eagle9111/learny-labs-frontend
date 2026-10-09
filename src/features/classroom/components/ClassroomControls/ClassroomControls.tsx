import React, { useState } from 'react';
import { Mic, MicOff, Volume2, VolumeX, BookOpen, MessageSquareText, PhoneOff, Hand, X, Sparkles, Video, VideoOff, ChevronUp, Loader2, Globe, HelpCircle } from 'lucide-react';
import { ClassroomControlsProps } from './interfaces/classroom-controls.interface';
import { useClassroomControls } from './hooks/useClassroomControls';
import { SUPPORTED_SPEECH_LANGUAGES } from '../../interfaces/stt.interface';
import styles from './ClassroomControls.module.css';

/** Google Play Store Material 3 Expressive circular wavy progress path (10 lobes) */
const PLAYSTORE_WAVY_PATH =
  'M 54.20 28.00 C 54.20 29.37, 53.04 30.69, 51.70 31.75 C 50.37 32.82, 49.09 33.65, 48.73 34.74 C 48.38 35.82, 48.93 37.25, 49.38 38.90 C 49.84 40.54, 50.00 42.29, 49.20 43.40 C 48.39 44.51, 46.67 44.90, 44.97 44.97 C 43.27 45.04, 41.74 44.97, 40.81 45.64 C 39.89 46.31, 39.49 47.79, 38.90 49.38 C 38.30 50.98, 37.40 52.49, 36.10 52.92 C 34.79 53.34, 33.18 52.65, 31.75 51.70 C 30.33 50.76, 29.14 49.80, 28.00 49.80 C 26.86 49.80, 25.67 50.76, 24.25 51.70 C 22.82 52.65, 21.21 53.34, 19.90 52.92 C 18.60 52.49, 17.70 50.98, 17.10 49.38 C 16.51 47.79, 16.11 46.31, 15.19 45.64 C 14.26 44.97, 12.73 45.04, 11.03 44.97 C 9.33 44.90, 7.61 44.51, 6.80 43.40 C 6.00 42.29, 6.16 40.54, 6.62 38.90 C 7.07 37.25, 7.62 35.82, 7.27 34.74 C 6.91 33.65, 5.63 32.82, 4.30 31.75 C 2.96 30.69, 1.80 29.37, 1.80 28.00 C 1.80 26.63, 2.96 25.31, 4.30 24.25 C 5.63 23.18, 6.91 22.35, 7.27 21.26 C 7.62 20.18, 7.07 18.75, 6.62 17.10 C 6.16 15.46, 6.00 13.71, 6.80 12.60 C 7.61 11.49, 9.33 11.10, 11.03 11.03 C 12.73 10.96, 14.26 11.03, 15.19 10.36 C 16.11 9.69, 16.51 8.21, 17.10 6.62 C 17.70 5.02, 18.60 3.51, 19.90 3.08 C 21.21 2.66, 22.82 3.35, 24.25 4.30 C 25.67 5.24, 26.86 6.20, 28.00 6.20 C 29.14 6.20, 30.33 5.24, 31.75 4.30 C 33.18 3.35, 34.79 2.66, 36.10 3.08 C 37.40 3.51, 38.30 5.02, 38.90 6.62 C 39.49 8.21, 39.89 9.69, 40.81 10.36 C 41.74 11.03, 43.27 10.96, 44.97 11.03 C 46.67 11.10, 48.39 11.49, 49.20 12.60 C 50.00 13.71, 49.84 15.46, 49.38 17.10 C 48.93 18.75, 48.38 20.18, 48.73 21.26 C 49.09 22.35, 50.37 23.18, 51.70 24.25 C 53.04 25.31, 54.20 26.63, 54.20 28.00 Z';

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
  isEndingSession = false,
  isInputLocked = false,
  isAiLoading = false,
  pipelineStepLabel = null,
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
  onRequestMicPermission,
  isMicConnecting = false,
  isSpeechStreaming = false,
  interimSpeechText = '',
  speechLanguageShortLabel = 'EN',
  onSelectSpeechLanguage,
  isLangMenuOpen = false,
  onToggleLangMenu,
  onCloseLangMenu,
  speechProgressPercent = 0,
  showSpeechProgressRing = false,
  speechTimeRemainingSeconds = 25,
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
  } = useClassroomControls(isMuted, isAiMuted, isSpeechSupported, onSendUserMessage, isMicConnecting, isSpeechStreaming, isInputLocked, isCompleted, isAiLoading, pipelineStepLabel);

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
        {/* Mic with Circular Progress & Small Language Badge */}
        <div className={styles.btnWrapper}>
          <div className={styles.micButtonContainer}>
            {/* Google Play Store Material 3 Circular Wavy Progress Ring (active only when WS is open/streaming) */}
            {isSpeechStreaming && (
              <svg
                className={styles.playStoreWavyRing}
                viewBox="0 0 56 56"
                aria-hidden="true"
              >
                <path
                  className={styles.playStoreWavyPath}
                  d={PLAYSTORE_WAVY_PATH}
                />
              </svg>
            )}

            {/* Circular Progress Bar (Last 10 Seconds of 25s limit) */}
            {showSpeechProgressRing && (
              <>
                <svg className={styles.progressRingSvg} viewBox="0 0 52 52">
                  <circle
                    className={styles.progressRingTrack}
                    cx="26"
                    cy="26"
                    r="23"
                  />
                  <circle
                    className={styles.progressRingFill}
                    cx="26"
                    cy="26"
                    r="23"
                    strokeDasharray="144.51"
                    strokeDashoffset={144.51 - (Math.min(100, Math.max(0, speechProgressPercent)) / 100) * 144.51}
                  />
                </svg>
                <span className={styles.timeRemainingBadge}>
                  {speechTimeRemainingSeconds}s
                </span>
              </>
            )}

            <button
              className={`${styles.floatingBtn} ${isMuted ? styles.mutedBtn : ''} ${!isSpeechSupported ? styles.unsupportedBtn : ''} ${isAiLoading ? styles.loadingMicBtn : isSpeechStreaming ? styles.activeMicBtn : !isMuted ? styles.standbyMicBtn : ''}`}
              onClick={onMicMuteToggle}
              disabled={isInputLocked || isCompleted || !isSpeechSupported || isMicConnecting || isAiLoading}
              aria-label={micTooltipText}
              title={micTooltipText}
            >
              {isMicConnecting || isAiLoading ? (
                <Loader2 size={22} className={styles.spinner} />
              ) : isMuted || !isSpeechSupported ? (
                <MicOff size={22} />
              ) : (
                <Mic size={22} />
              )}
            </button>

            {/* Small Language Selector Badge directly ON the mic button */}
            <button
              type="button"
              className={styles.micLangBadge}
              onClick={(e) => {
                e.stopPropagation();
                onToggleLangMenu?.();
              }}
              disabled={isCompleted}
              aria-label={`Speech Language: ${speechLanguageShortLabel}`}
              title="Select speech language"
            >
              <span>{speechLanguageShortLabel}</span>
              <ChevronUp size={8} className={`${styles.langBadgeChevron} ${isLangMenuOpen ? styles.langChevronRotated : ''}`} />
            </button>

            {isLangMenuOpen && (
              <>
                <div className={styles.langMenuBackdrop} onClick={onCloseLangMenu} />
                <div className={styles.langDropdownMenu}>
                  <div className={styles.langDropdownHeader}>Speech Language</div>
                  {SUPPORTED_SPEECH_LANGUAGES.map((lang) => (
                    <button
                      key={lang.code}
                      type="button"
                      className={`${styles.langDropdownOption} ${lang.shortLabel === speechLanguageShortLabel ? styles.langOptionActive : ''}`}
                      onClick={() => {
                        onSelectSpeechLanguage?.(lang.code);
                        onCloseLangMenu?.();
                      }}
                    >
                      <span>{lang.label}</span>
                      <span className={styles.langOptionShort}>{lang.shortLabel}</span>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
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

        {/* Board & AI Guide */}
        {onHelpToggle && (
          <div className={styles.btnWrapper}>
            <button
              className={`${styles.floatingBtn} ${isHelpOpen ? styles.activeBtn : ''}`}
              onClick={onHelpToggle}
              aria-label="Classroom Board & AI Guide"
              title="Classroom Board & AI Guide"
            >
              <HelpCircle size={22} />
            </button>
            <span className={styles.tooltip}>AI Guide</span>
          </div>
        )}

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

        {/* End Call */}
        <div className={styles.btnWrapper}>
          <button
            className={`${styles.floatingBtn} ${styles.endBtn}`}
            onClick={onSessionEnd}
            disabled={isCompleted || isEndingSession}
            aria-label="End Session & Return"
          >
            {isEndingSession ? <Loader2 size={18} className={styles.spinner} /> : <PhoneOff size={18} />}
            <span className={styles.endBtnText}>{isEndingSession ? 'Ending...' : 'End Call'}</span>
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
          {/* 1. Mic with Progress & Small Language Badge */}
          <div className={styles.micButtonContainer}>
            {/* Google Play Store Material 3 Circular Wavy Progress Ring (active only when WS is open/streaming) */}
            {isSpeechStreaming && (
              <svg
                className={styles.playStoreWavyRing}
                viewBox="0 0 56 56"
                aria-hidden="true"
              >
                <path
                  className={styles.playStoreWavyPath}
                  d={PLAYSTORE_WAVY_PATH}
                />
              </svg>
            )}

            {showSpeechProgressRing && (
              <svg className={styles.progressRingSvg} viewBox="0 0 52 52">
                <circle
                  className={styles.progressRingTrack}
                  cx="26"
                  cy="26"
                  r="23"
                />
                <circle
                  className={styles.progressRingFill}
                  cx="26"
                  cy="26"
                  r="23"
                  strokeDasharray="144.51"
                  strokeDashoffset={144.51 - (Math.min(100, Math.max(0, speechProgressPercent)) / 100) * 144.51}
                />
              </svg>
            )}
            <button
              className={`${styles.quickBtn} ${isMuted ? styles.quickBtnMuted : ''} ${!isSpeechSupported ? styles.unsupportedBtn : ''} ${isAiLoading ? styles.loadingMicBtn : isSpeechStreaming ? styles.activeMicBtn : !isMuted ? styles.standbyMicBtn : ''}`}
              onClick={onMicMuteToggle}
              disabled={isInputLocked || isCompleted || !isSpeechSupported || isMicConnecting || isAiLoading}
              aria-label={micTooltipText}
              title={micTooltipText}
            >
              {isMicConnecting || isAiLoading ? (
                <Loader2 size={22} className={styles.spinner} />
              ) : isMuted || !isSpeechSupported ? (
                <MicOff size={22} />
              ) : (
                <Mic size={22} />
              )}
            </button>

            {/* Small Language Selector Badge directly on mobile mic button */}
            <button
              type="button"
              className={styles.micLangBadge}
              onClick={(e) => {
                e.stopPropagation();
                onToggleLangMenu?.();
              }}
              disabled={isCompleted}
              aria-label={`Speech Language: ${speechLanguageShortLabel}`}
            >
              <span>{speechLanguageShortLabel}</span>
              <ChevronUp size={8} className={`${styles.langBadgeChevron} ${isLangMenuOpen ? styles.langChevronRotated : ''}`} />
            </button>

            {isLangMenuOpen && (
              <>
                <div className={styles.langMenuBackdrop} onClick={onCloseLangMenu} />
                <div className={styles.langDropdownMenu}>
                  <div className={styles.langDropdownHeader}>Speech Language</div>
                  {SUPPORTED_SPEECH_LANGUAGES.map((lang) => (
                    <button
                      key={lang.code}
                      type="button"
                      className={`${styles.langDropdownOption} ${lang.shortLabel === speechLanguageShortLabel ? styles.langOptionActive : ''}`}
                      onClick={() => {
                        onSelectSpeechLanguage?.(lang.code);
                        onCloseLangMenu?.();
                      }}
                    >
                      <span>{lang.label}</span>
                      <span className={styles.langOptionShort}>{lang.shortLabel}</span>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* 2. AI Voice */}
          <button
            className={`${styles.quickBtn} ${isAiMuted ? styles.quickBtnMuted : ''}`}
            onClick={onAiVoiceMuteToggle}
            disabled={isCompleted}
            aria-label={aiVoiceTooltipText}
          >
            {isAiMuted ? <VolumeX size={22} /> : <Volume2 size={22} />}
          </button>

          {/* 3. Transcripts */}
          <button
            className={`${styles.quickBtn} ${isTranscriptOpen ? styles.quickBtnActive : ''}`}
            onClick={onTranscriptPanelToggle}
            aria-label="Toggle Transcripts"
          >
            <MessageSquareText size={22} />
          </button>

          {/* 4. Study Materials */}
          <button
            className={`${styles.quickBtn} ${isDocsOpen ? styles.quickBtnActive : ''}`}
            onClick={onStudyMaterialsToggle}
            disabled={isCompleted}
            aria-label="Toggle Study Materials"
          >
            <BookOpen size={22} />
          </button>

          {/* 5. End Call */}
          <button
            className={`${styles.quickBtn} ${styles.quickBtnEnd}`}
            onClick={onSessionEnd}
            disabled={isCompleted || isEndingSession}
            aria-label="End Call"
          >
            {isEndingSession ? <Loader2 size={20} className={styles.spinner} /> : <PhoneOff size={20} />}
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
                disabled={isCompleted || !isSpeechSupported || isMicConnecting || isInputLocked || isAiLoading}
              >
                <div className={styles.gridItemIcon}>
                  {isMicConnecting ? (
                    <Loader2 size={20} className={styles.spinner} />
                  ) : isMuted || !isSpeechSupported ? (
                    <MicOff size={20} />
                  ) : (
                    <Mic size={20} />
                  )}
                </div>
                <span className={styles.gridItemLabel}>
                  {isMicConnecting ? 'Connecting...' : isMuted || !isSpeechSupported ? 'Mic Off' : 'Mic On'}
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

              {/* 7. Language Selector */}
              <button
                className={styles.gridItem}
                onClick={() => handleGridAction(onToggleLangMenu)}
                disabled={isCompleted}
              >
                <div className={styles.gridItemIcon}>
                  <Globe size={20} />
                </div>
                <span className={styles.gridItemLabel}>Language ({speechLanguageShortLabel})</span>
              </button>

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

