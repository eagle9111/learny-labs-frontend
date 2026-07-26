import React from 'react';
import { BookOpen, Plus } from 'lucide-react';
import { useRouter } from 'next/navigation';
import styles from './DashboardEmptyState.module.css';

export const DashboardEmptyState: React.FC = () => {
  const router = useRouter();

  return (
    <div className={styles.emptyState}>
      <BookOpen size={64} className={styles.emptyStateIcon} />
      <h2 className={styles.emptyStateTitle}>No sessions yet</h2>
      <p className={styles.emptyStateDesc}>
        Create your first learning session to start exploring tailored knowledge with your AI tutor.
      </p>
      <button className={styles.newSessionBtn} onClick={() => router.push('/sessions/new')}>
        <Plus size={20} />
        Create First Session
      </button>
    </div>
  );
};
