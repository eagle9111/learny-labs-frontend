'use client';

import React, { useEffect, useState, useRef } from 'react';
import { classroomService, PipelineLogData } from '../../services/classroom.service';
import { AIState } from '../../interfaces/classroom.interface';
import appIcon from '@/assets/logo/learny_labs_icon.png';
import transcriptStyles from '../ClassroomTranscripts/ClassroomTranscripts.module.css';
import styles from './ClassroomPipelinePill.module.css';

export const ClassroomPipelinePill: React.FC = () => {
  const [pipelineData, setPipelineData] = useState<PipelineLogData | null>(null);
  const [aiState, setAiState] = useState<AIState>(AIState.LISTENING);
  const aiStateRef = useRef<AIState>(AIState.LISTENING);

  useEffect(() => {
    aiStateRef.current = aiState;
  }, [aiState]);

  useEffect(() => {
    const unsubLog = classroomService.subscribePipelineLog((data) => {
      if (data.step === 'turn_complete' || data.step === 'pipeline_end') {
        setPipelineData(null);
      } else {
        setPipelineData(data);
      }
    });

    const unsubState = classroomService.subscribeState((newState) => {
      setAiState(newState);
      aiStateRef.current = newState;
      if (newState !== AIState.THINKING) {
        setPipelineData(null);
      }
    });

    return () => {
      unsubLog();
      unsubState();
    };
  }, []);

  const isThinking = aiState === AIState.THINKING || (pipelineData !== null && pipelineData.iconType !== 'complete');
  if (!isThinking) return null;

  const currentLabel = pipelineData?.label || 'Learny Labs Tutor is thinking...';

  return (
    <div className={`${transcriptStyles.messageRow} ${transcriptStyles.aiRow} ${styles.loaderWrapper} ${styles.visible}`}>
      <div className={transcriptStyles.avatar}>
        <img src={appIcon.src} alt="AI" className={transcriptStyles.aiIconImage} />
      </div>
      <div className={transcriptStyles.messageBubble}>
        <div className={transcriptStyles.senderName}>
          Learny Labs Tutor
        </div>
        <div className={`${transcriptStyles.messageText} ${styles.typingBubble}`}>
          <div className={styles.typingIndicator}>
            <span></span>
            <span></span>
            <span></span>
          </div>
          <span className={styles.labelText}>{currentLabel}</span>
        </div>
      </div>
    </div>
  );
};
