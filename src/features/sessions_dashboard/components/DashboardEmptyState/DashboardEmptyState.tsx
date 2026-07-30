import React from 'react';
import { Sparkles, ArrowRight } from 'lucide-react';
import { useRouter } from 'next/navigation';
import styles from './DashboardEmptyState.module.css';

export const DashboardEmptyState: React.FC = () => {
  const router = useRouter();

  return (
    <div className={styles.container}>
      <div className={styles.heroCard}>
        <div className={styles.iconWrapper}>
          <Sparkles size={36} className={styles.heroIcon} />
        </div>
        <h2 className={styles.title}>Your intelligent study hub</h2>
        <p className={styles.description}>
          Organize educational materials, configure your personal AI tutor, and start interactive learning sessions.
        </p>
        <button className={styles.ctaButton} onClick={() => router.push('/sessions/new')}>
          <span>Create First Project</span>
          <ArrowRight size={18} className={styles.arrowIcon} />
        </button>
      </div>
    </div>
  );
};
