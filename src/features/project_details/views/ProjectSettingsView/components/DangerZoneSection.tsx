'use client';

import React from 'react';
import { Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useConfirmDialogStore } from '@/core/store/confirmDialogStore';
import { useProjectDetailsStore } from '../../../store/projectDetailsStore';
import styles from '../../ProjectViews.module.css';

export const DangerZoneSection: React.FC = () => {
  const router = useRouter();
  const confirm = useConfirmDialogStore((s) => s.confirm);
  const deleteProject = useProjectDetailsStore((s) => s.deleteProject);

  const handleDeleteProject = async () => {
    const isConfirmed = await confirm({
      title: 'Delete Project',
      message:
        'Are you sure you want to completely delete this project and all its settings?',
      confirmText: 'Delete Project',
      cancelText: 'Keep Project',
      isDestructive: true,
      requiredInputText: 'DELETE',
    });

    if (isConfirmed) {
      try {
        await deleteProject();
        router.push('/');
      } catch (err) {
        // API interceptor handles errors
      }
    }
  };

  return (
    <div className={styles.sidebarCard}>
      <div className={styles.sidebarCardHeader}>
        <div className={styles.sidebarCardHeaderTitleGroup}>
          <Trash2 size={16} color="var(--color-error)" />
          <h3 className={styles.dangerHeaderTitle}>Danger Zone</h3>
        </div>
      </div>
      <div className={styles.sidebarCardBody}>
        <div className={`${styles.dangerZone} ${styles.dangerZoneWrapper}`}>
          <p className={styles.dangerDesc}>
            Permanently delete this project and all its settings. You must delete
            all active tutoring sessions before you can delete the project
            itself.
          </p>
          <button
            type="button"
            className={styles.deleteProjectSidebarBtn}
            onClick={handleDeleteProject}
          >
            <Trash2 size={14} />
            <span>Delete Project</span>
          </button>
        </div>
      </div>
    </div>
  );
};
