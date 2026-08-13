'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { usePathname } from 'next/navigation';
import { BookOpen, Plus, Folder, FileText } from 'lucide-react';
import { APP_ROUTES } from '@/core/routes/routes';
import { fetchUserProjects } from '@/core/services/project.service';
import { Project } from '@/core/interfaces/session.interface';
import { getProjectSlug } from '@/core/utils/slug';
import { useAuthStore } from '@/core/store/authStore';
import { SideNavItem } from '../SideNav';

const MAX_RECENT_PROJECTS = 5;

const getRouteIcon = (path: string): React.ReactNode => {
  switch (path) {
    case '/':
      return <BookOpen size={18} />;
    case '/exams':
      return <FileText size={18} />;
    case '/sessions/new':
      return <Plus size={18} />;
    default:
      return <BookOpen size={18} />;
  }
};

interface UseSideNavOptions {
  topItems?: SideNavItem[];
  exactMatch?: boolean;
  onClose?: () => void;
}

export interface UseSideNavReturn {
  itemsToRender: SideNavItem[];
  expandedGroups: Record<string, boolean>;
  toggleGroup: (id: string) => void;
  isItemActive: (path: string) => boolean;
  isGroupActive: (item: SideNavItem) => boolean;
  handleLinkClick: () => void;
}

export const useSideNav = ({
  topItems,
  exactMatch = true,
  onClose,
}: UseSideNavOptions = {}): UseSideNavReturn => {
  const pathname = usePathname();
  const user = useAuthStore((state) => state.user);
  const [userProjects, setUserProjects] = useState<Project[]>([]);
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({
    'projects-group': true,
  });

  useEffect(() => {
    if (!user) {
      setUserProjects([]);
      return;
    }

    let isMounted = true;
    fetchUserProjects()
      .then((data) => {
        if (isMounted && Array.isArray(data)) {
          // Sort by created_at date descending and limit to 5 recent projects
          const sorted = [...data].sort(
            (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
          );
          setUserProjects(sorted.slice(0, MAX_RECENT_PROJECTS));
        }
      })
      .catch((err) => {
        const status = err?.status ?? err?.response?.status;
        if (status !== 401 && err?.name !== 'AbortError') {
          console.error('Failed to load recent projects for SideNav:', err);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [user]);

  const defaultNavItems: SideNavItem[] = useMemo(() => {
    return APP_ROUTES
      .filter((route) => route.showInNav !== false && route.isProtected)
      .map((route) => {
        const isProjectsRoute = route.path === '/';
        const projectChildren: SideNavItem[] | undefined = isProjectsRoute
          ? [
              ...userProjects.map((p) => ({
                id: p.id,
                path: `/sessions/${getProjectSlug(p)}`,
                label: p.name,
                icon: <Folder size={16} />,
              })),
              {
                id: 'new-project-sidenav',
                path: '/sessions/new',
                label: ' New Project',
                icon: <Plus size={16} />,
              },
            ]
          : undefined;

        return {
          id: isProjectsRoute ? 'projects-group' : route.path,
          path: route.path,
          label: route.name,
          icon: getRouteIcon(route.path),
          children: projectChildren,
        };
      });
  }, [userProjects]);

  const itemsToRender = topItems || defaultNavItems;

  const isItemActive = (path: string): boolean => {
    if (exactMatch && path === '/') {
      return pathname === '/';
    }
    if (exactMatch) {
      return pathname === path;
    }
    return pathname === path || pathname.startsWith(path + '/');
  };

  const isGroupActive = (item: SideNavItem): boolean => {
    if (item.children) {
      return item.children.some((child) => isItemActive(child.path));
    }
    return isItemActive(item.path);
  };

  const toggleGroup = (id: string) => {
    setExpandedGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleLinkClick = () => {
    if (onClose) {
      onClose();
    }
  };

  return {
    itemsToRender,
    expandedGroups,
    toggleGroup,
    isItemActive,
    isGroupActive,
    handleLinkClick,
  };
};
