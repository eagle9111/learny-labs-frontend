import React, { useState, useRef, useEffect } from 'react';
import { MoreHorizontal, Pencil, Trash2, ArrowRight, Layers, Clock } from 'lucide-react';
import { SessionCardProps } from './SessionCard.interface';
import { getSubjectIcon, getLanguageLabel, getTimeAgo, getThemeClass } from '../../utils/card_helpers';
import styles from './SessionCard.module.css';

export const SessionCard: React.FC<SessionCardProps> = ({ project, onClick, onEdit, onDelete }) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const themeClass = getThemeClass(project.name, project.subject, styles);
  const IconComponent = getSubjectIcon(project.name, project.subject);
  const languageLabel = getLanguageLabel(project.language);
  const sessionCount = project.sessions?.length || 0;
  const knowledgeLevel = project.prior_knowledge || 'beginner';
  const displaySubject = project.subject || 'General Study';
  const realTimeAgo = getTimeAgo(project.updated_at || project.created_at);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    if (isDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isDropdownOpen]);

  const handleMenuClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsDropdownOpen(!isDropdownOpen);
  };

  const handleEditClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsDropdownOpen(false);
    onEdit?.();
  };

  const handleDeleteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsDropdownOpen(false);
    onDelete?.();
  };

  return (
    <div className={styles.cardContainer} onClick={onClick}>
      {/* Header Banner */}
      <div className={styles.cardBanner}>
        <div className={styles.iconGroup}>
          <div className={`${styles.iconBadge} ${themeClass}`}>
            <IconComponent size={18} />
          </div>
          <span className={styles.subjectPill}>{displaySubject}</span>
        </div>

        {(onEdit || onDelete) && (
          <div className={styles.menuContainer} ref={dropdownRef}>
            <button className={styles.menuButton} onClick={handleMenuClick} title="Options">
              <MoreHorizontal size={18} />
            </button>
            {isDropdownOpen && (
              <div className={styles.dropdownMenu}>
                {onEdit && (
                  <button className={styles.dropdownItem} onClick={handleEditClick}>
                    <Pencil size={13} /> Rename
                  </button>
                )}
                {onDelete && (
                  <button className={`${styles.dropdownItem} ${styles.dangerItem}`} onClick={handleDeleteClick}>
                    <Trash2 size={13} /> Delete
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Card Body */}
      <div className={styles.cardBody}>
        <h3 className={styles.title}>{project.name}</h3>

        <div className={styles.metaRow}>
          <span className={styles.metaPill}>
            <Layers size={12} /> {sessionCount} {sessionCount === 1 ? 'session' : 'sessions'}
          </span>
          <span className={styles.langPill}>{languageLabel}</span>
          <span className={styles.levelPill}>{knowledgeLevel}</span>
        </div>
      </div>

      {/* Card Action Footer */}
      <div className={styles.cardFooter}>
        <div className={styles.footerLeft}>
          <Clock size={13} />
          <span>{realTimeAgo}</span>
        </div>
        <div className={styles.footerRight}>
          <span>Open</span>
          <ArrowRight size={14} className={styles.arrowIcon} />
        </div>
      </div>
    </div>
  );
};
