import React from 'react';
import { Globe, Clock, FileText } from 'lucide-react';
import { Session } from '@/core/interfaces/session.interface';
import styles from './SessionCard.module.css';

interface SessionCardProps {
  session: Session;
  onClick: () => void;
}

export const SessionCard: React.FC<SessionCardProps> = ({ session, onClick }) => {
  return (
    <div className={styles.card} onClick={onClick}>
      <div className={styles.cardHeader}>
        <h3 className={styles.cardTitle}>{session.name}</h3>
        <span className={styles.cardBadge}>{session.prior_knowledge}</span>
      </div>
      
      <div className={styles.cardBody}>
        {session.learning_goal && (
          <div className={styles.cardDetail} style={{ fontStyle: 'italic', marginBottom: '8px' }}>
            &quot;{session.learning_goal}&quot;
          </div>
        )}
        <div className={styles.cardDetail}>
          <Globe size={16} /> {session.language.charAt(0).toUpperCase() + session.language.slice(1)}
          {session.tutor_persona && ` (${session.tutor_persona})`}
        </div>
        <div className={styles.cardDetail}>
          <Clock size={16} /> {session.max_time_minutes} minutes
        </div>
        <div className={styles.cardDetail}>
          <FileText size={16} /> {session.documents?.length || 0} Documents
        </div>
      </div>
    </div>
  );
};
