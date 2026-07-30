import React, { useState } from 'react';
import { Search, MessageSquare, Bot, User, Clock } from 'lucide-react';
import { SessionTranscript } from '@/core/interfaces/session.interface';
import { TextFormattingService } from '@/core/services/text_formatting.service';
import styles from './SessionLogs.module.css';

interface SessionLogsProps {
  transcripts: SessionTranscript[];
  isLoading?: boolean;
}

export const SessionLogs: React.FC<SessionLogsProps> = ({ transcripts, isLoading }) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredTranscripts = transcripts.filter(t => 
    t.text.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatTime = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '';
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.titleSection}>
          <MessageSquare className={styles.headerIcon} size={20} />
          <h2 className={styles.title}>Interaction Logs</h2>
        </div>
        
        <div className={styles.searchWrapper}>
          <Search className={styles.searchIcon} size={16} />
          <input 
            type="text" 
            placeholder="Search log history..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={styles.searchInput}
          />
        </div>
      </div>

      <div className={styles.logList}>
        {isLoading ? (
          <div className={styles.emptyState}>Loading logs...</div>
        ) : filteredTranscripts.length === 0 ? (
          <div className={styles.emptyState}>
            {searchQuery ? 'No matching logs found.' : 'No interaction history available yet.'}
          </div>
        ) : (
          filteredTranscripts.map((t) => (
            <div 
              key={t.id} 
              className={`${styles.logRow} ${t.sender === 'ai' ? styles.aiRow : styles.userRow}`}
            >
              <div className={styles.avatarSection}>
                {t.sender === 'ai' ? (
                  <div className={styles.aiAvatar} title="Tutor">
                    <Bot size={16} />
                  </div>
                ) : (
                  <div className={styles.userAvatar} title="Student">
                    <User size={16} />
                  </div>
                )}
              </div>

              <div className={styles.messageContent}>
                <div className={styles.messageHeader}>
                  <span className={styles.senderName}>
                    {t.sender === 'ai' ? 'Learny Labs Tutor' : 'Student'}
                  </span>
                  {t.created_at && (
                    <span className={styles.timestamp}>
                      <Clock size={10} style={{ marginRight: '3px' }} />
                      {formatTime(t.created_at)}
                    </span>
                  )}
                </div>
                <p className={styles.messageText}>{TextFormattingService.formatForDisplay(t.text)}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
