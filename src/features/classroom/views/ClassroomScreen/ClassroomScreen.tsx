'use client';

import React from 'react';
import { X, HelpCircle } from 'lucide-react';
import { ClassroomScreenProps, AIState } from '../../interfaces/classroom.interface';
import { useClassroom } from '../../hooks/useClassroom';
import { useScreenRecorder } from '../../hooks/useScreenRecorder';
import { ClassroomBorder } from '../../components/ClassroomBorder/ClassroomBorder';
import { ClassroomControls } from '../../components/ClassroomControls/ClassroomControls';
import { ClassroomLoader } from '../../components/ClassroomLoader/ClassroomLoader';
import { ClassroomDisplay } from '../../components/ClassroomDisplay/ClassroomDisplay';
import { ClassroomTranscripts } from '../../components/ClassroomTranscripts/ClassroomTranscripts';
import { SessionCompletedModal } from '../../components/SessionCompletedModal/SessionCompletedModal';
import { TokenLimitModal } from '../../components/TokenLimitModal/TokenLimitModal';
import { ClassroomHelpModal } from '../../components/ClassroomHelpModal/ClassroomHelpModal';
import { SessionFileDropzone } from '@/features/session_setup/components/SessionFileDropzone/SessionFileDropzone';
import { audioRecorderService } from '../../services/audio_recorder.service';
import styles from './ClassroomScreen.module.css';

interface FullscreenDocumentElement extends HTMLElement {
  webkitRequestFullscreen?: () => Promise<void> | void;
}

export const ClassroomScreen: React.FC<ClassroomScreenProps> = ({ sessionId }) => {
  const { state, actions } = useClassroom(sessionId);
  const { isRecording, recordingTimeDisplay, toggleRecording, isSupported: isScreenRecordSupported } = useScreenRecorder();

  React.useEffect(() => {
    const handleActivation = () => {
      // Prime and unlock Web Audio context on first user touch/click (critical for iOS Safari)
      audioRecorderService.unlockAudioContext();

      if (typeof window === 'undefined' || !/Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent)) return;
      
      const docEl = document.documentElement as FullscreenDocumentElement;
      if (!document.fullscreenElement) {
        if (docEl.requestFullscreen) {
          docEl.requestFullscreen().then(() => {
            document.removeEventListener('click', handleActivation);
            document.removeEventListener('touchend', handleActivation);
          }).catch(() => {});
        } else if (docEl.webkitRequestFullscreen) {
          docEl.webkitRequestFullscreen();
          document.removeEventListener('click', handleActivation);
          document.removeEventListener('touchend', handleActivation);
        }
      } else {
        document.removeEventListener('click', handleActivation);
        document.removeEventListener('touchend', handleActivation);
      }
    };

    document.addEventListener('click', handleActivation);
    document.addEventListener('touchend', handleActivation);

    return () => {
      document.removeEventListener('click', handleActivation);
      document.removeEventListener('touchend', handleActivation);
    };
  }, []);

  return (
    <div className={styles.container}>
      {/* Daily Token Limit Reached Modal */}
      {state.isTokenLimitExceeded && (
        <TokenLimitModal
          countdownText={state.resetCountdownFormatted || '00h 00m 00s'}
          onExit={actions.handleExitTokenLimit}
        />
      )}

      {/* Session Completed Popup Modal */}
      {state.isCompleted && (
        <SessionCompletedModal
          onReturn={actions.endSession}
          onViewReport={actions.viewSessionReport}
        />
      )}

      {/* Classroom AI Help & Guide Modal */}
      <ClassroomHelpModal 
        isOpen={state.isHelpOpen} 
        onClose={actions.toggleHelp} 
      />

      {/* Standalone Left Floating AI Guide Button */}
      <button 
        className={styles.sideHelpBtn} 
        onClick={actions.toggleHelp}
        aria-label="Open Learny Labs Guide & Tips"
        title="Learny Labs Tutor Guide & Tips"
      >
        <span className={styles.sideHelpBtnIcon}>
          <HelpCircle size={20} />
        </span>
        <span>Learny Labs Guide</span>
      </button>

      {/* White Border Board & Real Top Status with Ping */}
      <ClassroomBorder 
        aiState={state.aiState}
        status={state.status}
        pingMs={state.pingMs}
        timeConsumedSeconds={state.timeConsumedSeconds}
        maxTimeMinutes={state.maxTimeMinutes}
        isPaused={state.isPaused}
        sessionName={state.sessionName}
        gradeLevel={state.gradeLevel}
        activeQuestion={state.activeQuestion}
        isAiSpeaking={state.isAiSpeaking}
      />

      {/* Apple Siri-Style Fullscreen Centered Loader Overlay while Connecting */}
      {(state.status === 'connecting' || state.aiState === AIState.SETUP) && !state.isCompleted && (
        <ClassroomLoader 
          title="Initializing Classroom"
          subTitle="Loading memory, context & lesson scope..."
        />
      )}

      {/* ── Real-Time Live Speech Caption Pill (Word-by-Word Streaming Feedback) ── */}
      {Boolean(state.interimTranscript) && !state.isCompleted && !state.isPaused && (
        <div className={styles.liveSpeechPill}>
          <div className={styles.speechSoundWave}>
            <span className={styles.speechWaveBar1} />
            <span className={styles.speechWaveBar2} />
            <span className={styles.speechWaveBar3} />
          </div>
          <span className={styles.liveSpeechText}>&ldquo;{state.interimTranscript}&rdquo;</span>
        </div>
      )}

      {/* ── ElevenLabs-Style Clean Floating Thinking Status Pill ── */}
      {state.aiState === AIState.THINKING && !state.isCompleted && !state.isPaused && !state.interimTranscript && (
        <div className={styles.thinkingPill}>
          <div className={styles.thinkingSoundWave}>
            <span className={styles.thinkingWaveBar1} />
            <span className={styles.thinkingWaveBar2} />
            <span className={styles.thinkingWaveBar3} />
          </div>
          <span className={styles.thinkingPillText}>{state.pipelineStepLabel || 'Learny Labs Tutor is thinking...'}</span>
        </div>
      )}

      {/* Main Clean Board Content Area */}
      <div className={styles.displayArea}>
        <ClassroomDisplay 
          sessionId={sessionId} 
          aiState={state.aiState} 
          status={state.status} 
          isPaused={state.isPaused}
          isCompleted={state.isCompleted}
          gridItems={state.gridItems}
          activeQuestion={state.activeQuestion}
          isAiSpeaking={state.isAiSpeaking}
          idleWarningTime={state.idleWarningTime}
          onResume={actions.resumeSession}
          onStayActive={actions.onStayActive}
        />
      </div>

      {/* Floating Control Buttons Bar */}
      <ClassroomControls 
        isMuted={state.isMuted}
        onMicMuteToggle={actions.toggleMute}
        isAiMuted={state.isAiMuted}
        onAiVoiceMuteToggle={actions.toggleAiMute}
        onSessionEnd={actions.endSession}
        onStudyMaterialsToggle={actions.toggleDocs}
        isDocsOpen={state.isDocsOpen}
        onTranscriptPanelToggle={actions.toggleTranscript}
        isTranscriptOpen={state.isTranscriptOpen}
        isCompleted={state.isCompleted}
        onSendUserMessage={actions.sendUserMessage}
        isSpeechSupported={state.isSpeechSupported}
        onInterruptAi={actions.interruptAi}
        onHelpToggle={actions.toggleHelp}
        isHelpOpen={state.isHelpOpen}
        isRecording={isRecording}
        recordingTimeDisplay={recordingTimeDisplay}
        onScreenRecordToggle={toggleRecording}
        isScreenRecordSupported={isScreenRecordSupported}
        isUserSpeaking={state.isUserSpeaking}
        micPermissionNeeded={state.micPermissionNeeded}
        onRequestMicPermission={actions.requestMicPermission}
      />

      {/* Live Transcripts Floating Panel (Bottom-Right) */}
      <ClassroomTranscripts 
        isOpen={state.isTranscriptOpen}
        onTranscriptTurnOff={actions.toggleTranscript}
        onClearTranscripts={actions.clearTranscripts}
        transcripts={state.transcripts}
        onSendUserMessage={actions.sendUserMessage}
        isCompleted={state.isCompleted}
        aiState={state.aiState}
        pipelineStepLabel={state.pipelineStepLabel}
      />

      {/* Study Materials Drawer Overlay */}
      {state.isDocsOpen && (
        <div className={styles.drawerOverlay} onClick={actions.toggleDocs} />
      )}

      {/* Live In-Session Study Materials Drawer */}
      <div className={`${styles.docsDrawer} ${state.isDocsOpen ? styles.docsDrawerOpen : ''}`}>
        <div className={styles.drawerHeader}>
          <h3 className={styles.drawerTitle}>Session Study Materials</h3>
          <button 
            className={styles.closeDrawerBtn} 
            onClick={actions.toggleDocs}
            aria-label="Close Study Materials Drawer"
          >
            <X size={20} />
          </button>
        </div>
        <div className={styles.drawerContent}>
          <SessionFileDropzone 
            documents={state.documents}
            addDocument={actions.addDocument}
            removeDocument={actions.removeDocument}
            sessionId={sessionId}
            projectId={state.projectId}
          />
        </div>
      </div>
    </div>
  );
};
