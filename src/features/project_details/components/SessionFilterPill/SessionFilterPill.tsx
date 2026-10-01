'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Layers, ChevronDown, Check, Calendar } from 'lucide-react';
import styles from './SessionFilterPill.module.css';

export interface SessionOption {
  id: string;
  name: string;
  created_at?: string;
}

export interface SessionFilterPillProps {
  sessions: SessionOption[];
  selectedSessionId: string;
  onSelectSession: (sessionId: string) => void;
  disabled?: boolean;
  className?: string;
  includeAllOption?: boolean;
  allOptionLabel?: string;
}

export const SessionFilterPill: React.FC<SessionFilterPillProps> = ({
  sessions,
  selectedSessionId,
  onSelectSession,
  disabled = false,
  className = '',
  includeAllOption = false,
  allOptionLabel = 'All Sessions',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const isAllSelected = selectedSessionId === 'all' || (!selectedSessionId && includeAllOption);
  const activeSession = sessions.find((s) => s.id === selectedSessionId);
  const displayName = isAllSelected ? allOptionLabel : (activeSession ? activeSession.name : 'Select Session');

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
      document.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const formatDate = (isoString?: string) => {
    if (!isoString) return '';
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
    } catch {
      return '';
    }
  };

  return (
    <div className={`${styles.container} ${isOpen ? styles.containerOpen : ''} ${className}`} ref={containerRef}>
      <button
        type="button"
        className={`${styles.triggerBtn} ${isOpen ? styles.triggerBtnActive : ''}`}
        onClick={() => !disabled && setIsOpen((prev) => !prev)}
        disabled={disabled || sessions.length === 0}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        title="Filter by Session"
      >
        <Layers size={14} className={styles.icon} />
        <span className={styles.sessionName}>
          {displayName}
        </span>
        <ChevronDown
          size={13}
          className={`${styles.chevron} ${isOpen ? styles.chevronOpen : ''}`}
        />
      </button>

      {isOpen && (
        <div className={styles.dropdown} role="listbox">
          <div className={styles.dropdownHeader}>
            <span className={styles.dropdownTitle}>Filter by Session</span>
            <span className={styles.sessionCountBadge}>{includeAllOption ? sessions.length + 1 : sessions.length}</span>
          </div>

          <div className={styles.sessionList}>
            {includeAllOption && (
              <button
                type="button"
                role="option"
                aria-selected={isAllSelected}
                className={`${styles.sessionItem} ${
                  isAllSelected ? styles.sessionItemActive : ''
                }`}
                onClick={() => {
                  onSelectSession('all');
                  setIsOpen(false);
                }}
              >
                <div className={styles.sessionInfo}>
                  <span className={styles.sessionItemName}>{allOptionLabel}</span>
                </div>
                {isAllSelected && <Check size={14} className={styles.checkIcon} />}
              </button>
            )}
            {sessions.map((session) => {
              const isSelected = session.id === selectedSessionId;
              const dateText = formatDate(session.created_at);

              return (
                <button
                  key={session.id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  className={`${styles.sessionItem} ${
                    isSelected ? styles.sessionItemActive : ''
                  }`}
                  onClick={() => {
                    onSelectSession(session.id);
                    setIsOpen(false);
                  }}
                >
                  <div className={styles.sessionInfo}>
                    <span className={styles.sessionItemName}>{session.name}</span>
                    {dateText && (
                      <span className={styles.sessionItemDate}>
                        <Calendar size={11} />
                        {dateText}
                      </span>
                    )}
                  </div>
                  {isSelected && <Check size={14} className={styles.checkIcon} />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
