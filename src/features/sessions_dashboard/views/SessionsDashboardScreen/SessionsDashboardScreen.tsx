'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Lock } from 'lucide-react';
import { useSessionsDashboard } from '../../hooks/useSessionsDashboard';
import { Navbar } from '@/core/shared/components/Navbar/Navbar';
import { SessionCard, AddProjectCard } from '../../components/SessionCard/SessionCard';
import { getProjectSlug } from '@/core/utils/slug';
import { useTokenBudget } from '@/core/hooks/useTokenBudget';
import styles from './SessionsDashboardScreen.module.css';

export const SessionsDashboardScreen: React.FC = () => {
  const router = useRouter();
  const { isLocked } = useTokenBudget();
  const { state } = useSessionsDashboard();
  const { projects, isLoading } = state;

  return (
    <div className={styles.container}>
      <Navbar title="Projects" />

      <div className={styles.scrollArea}>
        <div className={styles.contentWrapper}>
          {/* Page header row — title on mobile + New Project button */}
          <div className={styles.header}>
            <h2 className={styles.pageTitle}>Projects</h2>
            <button
              className={styles.newProjectBtn}
              onClick={() => {
                if (!isLocked) router.push('/sessions/new');
              }}
              disabled={isLocked}
              title={isLocked ? 'Daily token credit limit reached.' : 'New Project'}
            >
              {isLocked ? <Lock size={16} /> : <Plus size={16} />}
              <span>New Project</span>
            </button>
          </div>

          {isLoading ? (
            <div className={styles.loadingContainer}>
              Loading projects...
            </div>
          ) : (
            <div className={styles.grid}>
              {projects.map((project) => (
                <SessionCard
                  key={project.id}
                  project={project}
                  onClick={() => router.push(`/sessions/${getProjectSlug(project)}`)}
                />
              ))}
              <AddProjectCard
                onClick={() => {
                  if (!isLocked) router.push('/sessions/new');
                }}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
