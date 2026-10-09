import React from 'react';
import Image from 'next/image';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import 'katex/dist/katex.min.css';
import learnyLabsLogo from '@/assets/logo/learny_labs_icon.png';
import { ClassroomBorderProps } from './interfaces/classroom-border.interface';
import { AIState } from '../../interfaces/classroom.interface';
import { useClassroomBorder } from './hooks/useClassroomBorder';
import { Chip } from '@/core/shared/components/Chip/Chip';
import styles from './ClassroomBorder.module.css';

export const ClassroomBorder: React.FC<ClassroomBorderProps> = ({ 
  sessionName, 
  gradeLevel,
  timeConsumedSeconds,
  maxTimeMinutes,
  isPaused,
  aiState,
  status,
  pingMs,
  activeQuestion,
}) => {
  const { formattedDate, sessionInfo, timeDisplay, timeLabel } = useClassroomBorder(
    aiState || AIState.LISTENING,
    status || 'connected',
    { gradeLevel, timeConsumedSeconds, maxTimeMinutes }
  );

  const isLive = status === 'connected';

  return (
    <header className={styles.headerContainer} role="banner">
      {/* Primary Navigation Bar */}
      <div className={styles.minimalHeader}>
        {/* Left side: Logo & Brand & Session Info */}
        <div className={styles.headerLeft}>
          <Image src={learnyLabsLogo} alt="Learny Labs Logo" width={26} height={26} priority className={styles.logoImage} />
          <span className={styles.brandName}>Learny Labs</span>
          
          {sessionInfo && (
            <>
              <div className={styles.divider} />
              <span className={styles.sessionInfo}>
                {sessionInfo}
                {sessionName && !['null', 'undefined', 'none'].includes(sessionName.trim().toLowerCase()) ? ` • ${sessionName.trim()}` : ''}
              </span>
            </>
          )}
        </div>

        {/* Right side: Unified Status Chips & Metadata */}
        <div className={styles.headerRight}>
          {/* Live Ping / Paused Status Chip */}
          <Chip variant="subtle" size="sm" dot className={styles.pingChip}>
            {isPaused ? 'Paused' : isLive ? (pingMs && pingMs > 0 ? `${pingMs}ms` : 'Connected') : 'Connecting'}
          </Chip>

          {/* Session Timer Chip */}
          {timeDisplay && (
            <Chip variant="subtle" size="sm" className={styles.timerChip}>
              {timeLabel && <span className={styles.timeLabel}>{timeLabel} </span>}
              <span className={styles.timeDigits}>{timeDisplay}</span>
            </Chip>
          )}

          <span className={styles.dateDisplay}>
            <div className={styles.divider} />
            {formattedDate}
          </span>
        </div>
      </div>

      {/* Integrated Question / Topic Sub-Header Bar */}
      {activeQuestion && activeQuestion.trim() && !['null', 'undefined', 'none'].includes(activeQuestion.trim().toLowerCase()) && (
        <div className={styles.questionSubHeader}>
          <div className={styles.questionLeft}>
            <span className={styles.questionMark}>
              {/^(?:topic|section):/i.test(activeQuestion.trim()) ? 'Topic' : 'Question'}
            </span>
            <div className={styles.questionText}>
              <ReactMarkdown
                remarkPlugins={[remarkGfm, remarkMath]}
                rehypePlugins={[[rehypeKatex, { throwOnError: false, strict: false, trust: true }]]}
                components={{
                  p: ({ children }) => <>{children}</>,
                  strong: ({ children }) => <strong className={styles.questionStrong}>{children}</strong>,
                  em: ({ children }) => <em className={styles.questionEm}>{children}</em>,
                  code: ({ children }) => <code className={styles.questionCode}>{children}</code>,
                }}
              >
                {activeQuestion.replace(/^(?:topic|section):\s*/i, '')}
              </ReactMarkdown>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
