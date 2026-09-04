'use client';

import React, { useEffect, useState } from 'react';
import { classroomService, PipelineLogData } from '../../services/classroom.service';
import { AIState } from '../../interfaces/classroom.interface';
import appIcon from '@/assets/logo/learny_labs_icon.png';
import transcriptStyles from '../ClassroomTranscripts/ClassroomTranscripts.module.css';
import styles from './ClassroomPipelinePill.module.css';

interface ClassroomPipelinePillProps {
  isThinking?: boolean;
  label?: string | null;
}

export const ClassroomPipelinePill: React.FC<ClassroomPipelinePillProps> = ({
  isThinking: propIsThinking,
  label: propLabel,
}) => {
  const [pipelineData, setPipelineData] = useState<PipelineLogData | null>(null);
  const [serviceAiState, setServiceAiState] = useState<AIState>(AIState.LISTENING);

  useEffect(() => {
    const unsubLog = classroomService.subscribePipelineLog((data) => {
      if (data.step === 'turn_complete' || data.step === 'pipeline_end') {
        setPipelineData(null);
      } else {
        setPipelineData(data);
      }
    });

    const unsubState = classroomService.subscribeState((newState) => {
      setServiceAiState(newState);
      if (newState !== AIState.THINKING) {
        setPipelineData(null);
      }
    });

    return () => {
      unsubLog();
      unsubState();
    };
  }, []);

  const isThinking =
    propIsThinking ??
    (serviceAiState === AIState.THINKING ||
      (pipelineData !== null && pipelineData.iconType !== 'complete'));

  if (!isThinking) return null;

  const currentLabel =
    propLabel ||
    pipelineData?.label ||
    'Learny Labs Tutor is thinking...';

  return (
    <div className={`${transcriptStyles.messageRow} ${transcriptStyles.aiRow} ${styles.loaderWrapper}`}>
      <div className={transcriptStyles.avatar}>
        <img src={appIcon.src} alt="AI" className={transcriptStyles.aiIconImage} />
      </div>
      <div className={transcriptStyles.messageBubble}>
        <div className={transcriptStyles.senderName}>Learny Labs Tutor</div>
        <div className={styles.thinkingBubble}>
          <div className={styles.typingIndicator}>
            <span className={styles.dot}></span>
            <span className={styles.dot}></span>
            <span className={styles.dot}></span>
          </div>
          <span className={styles.labelText}>{currentLabel}</span>
        </div>
      </div>
    </div>
  );
};
