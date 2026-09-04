import { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { useActiveProject } from '@/core/hooks/useActiveProject';
import { Project } from '@/core/interfaces/session.interface';

export const useProjectSelector = () => {
  const {
    projects,
    activeProject,
    isLoading,
    selectProject,
    openCreateProjectModal,
  } = useActiveProject();

  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  const toggleDropdown = useCallback(() => {
    setIsOpen((prev) => !prev);
    setSearchQuery('');
  }, []);

  const closeDropdown = useCallback(() => {
    setIsOpen(false);
    setSearchQuery('');
  }, []);

  const handleSelect = useCallback((project: Project) => {
    selectProject(project);
    closeDropdown();
  }, [selectProject, closeDropdown]);

  const handleNewProjectClick = useCallback(() => {
    closeDropdown();
    openCreateProjectModal();
  }, [closeDropdown, openCreateProjectModal]);

  // Filter projects by search query
  const filteredProjects = useMemo(() => {
    if (!searchQuery.trim()) return projects;
    const q = searchQuery.toLowerCase().trim();
    return projects.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.subject && p.subject.toLowerCase().includes(q))
    );
  }, [projects, searchQuery]);

  // Click outside to close
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        closeDropdown();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('touchstart', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [isOpen, closeDropdown]);

  return {
    isOpen,
    searchQuery,
    setSearchQuery,
    filteredProjects,
    activeProject,
    isLoading,
    dropdownRef,
    toggleDropdown,
    closeDropdown,
    handleSelect,
    handleNewProjectClick,
  };
};
