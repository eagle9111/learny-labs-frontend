'use client';

import React from 'react';
import Link from 'next/link';
import { ChevronDown, BookOpen, ArrowRight, FolderKanban, Loader2 } from 'lucide-react';
import { getProjectSlug } from '@/core/utils/slug';
import { useProjectsDropdown } from './hooks/useProjectsDropdown';
import styles from './ProjectsDropdown.module.css';

export const ProjectsDropdown: React.FC = () => {
  const {
    isOpen,
    projects,
    recentProjects,
    isLoading,
    dropdownRef,
    toggleDropdown,
    closeDropdown,
  } = useProjectsDropdown();

  return (
    <div className={styles.dropdownContainer} ref={dropdownRef}>
      <button
        className={`${styles.triggerBtn} ${isOpen ? styles.triggerBtnActive : ''}`}
        onClick={toggleDropdown}
        type="button"
        aria-haspopup="true"
        aria-expanded={isOpen}
      >
        <FolderKanban size={17} className={styles.triggerIcon} />
        <span className={styles.triggerLabel}>Projects</span>
        <ChevronDown size={14} className={`${styles.chevronIcon} ${isOpen ? styles.chevronOpen : ''}`} />
      </button>

      {isOpen && (
        <div className={styles.menuPanel}>
          <div className={styles.menuHeader}>
            <span className={styles.menuHeaderTitle}>Recent Projects</span>
            {projects.length > 0 && (
              <span className={styles.badge}>{projects.length}</span>
            )}
          </div>

          <div className={styles.projectsList}>
            {isLoading ? (
              <div className={styles.loadingState}>
                <Loader2 size={16} className="animate-spin" />
                <span>Loading projects...</span>
              </div>
            ) : recentProjects.length === 0 ? (
              <div className={styles.emptyState}>No projects yet</div>
            ) : (
              recentProjects.map((p) => {
                const slug = getProjectSlug(p);
                return (
                  <Link
                    key={p.id}
                    href={`/sessions/${slug}`}
                    className={styles.projectItem}
                    onClick={closeDropdown}
                  >
                    <div className={styles.projectIconWrapper}>
                      <BookOpen size={15} />
                    </div>
                    <div className={styles.projectMeta}>
                      <span className={styles.projectName}>{p.name}</span>
                      <span className={styles.projectDetails}>
                        {p.subject ? `${p.subject} • ` : ''}
                        {p.sessions?.length || 0} {(p.sessions?.length || 0) === 1 ? 'session' : 'sessions'}
                      </span>
                    </div>
                  </Link>
                );
              })
            )}
          </div>

          <div className={styles.menuDivider} />

          <Link
            href="/"
            className={styles.viewAllBtn}
            onClick={closeDropdown}
          >
            <span>View All Projects</span>
            <ArrowRight size={14} />
          </Link>
        </div>
      )}
    </div>
  );
};
