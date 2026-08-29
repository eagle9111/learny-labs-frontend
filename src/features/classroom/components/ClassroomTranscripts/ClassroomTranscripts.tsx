import React, { useState } from 'react';
import { X, Bot, User, MessageSquare, Trash2, Send, BookOpen } from 'lucide-react';
import { ClassroomTranscriptsProps } from './interfaces/classroom-transcripts.interface';
import { useClassroomTranscripts } from './hooks/useClassroomTranscripts';
import { TextFormattingService } from '@/core/services/text_formatting.service';
import { ClassroomPipelinePill } from '../ClassroomPipelinePill/ClassroomPipelinePill';
import appIcon from '@/assets/logo/learny_labs_icon.png';
import styles from './ClassroomTranscripts.module.css';

export const ClassroomTranscripts: React.FC<ClassroomTranscriptsProps> = ({
  isOpen,
  onTranscriptTurnOff,
  onClearTranscripts,
  transcripts,
  onSendUserMessage,
  isCompleted = false
}) => {
  const { bottomRef } = useClassroomTranscripts(isOpen, transcripts);
  const [inputText, setInputText] = useState('');

  if (!isOpen) return null;

  const handleSubmitText = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!inputText.trim() || !onSendUserMessage || isCompleted) return;
    onSendUserMessage(inputText.trim());
    setInputText('');
  };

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
          transcripts.map((item) => (
            <div 
              key={item.id} 
              className={`${styles.messageRow} ${item.sender === 'user' ? styles.userRow : styles.aiRow} ${item.isInterim ? styles.interimRow : ''}`}
            >
              <div className={styles.avatar}>
                {item.sender === 'user' ? <User size={14} /> : <img src={appIcon.src} alt="AI" className={styles.aiIconImage} />}
              </div>
              <div className={styles.messageBubble}>
                <div className={styles.senderName}>
                  {item.sender === 'user' ? 'You' : 'Learny Labs Tutor'}
                  <span className={styles.timestamp}>
                    {item.isInterim ? 'Live...' : item.timestamp}
                  </span>
                  {item.sender === 'ai' && (item.explanation || item.messageType === 'explanation' || item.messageType === 'combined') && (
                    <span className={styles.boardSourceBadge}>
                      <BookOpen size={11} />
                      Reading from Board
                    </span>
                  )}
                </div>
                <div className={styles.messageText}>{TextFormattingService.formatForDisplay(item.text)}</div>
              </div>
            </div>
          ))
        )}
        <ClassroomPipelinePill />
        <div ref={bottomRef} />
      </div>

      {/* Direct Text Input Form inside Transcripts Footer */}
      <form onSubmit={handleSubmitText} className={styles.inputForm}>
        <div className={styles.inputWrapper}>
          <input 
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Type a message or question..."
            className={`${styles.textInput} ${inputText.length > 400 ? styles.textInputWithCounter : ''}`}
            disabled={isCompleted}
            maxLength={500}
            aria-label="Type message"
          />
          {inputText.length > 400 && (
            <span className={`${styles.charCounter} ${inputText.length >= 500 ? styles.charCounterDanger : ''}`}>
              {inputText.length}/500
            </span>
          )}
        </div>
        <button 
          type="submit" 
          className={styles.sendBtn}
          disabled={isCompleted || !inputText.trim()}
          aria-label="Send Message"
        >
          <Send size={16} />
        </button>
      </form>
    </div>
  );
};
