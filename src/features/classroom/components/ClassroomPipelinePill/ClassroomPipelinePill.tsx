'use client';

import React, { useEffect, useState } from 'react';
import { Sparkles, Brain, Cpu, Search, Image as ImageIcon, FileText, Layers, CheckCircle2 } from 'lucide-react';
import { classroomService, PipelineLogData } from '../../services/classroom.service';
import { AIState } from '../../interfaces/classroom.interface';
import appIcon from '@/assets/logo/learny_labs_icon.png';
import transcriptStyles from '../ClassroomTranscripts/ClassroomTranscripts.module.css';
import styles from './ClassroomPipelinePill.module.css';

export const ClassroomPipelinePill: React.FC = () => {
  const [pipelineData, setPipelineData] = useState<PipelineLogData | null>(null);
  const [isVisible, setIsVisible] = useState<boolean>(false);
  const [aiState, setAiState] = useState<AIState>(AIState.LISTENING);
  const aiStateRef = React.useRef<AIState>(AIState.LISTENING);

  useEffect(() => {
    aiStateRef.current = aiState;
  }, [aiState]);

  useEffect(() => {
    const unsubLog = classroomService.subscribePipelineLog((data) => {
      if (data.step === 'turn_complete' || data.step === 'pipeline_end') {
        setIsVisible(false);
        setPipelineData(null);
      } else if (aiStateRef.current !== AIState.SPEAKING && aiStateRef.current !== AIState.LISTENING) {
        setPipelineData(data);
        setIsVisible(true);
      } else if (data.step === 'pipeline_start' || data.step === 'thinking') {
        setPipelineData(data);
        setIsVisible(true);
      }
    });

    const unsubState = classroomService.subscribeState((newState) => {
      setAiState(newState);
      aiStateRef.current = newState;
      if (newState === AIState.THINKING) {
        setIsVisible(true);
      } else if (newState === AIState.SPEAKING || newState === AIState.LISTENING) {
        setIsVisible(false);
        setPipelineData(null);
      }
    });

    return () => {
      unsubLog();
      unsubState();
    };
  }, []);

  const showLoader = isVisible || aiState === AIState.THINKING;
  if (!showLoader) return null;

  const currentLabel = pipelineData?.label || 'Thinking...';

  return (
    <div className={`${transcriptStyles.messageRow} ${transcriptStyles.aiRow} ${styles.loaderWrapper} ${styles.visible}`}>
      <div className={transcriptStyles.avatar}>
        <img src={appIcon.src} alt="AI" className={transcriptStyles.aiIconImage} />
      </div>
      <div className={transcriptStyles.messageBubble}>
        <div className={transcriptStyles.senderName}>
          AI Tutor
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
