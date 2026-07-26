'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, ArrowLeft } from 'lucide-react';
import { useSessionSetup } from '../../hooks/useSessionSetup';
import { SessionBasicInfo } from '../../components/SessionBasicInfo/SessionBasicInfo';
import { SessionPreferences } from '../../components/SessionPreferences/SessionPreferences';
import { SessionFileDropzone } from '../../components/SessionFileDropzone/SessionFileDropzone';
import { SessionTopbar } from '@/core/shared/components/SessionTopbar/SessionTopbar';
import { Session } from '@/core/interfaces/session.interface';
import styles from './SessionSetupScreen.module.css';

interface SessionSetupScreenProps {
  editSession?: Session | null;
  onClose?: () => void;
}

export const SessionSetupScreen: React.FC<SessionSetupScreenProps> = ({ editSession, onClose }) => {
  const router = useRouter();
  const { state, actions } = useSessionSetup(editSession, onClose);

  return (
    <div className={styles.container}>
      <SessionTopbar 
        title={editSession ? "Edit Session" : "New Session"} 
        onBack={() => { if (onClose) onClose(); else router.push('/'); }}
      />
      <div className={styles.content}>
        <div className={styles.leftPane} style={{ borderRight: editSession ? undefined : 'none' }}>

        <form id="setup-form" className={styles.form} onSubmit={actions.saveSessionSettings}>
          <SessionBasicInfo 
            name={state.name}
            learningGoal={state.learningGoal}
            setName={actions.setName}
            setLearningGoal={actions.setLearningGoal}
            disableLearningGoal={!!editSession}
          />

          <SessionPreferences 
            priorKnowledge={state.priorKnowledge}
            language={state.language}
            persona={state.persona}
            maxTimeMinutes={state.maxTimeMinutes}
            setPriorKnowledge={actions.setPriorKnowledge}
            setLanguage={actions.setLanguage}
            setPersona={actions.setPersona}
            setMaxTimeMinutes={actions.setMaxTimeMinutes}
            options={state.options}
            disabled={!!editSession}
          />

          {editSession ? (
            <div className={styles.submitBtnWrapper} title="Upload documents and update session settings.">
              <button type="submit" form="setup-form" className={styles.submitBtn} disabled={state.isLoading}>
                {state.isLoading ? (
                  <>
                    <Loader2 className="animate-spin" size={20} />
                    Starting Session...
                  </>
                ) : (
                  'Start Learning'
                )}
              </button>
              <div className={styles.submitNote}>
                Only name & documents can be changed
              </div>
            </div>
          ) : (
            <button type="submit" form="setup-form" className={styles.submitBtn} disabled={state.isLoading}>
              {state.isLoading ? (
                <>
                  <Loader2 className="animate-spin" size={20} />
                  Creating Session...
                </>
              ) : (
                'Create Session'
              )}
            </button>
          )}
        </form>
      </div>

      {editSession && (
        <div className={styles.rightPane}>
          <h2 className={styles.rightTitle}>Study Materials</h2>
          <SessionFileDropzone 
            documents={state.documents}
            addDocument={actions.addDocument}
            removeDocument={actions.removeDocument}
            sessionId={editSession.id}
          />
        </div>
      )}
      </div>
    </div>
  );
};
