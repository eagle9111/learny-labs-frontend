import React from 'react';
import { ArrowRight, Layers } from 'lucide-react';
import { SessionListItemProps } from './SessionListItem.interface';
import { getSubjectIcon, getLanguageLabel, getThemeClass } from '../../utils/card_helpers';
import styles from './SessionListItem.module.css';

export const SessionListItem: React.FC<SessionListItemProps> = ({ project, onClick }) => {
  const themeClass = getThemeClass(project.name, project.subject, styles);
  const IconComponent = getSubjectIcon(project.name, project.subject);
  const languageLabel = getLanguageLabel(project.language);
  const sessionCount = project.sessions?.length || 0;
  const knowledgeLevel = project.prior_knowledge || 'beginner';
  const displaySubject = project.subject || 'General Study';

  return (
    <div className={styles.listItem} onClick={onClick}>
      <div className={styles.mainCol}>
        <div className={`${styles.iconBox} ${themeClass}`}>
          <IconComponent size={18} />
        </div>
        <div className={styles.infoBlock}>
          <div className={styles.title}>{project.name}</div>
          <div className={styles.subjectText}>{displaySubject}</div>
        </div>
      </div>

      <div className={styles.pillsCol}>
        <span className={styles.metaPill}>
          <Layers size={13} /> {sessionCount} {sessionCount === 1 ? 'Session' : 'Sessions'}
        </span>
        <span className={styles.langPill}>{languageLabel}</span>
        <span className={styles.levelPill}>{knowledgeLevel}</span>
      </div>

      <div className={styles.actionsCol}>
        <button className={styles.launchBtn} onClick={onClick} title="Open Project">
          <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
};
