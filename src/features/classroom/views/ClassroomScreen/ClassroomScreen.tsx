'use client';

import React from 'react';
import { X } from 'lucide-react';
import { ClassroomScreenProps, AIState } from '../../interfaces/classroom.interface';
import { useClassroom } from '../../hooks/useClassroom';
import { ClassroomBorder } from '../../components/ClassroomBorder/ClassroomBorder';
import { ClassroomControls } from '../../components/ClassroomControls/ClassroomControls';
import { ClassroomLoader } from '../../components/ClassroomLoader/ClassroomLoader';
import { ClassroomDisplay } from '../../components/ClassroomDisplay/ClassroomDisplay';
import { ClassroomTranscripts } from '../../components/ClassroomTranscripts/ClassroomTranscripts';
import { SessionCompletedModal } from '../../components/SessionCompletedModal/SessionCompletedModal';
import { SessionFileDropzone } from '@/features/session_setup/components/SessionFileDropzone/SessionFileDropzone';
import styles from './ClassroomScreen.module.css';

export const ClassroomScreen: React.FC<ClassroomScreenProps> = ({ sessionId }) => {
  const { state, actions } = useClassroom(sessionId);

  return (
    <div className={styles.container}>
      {/* Session Completed Popup Modal */}
      {state.isCompleted && (
        <SessionCompletedModal onReturn={actions.endSession} />
      )}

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
      />

      {/* Apple Siri-Style Fullscreen Centered Loader Overlay while Connecting */}
      {(state.status === 'connecting' || state.aiState === AIState.SETUP) && !state.isCompleted && (
        <ClassroomLoader 
          title="Initializing Classroom"
          subTitle="Loading memory, context & lesson scope..."
        />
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
      />

      {/* Live Transcripts Floating Panel (Bottom-Right) */}
      <ClassroomTranscripts 
        isOpen={state.isTranscriptOpen}
        onTranscriptTurnOff={actions.toggleTranscript}
        onClearTranscripts={actions.clearTranscripts}
        transcripts={state.transcripts}
        onSendUserMessage={actions.sendUserMessage}
        isCompleted={state.isCompleted}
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
            projectId={state.projectId}
          />
        </div>
      </div>
    </div>
  );
};
