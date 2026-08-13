'use client';

import { useState, useEffect, useRef } from 'react';
import { fetchUserProjects } from '@/core/services/project.service';
import { Project } from '@/core/interfaces/session.interface';
import { useAuthStore } from '@/core/store/authStore';

const MAX_RECENT_PROJECTS = 5;

export const useProjectsDropdown = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const user = useAuthStore((state) => state.user);

  useEffect(() => {
    if (!user) {
      setProjects([]);
      return;
    }

    let isMounted = true;
    setIsLoading(true);
    fetchUserProjects()
      .then((data) => {
        if (isMounted && Array.isArray(data)) {
          const sorted = [...data].sort(
            (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
          );
          setProjects(sorted);
        }
      })
      .catch((err) => {
        const status = err?.status ?? err?.response?.status;
        if (status !== 401 && err?.name !== 'AbortError') {
          console.error('Failed to load recent projects for dropdown:', err);
        }
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [user]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const recentProjects = projects.slice(0, MAX_RECENT_PROJECTS);

  const toggleDropdown = () => setIsOpen((prev) => !prev);
  const closeDropdown = () => setIsOpen(false);

  return {
    isOpen,
    projects,
    recentProjects,
    isLoading,
    dropdownRef,
    toggleDropdown,
    closeDropdown,
  };
};
