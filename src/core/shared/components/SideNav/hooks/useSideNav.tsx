'use client';

import React, { useMemo, useCallback } from 'react';
import { usePathname } from 'next/navigation';
import { useAuthStore } from '@/core/store/authStore';
import {
  LayoutDashboard,
  MessageSquare,
  Image,
  Workflow,
  Atom,
  PieChart,
  Settings2,
  Plus,
  ListChecks,
  Users,
  BarChart2,
  Bell,
} from 'lucide-react';
import { useActiveProject } from '@/core/hooks/useActiveProject';
import { getProjectSlug } from '@/core/utils/slug';
import { SideNavItem } from '../SideNav';

interface UseSideNavOptions {
  topItems?: SideNavItem[];
  exactMatch?: boolean;
  onClose?: () => void;
}

export interface UseSideNavReturn {
  itemsToRender: SideNavItem[];
  isItemActive: (path: string) => boolean;
  handleLinkClick: () => void;
  openCreateProjectModal: () => void;
  hasActiveProject: boolean;
  user: ReturnType<typeof useAuthStore.getState>['user'];
}

export const useSideNav = ({
  topItems,
  onClose,
}: UseSideNavOptions = {}): UseSideNavReturn => {
  const pathname = usePathname();
  const user = useAuthStore((state) => state.user);
  const { activeProject, openCreateProjectModal } = useActiveProject();

  const handleLinkClick = useCallback(() => {
    if (onClose) {
      onClose();
    }
  }, [onClose]);

  const defaultNavItems: SideNavItem[] = useMemo(() => {
    const isOrgOwner = user?.role === 'org_owner';

    if (!activeProject) {
      const items: SideNavItem[] = [
        {
          id: 'nav-home',
          path: '/',
          label: 'Workspace',
          icon: <LayoutDashboard size={18} />,
          sectionTitle: 'Main',
        },
      ];

      if (isOrgOwner) {
        items.push(
          {
            id: 'nav-manage-users',
            path: '/manage-users',
            label: 'Manage Users',
            icon: <Users size={18} />,
            sectionTitle: 'Organization',
          },
          {
            id: 'nav-analytics',
            path: '/analytics',
            label: 'Analytics',
            icon: <BarChart2 size={18} />,
          }
        );
      }

      items.push({
        id: 'nav-notifications',
        path: '/notifications',
        label: 'Notifications',
        icon: <Bell size={18} />,
      });

      items.push({
        id: 'create-project-prompt',
        path: '#',
        label: 'Create Project',
        icon: <Plus size={18} />,
      });

      return items;
    }

    const slug = getProjectSlug(activeProject);

    const projectItems: SideNavItem[] = [
      {
        id: 'nav-overview',
        path: `/sessions/${slug}`,
        label: 'Overview',
        icon: <LayoutDashboard size={18} />,
        sectionTitle: 'Project',
      },
      {
        id: 'nav-transcripts',
        path: `/sessions/${slug}/transcripts`,
        label: 'Transcript Logs',
        icon: <MessageSquare size={18} />,
      },
      {
        id: 'nav-images',
        path: `/sessions/${slug}/media/images`,
        label: 'Images',
        icon: <Image size={18} />,
      },
      {
        id: 'nav-diagrams',
        path: `/sessions/${slug}/media/diagrams`,
        label: 'Diagrams',
        icon: <Workflow size={18} />,
      },
      {
        id: 'nav-simulations',
        path: `/sessions/${slug}/media/simulations`,
        label: 'Simulations',
        icon: <Atom size={18} />,
      },
      {
        id: 'nav-quizzes',
        path: `/sessions/${slug}/quizzes`,
        label: 'MCQ Quizzes',
        icon: <ListChecks size={18} />,
      },
      {
        id: 'nav-reports',
        path: `/sessions/${slug}/reports`,
        label: 'Reports',
        icon: <PieChart size={18} />,
      },
      {
        id: 'nav-settings',
        path: `/sessions/${slug}/settings`,
        label: 'Settings',
        icon: <Settings2 size={18} />,
      },
    ];

    if (isOrgOwner) {
      projectItems.push(
        {
          id: 'nav-manage-users',
          path: '/manage-users',
          label: 'Manage Users',
          icon: <Users size={18} />,
          sectionTitle: 'Organization',
        },
        {
          id: 'nav-analytics',
          path: '/analytics',
          label: 'Analytics',
          icon: <BarChart2 size={18} />,
        }
      );
    }

    projectItems.push({
      id: 'nav-notifications',
      path: '/notifications',
      label: 'Notifications',
      icon: <Bell size={18} />,
    });

    return projectItems;
  }, [activeProject, user]);

  const itemsToRender = topItems || defaultNavItems;

  const isItemActive = useCallback(
    (path: string): boolean => {
      if (path === '#') return false;
      if (path === '/' && pathname === '/') return true;
      if (path === '/manage-users') return pathname === '/manage-users';
      if (path === '/analytics') return pathname === '/analytics' || pathname.startsWith('/analytics');
      if (path === '/notifications') return pathname === '/notifications' || pathname.startsWith('/notifications');
      if (!activeProject) return false;
      const slug = getProjectSlug(activeProject);
      const overviewPath = `/sessions/${slug}`;

      if (path === overviewPath) {
        return pathname === overviewPath;
      }
      return pathname === path || pathname.startsWith(path + '/');
    },
    [pathname, activeProject]
  );

  return {
    itemsToRender,
    isItemActive,
    handleLinkClick,
    openCreateProjectModal,
    hasActiveProject: Boolean(activeProject),
    user,
  };
};
