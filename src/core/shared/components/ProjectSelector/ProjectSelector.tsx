'use client';

import React from 'react';
import {
  FolderKanban,
  ChevronDown,
  Search,
  X,
  Plus,
  Check,
  Loader2,
  BookOpen,
} from 'lucide-react';
import { useProjectSelector } from './hooks/useProjectSelector';
import styles from './ProjectSelector.module.css';

export const ProjectSelector: React.FC = () => {
  const {
    isOpen,
    searchQuery,
    setSearchQuery,
    filteredProjects,
    activeProject,
    isLoading,
    dropdownRef,
    toggleDropdown,
    handleSelect,
    handleNewProjectClick,
  } = useProjectSelector();

  return (
    <div className={styles.container} ref={dropdownRef}>
      <button
        type="button"
        className={`${styles.triggerBtn} ${isOpen ? styles.triggerBtnActive : ''}`}
        onClick={toggleDropdown}
        aria-haspopup="true"
        aria-expanded={isOpen}
      >
        <FolderKanban size={16} className={styles.projectIcon} />
        {activeProject ? (
          <span className={styles.projectName}>{activeProject.name}</span>
        ) : (
          <span className={`${styles.projectName} ${styles.placeholderText}`}>
            Select Project
          </span>
        )}
        <ChevronDown
          size={14}
          className={`${styles.chevronIcon} ${isOpen ? styles.chevronOpen : ''}`}
        />
      </button>

      {isOpen && (
        <div className={styles.dropdownMenu}>
          <div className={styles.menuHeader}>
            <div className={styles.searchContainer}>
              <Search size={14} className={styles.searchIcon} />
              <input
                type="text"
                placeholder="Search projects..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={styles.searchInput}
                autoFocus
              />
              {searchQuery && (
                <button
                  type="button"
                  className={styles.clearSearchBtn}
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                >
                  <X size={12} />
                </button>
              )}
            </div>
          </div>

          <div className={styles.projectsList}>
            {isLoading ? (
              <div className={styles.loadingState}>
                <Loader2 size={16} className="animate-spin" />
                <span>Loading projects...</span>
              </div>
            ) : filteredProjects.length === 0 ? (
              <div className={styles.emptyState}>
                <span>{searchQuery ? 'No matching projects' : 'No projects yet'}</span>
              </div>
            ) : (
              filteredProjects.map((p) => {
                const isActive = activeProject?.id === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    className={`${styles.projectItem} ${
                      isActive ? styles.projectItemActive : ''
                    }`}
                    onClick={() => handleSelect(p)}
                  >
                    <div className={styles.projectItemLeft}>
                      <BookOpen size={14} className={styles.itemIcon} />
                      <div className={styles.itemMeta}>
                        <span className={styles.itemTitle}>{p.name}</span>
                        <span className={styles.itemSubtitle}>
                          {p.subject ? `${p.subject} • ` : ''}
                          {p.sessions?.length || 0}{' '}
                          {(p.sessions?.length || 0) === 1 ? 'session' : 'sessions'}
                        </span>
                      </div>
                    </div>
                    {isActive && <Check size={14} className={styles.activeCheckIcon} />}
                  </button>
                );
              })
            )}
          </div>

          <div className={styles.menuFooter}>
            <button
              type="button"
              className={styles.newProjectBtn}
              onClick={handleNewProjectClick}
            >
              <Plus size={14} />
              <span>New Project</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
