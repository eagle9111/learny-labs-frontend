import React from 'react';
import { X, User, MessageSquare, Trash2, Send, Square, BookOpen, Loader2, CheckCheck } from 'lucide-react';
import { ClassroomTranscriptsProps } from './interfaces/classroom-transcripts.interface';
import { useClassroomTranscripts } from './hooks/useClassroomTranscripts';
import { TextFormattingService } from '@/core/services/text_formatting.service';
import { AIState } from '../../interfaces/classroom.interface';
import appIcon from '@/assets/logo/learny_labs_icon.png';
import styles from './ClassroomTranscripts.module.css';

export const ClassroomTranscripts: React.FC<ClassroomTranscriptsProps> = ({
  isOpen,
  onTranscriptTurnOff,
  onClearTranscripts,
  transcripts,
  onSendUserMessage,
  onInterruptAi,
  isCompleted = false,
  isInputLocked = false,
  isAiLoading = false,
  aiState,
  pipelineStepLabel,
}) => {
  const isThinking = aiState === AIState.THINKING;
  const isLocked = isCompleted || isInputLocked || isAiLoading || isThinking;

  const {
    bottomRef,
    inputText,
    setInputText,
    handleSubmitText,
    handleTerminate,
  } = useClassroomTranscripts(isOpen, transcripts, onSendUserMessage, onInterruptAi, isLocked);

  if (!isOpen) return null;

  // Identify the last user message to show sending spinner vs sent checkmark
  const lastUserIndex = transcripts.map((t) => t.sender).lastIndexOf('user');

  return (
    <div className={styles.transcriptCard}>
      <div className={styles.cardHeader}>
        <div className={styles.headerTitleGroup}>
          <MessageSquare size={18} className={styles.headerIcon} />
          <h3 className={styles.cardTitle}>Live Transcripts</h3>
        </div>
        <div className={styles.headerActions}>
          {onClearTranscripts && transcripts.length > 0 && (
            <button 
              className={styles.clearBtn} 
              onClick={onClearTranscripts}
              aria-label="Clear All Transcripts"
              title="Clear All Transcripts"
            >
              <Trash2 size={15} />
              <span>Clear All</span>
            </button>
          )}
          <button 
            className={styles.closeBtn} 
            onClick={onTranscriptTurnOff}
            aria-label="Close Live Transcripts"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      <div className={styles.messagesArea}>
        {transcripts.length === 0 ? (
          <div className={styles.emptyState}>
            <div className={styles.emptyStateLogoWrapper}>
              <img src={appIcon.src} alt="Learny Labs" className={styles.emptyStateLogo} />
            </div>
            <p className={styles.emptyStateText}>Live conversation transcript will appear here as you speak with your Learny Labs tutor.</p>
          </div>
        ) : (
          transcripts.map((item, index) => {
            const isLatestSendingUser = item.sender === 'user' && index === lastUserIndex && isThinking;

            return (
              <div 
                key={item.id} 
                className={`${styles.messageRow} ${item.sender === 'user' ? styles.userRow : styles.aiRow} ${item.isInterim ? styles.interimRow : ''}`}
              >
                <div className={styles.avatar}>
                  {item.sender === 'user' ? <User size={14} /> : <img src={appIcon.src} alt="AI" className={styles.aiIconImage} />}
                </div>
                <div className={styles.messageBubble}>
                  <div className={styles.senderName}>
                    <span>{item.sender === 'user' ? 'You' : 'Learny Labs Tutor'}</span>
                    {item.sender === 'ai' && (item.explanation || item.messageType === 'explanation' || item.messageType === 'combined') && (
                      <span className={styles.boardSourceBadge}>
                        <BookOpen size={11} />
                        Reading from Board
                      </span>
                    )}
                  </div>
                  <div className={styles.messageText}>
                    <div className={styles.messageContent}>
                      {TextFormattingService.formatForDisplay(item.text)}
                    </div>
                    <div className={styles.bubbleFooter}>
                      {!item.isInterim && item.timestamp && (
                        <span className={styles.bubbleTime}>
                          {item.timestamp}
                        </span>
                      )}
                      {item.sender === 'user' && (
                        (item.isInterim || isLatestSendingUser) ? (
                          <Loader2 size={11} className={styles.statusSpinner} />
                        ) : (
                          <CheckCheck size={13} className={styles.statusCheckIcon} />
                        )
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
        {(isThinking || isAiLoading) && (
          <div className={`${styles.messageRow} ${styles.aiRow}`}>
            <div className={styles.avatar}>
              <img src={appIcon.src} alt="AI" className={styles.aiIconImage} />
            </div>
            <div className={`${styles.messageBubble} ${styles.thinkingBubble}`}>
              <div className={styles.senderName}>
                <span>Learny Labs Tutor</span>
              </div>
              <div className={styles.thinkingBubbleCard}>
                <Loader2 size={13} className={styles.thinkingSpinner} />
                <span className={styles.thinkingText}>{pipelineStepLabel || 'Tutor is thinking…'}</span>
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Direct Text Input Form inside Transcripts Footer */}
      <form onSubmit={handleSubmitText} className={styles.inputForm}>
        <div className={styles.inputWrapper}>
          <input 
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={
              isCompleted
                ? 'Session completed'
                : (isAiLoading || isThinking)
                ? (pipelineStepLabel || 'Tutor is responding…')
                : 'Type a message or question...'
            }
            className={`${styles.textInput} ${inputText.length > 400 ? styles.textInputWithCounter : ''}`}
            disabled={isLocked}
            maxLength={500}
            aria-label={isLocked ? 'Input locked while tutor is responding' : 'Type message'}
          />
          {inputText.length > 400 && (
            <span className={`${styles.charCounter} ${inputText.length >= 500 ? styles.charCounterDanger : ''}`}>
              {inputText.length}/500
            </span>
          )}
        </div>
        {isAiLoading || isThinking ? (
          <button 
            type="button" 
            className={styles.terminateBtn}
            onClick={handleTerminate}
            aria-label="Terminate AI Response"
            title="Terminate response"
          >
            <Square size={13} className={styles.terminateIcon} fill="currentColor" />
          </button>
        ) : (
          <button 
            type="submit" 
            className={styles.sendBtn}
            disabled={isLocked || !inputText.trim()}
            aria-label="Send Message"
            title={isLocked ? 'Input locked while tutor is responding' : 'Send message'}
          >
            <Send size={16} />
          </button>
        )}
      </form>
    </div>
  );
};

