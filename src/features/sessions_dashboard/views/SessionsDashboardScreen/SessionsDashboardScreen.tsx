'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Plus } from 'lucide-react';
import { useSessionsDashboard } from '../../hooks/useSessionsDashboard';
import { SessionTopbar } from '@/core/shared/components/SessionTopbar/SessionTopbar';
import { SessionCard } from '../../components/SessionCard/SessionCard';
import { DashboardEmptyState } from '../../components/DashboardEmptyState/DashboardEmptyState';
import styles from './SessionsDashboardScreen.module.css';

export const SessionsDashboardScreen: React.FC = () => {
  const router = useRouter();
  const { state } = useSessionsDashboard();
  const { sessions, isLoading } = state;

  return (
    <div className={styles.container}>
      <SessionTopbar 
        title="Your Sessions" 
        subtitle="Manage and start your personalized learning environments" 
        actions={
          <button className={styles.newSessionBtn} onClick={() => router.push('/sessions/new')}>
            <Plus size={20} />
            New Session
          </button>
        }
      />

      <div className={styles.scrollArea}>
        {!isLoading && sessions.length === 0 ? (
          <DashboardEmptyState />
        ) : (
          <div className={styles.grid}>
            {sessions.map((session) => (
              <SessionCard 
                key={session.id}
                session={session}
                onClick={() => router.push(`/sessions/${session.id}/options`)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
