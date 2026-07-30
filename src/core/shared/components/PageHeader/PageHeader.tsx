'use client';
import React from 'react';
import { ArrowLeft } from 'lucide-react';
import styles from './PageHeader.module.css';

interface PageHeaderProps {
  title: string | React.ReactNode;
  onBack?: () => void;
  actions?: React.ReactNode;
}

export const PageHeader: React.FC<PageHeaderProps> = ({ title, onBack, actions }) => {
  return (
    <div className={styles.header}>
      <div className={styles.titleSection}>
        {onBack && (
          <button className={styles.backBtn} onClick={onBack} aria-label="Go back">
            <ArrowLeft size={20} />
          </button>
        )}
        {typeof title === 'string' ? (
          <h1 className={styles.title}>{title}</h1>
        ) : (
          title
        )}
      </div>
      {actions && (
        <div className={styles.actionsSection}>
          {actions}
        </div>
      )}
    </div>
  );
};
