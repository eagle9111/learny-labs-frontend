'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import {
  Plus,
  Lock,
  Search,
  X,
  LayoutGrid,
  List,
} from 'lucide-react';
import { useSessionsDashboard } from '../../hooks/useSessionsDashboard';
import { useConfirmDialogStore } from '@/core/store/confirmDialogStore';
import { SessionCard } from '../../components/SessionCard/SessionCard';
import { AddProjectCard } from '../../components/AddProjectCard/AddProjectCard';
import { SessionListItem } from '../../components/SessionListItem/SessionListItem';
import { getProjectSlug } from '@/core/utils/slug';
import { useTokenBudget } from '@/core/hooks/useTokenBudget';
import styles from './SessionsDashboardScreen.module.css';

export const SessionsDashboardScreen: React.FC = () => {
  const router = useRouter();
  const { isLocked } = useTokenBudget();
  const confirm = useConfirmDialogStore((state) => state.confirm);
  const { state, actions } = useSessionsDashboard();
  const {
    filteredProjects,
    isLoading,
    activeTab,
    searchQuery,
    viewMode,
    stats,
    dynamicSubjectTabs,
    tabCounts,
    isScrolled,
  } = state;

  const {
    handleScroll,
    setActiveTab,
    setSearchQuery,
    setViewMode,
    renameProject,
    deleteProject,
  } = actions;

  const handleCreateNew = () => {
    if (!isLocked) {
      router.push('/sessions/new');
    }
  };

  const tabs = [
    { key: 'all', label: 'All Projects' },
    { key: 'recent', label: 'Recent' },
    ...dynamicSubjectTabs.map((subj) => ({ key: subj, label: subj })),
  ];

  return (
    <div className={styles.container}>
      <div className={styles.scrollArea} onScroll={handleScroll}>
        <div className={styles.contentWrapper}>
          {/* Sticky Header Section with smooth glassmorphism */}
          <div className={`${styles.stickyHeaderSection} ${isScrolled ? styles.stickyHeaderScrolled : ''}`}>
            {/* 1. Clean Minimalist Header */}
            <div className={styles.headerRow}>
              <div className={styles.titleGroup}>
                <h1 className={styles.pageTitle}>Projects</h1>
                <span className={styles.statsText}>
                  {stats.totalProjects} {stats.totalProjects === 1 ? 'project' : 'projects'} • {stats.totalSessions} {stats.totalSessions === 1 ? 'session' : 'sessions'}
                </span>
              </div>

              <button
                className={styles.newProjectBtn}
                onClick={handleCreateNew}
                disabled={isLocked}
                title={isLocked ? 'Daily token credit limit reached.' : 'New Project'}
              >
                {isLocked ? <Lock size={15} /> : <Plus size={15} />}
                <span>New Project</span>
              </button>
            </div>

            {/* 2. Dynamic Navigation Toolbar */}
            <div className={styles.toolbarRow}>
              <div className={styles.segmentedTabs}>
                {tabs.map((tab) => {
                  const count = tabCounts[tab.key];
                  const isActive = activeTab === tab.key;
                  return (
                    <button
                      key={tab.key}
                      className={`${styles.tabBtn} ${isActive ? styles.activeTabBtn : ''}`}
                      onClick={() => setActiveTab(tab.key)}
                    >
                      <span>{tab.label}</span>
                      {count !== undefined && (
                        <span className={`${styles.tabBadge} ${isActive ? styles.activeTabBadge : ''}`}>
                          {count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className={styles.rightTools}>
                <div className={styles.searchWrapper}>
                  <Search size={15} className={styles.searchIcon} />
                  <input
                    type="text"
                    placeholder="Filter projects..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className={styles.searchInput}
                  />
                  {searchQuery && (
                    <button
                      className={styles.clearSearchBtn}
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search"
                    >
                      <X size={13} />
                    </button>
                  )}
                </div>

                <div className={styles.viewToggleGroup}>
                  <button
                    className={`${styles.toggleBtn} ${
                      viewMode === 'grid' ? styles.activeToggleBtn : ''
                    }`}
                    onClick={() => setViewMode('grid')}
                    title="Grid View"
                  >
                    <LayoutGrid size={15} />
                  </button>
                  <button
                    className={`${styles.toggleBtn} ${
                      viewMode === 'list' ? styles.activeToggleBtn : ''
                    }`}
                    onClick={() => setViewMode('list')}
                    title="List View"
                  >
                    <List size={15} />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* 3. Projects Listing */}
          {isLoading ? (
            <div className={styles.loadingContainer}>Loading projects...</div>
          ) : filteredProjects.length === 0 ? (
            <div className={styles.emptyState}>
              <div className={styles.emptyTitle}>
                {searchQuery || activeTab !== 'all'
                  ? 'No matching projects found'
                  : 'No projects yet'}
              </div>
              <div className={styles.emptySubtitle}>
                {searchQuery || activeTab !== 'all'
                  ? 'Try adjusting your search query or tab filter.'
                  : 'Get started by creating your first project.'}
              </div>
              {searchQuery || activeTab !== 'all' ? (
                <button
                  className={styles.resetBtn}
                  onClick={() => {
                    setSearchQuery('');
                    setActiveTab('all');
                  }}
                >
                  Clear Filters
                </button>
              ) : (
                <button className={styles.resetBtn} onClick={handleCreateNew} disabled={isLocked}>
                  New Project
                </button>
              )}
            </div>
          ) : viewMode === 'grid' ? (
            <div className={styles.projectsGrid}>
              {filteredProjects.map((project) => (
                <SessionCard
                  key={project.id}
                  project={project}
                  onClick={() => router.push(`/sessions/${getProjectSlug(project)}`)}
                  onEdit={() => {
                    const newName = prompt('Enter new project name:', project.name);
                    if (newName && newName.trim()) {
                      renameProject(project.id, newName.trim());
                    }
                  }}
                  onDelete={async () => {
                    const isConfirmed = await confirm({
                      title: 'Delete Project',
                      message: `Are you sure you want to delete "${project.name}"? All associated sessions and data will be permanently removed.`,
                      confirmText: 'Delete Project',
                      cancelText: 'Cancel',
                      isDestructive: true,
                      requiredInputText: project.name,
                    });
                    if (isConfirmed) {
                      deleteProject(project.id);
                    }
                  }}
                />
              ))}
              <AddProjectCard onClick={handleCreateNew} />
            </div>
          ) : (
            <div className={styles.projectsList}>
              {filteredProjects.map((project) => (
                <SessionListItem
                  key={project.id}
                  project={project}
                  onClick={() => router.push(`/sessions/${getProjectSlug(project)}`)}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
