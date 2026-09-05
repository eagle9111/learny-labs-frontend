'use client';

import React, { useMemo, useCallback, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { useAuthStore } from '@/core/store/authStore';
import { useNotificationStore } from '@/core/store/notificationStore';
import {
  LayoutDashboard,
  MessageSquare,
  Image as ImageIcon,
  Workflow,
  Atom,
  PieChart,
  Settings2,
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
  const unreadCount = useNotificationStore((state) => state.unreadCount);
  const fetchUnreadCount = useNotificationStore((state) => state.fetchUnreadCount);

  useEffect(() => {
    if (!user) return;
    fetchUnreadCount();
    const interval = setInterval(() => {
      fetchUnreadCount();
    }, 60000);
    return () => clearInterval(interval);
  }, [user, fetchUnreadCount]);

  const handleLinkClick = useCallback(() => {
    if (onClose) {
      onClose();
    }
  }, [onClose]);

  const defaultNavItems: SideNavItem[] = useMemo(() => {
    const isOrgOwner = user?.role === 'org_owner';
    const hasProject = Boolean(activeProject);
    const slug = activeProject ? getProjectSlug(activeProject) : '';
    const basePath = activeProject ? `/sessions/${slug}` : '/sessions';

    const projectItems: SideNavItem[] = [
      {
        id: 'nav-overview',
        path: basePath,
        label: 'Overview',
        icon: <LayoutDashboard size={18} />,
        // sectionTitle: 'Project',
        isLocked: false,
      },
      {
        id: 'nav-transcripts',
        path: activeProject ? `${basePath}/transcripts` : '/sessions',
        label: 'Transcript Logs',
        icon: <MessageSquare size={18} />,
        isLocked: !hasProject,
      },
      {
        id: 'nav-images',
        path: activeProject ? `${basePath}/media/images` : '/sessions',
        label: 'Images',
        icon: <ImageIcon size={18} />,
        isLocked: !hasProject,
      },
      {
        id: 'nav-diagrams',
        path: activeProject ? `${basePath}/media/diagrams` : '/sessions',
        label: 'Diagrams',
        icon: <Workflow size={18} />,
        isLocked: !hasProject,
      },
      {
        id: 'nav-simulations',
        path: activeProject ? `${basePath}/media/simulations` : '/sessions',
        label: 'Simulations',
        icon: <Atom size={18} />,
        isLocked: !hasProject,
      },
      {
        id: 'nav-quizzes',
        path: activeProject ? `${basePath}/quizzes` : '/sessions',
        label: 'MCQ Quizzes',
        icon: <ListChecks size={18} />,
        isLocked: !hasProject,
      },
      {
        id: 'nav-reports',
        path: activeProject ? `${basePath}/reports` : '/sessions',
        label: 'Reports',
        icon: <PieChart size={18} />,
        isLocked: !hasProject,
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
      badgeCount: unreadCount,
    });

    projectItems.push({
      id: 'nav-settings',
      path: activeProject ? `${basePath}/settings` : '/sessions',
      label: 'Project Config',
      icon: <Settings2 size={18} />,
      isLocked: !hasProject,
    });

    return projectItems;
  }, [activeProject, user, unreadCount]);

  const itemsToRender = topItems || defaultNavItems;

  const isItemActive = useCallback(
    (path: string): boolean => {
      if (path === '#') return false;
      if (path === '/' && pathname === '/') return true;
      if (path === '/manage-users') return pathname === '/manage-users';
      if (path === '/analytics') return pathname === '/analytics' || pathname.startsWith('/analytics');
      if (path === '/notifications') return pathname === '/notifications' || pathname.startsWith('/notifications');
      
      if (!activeProject) {
        if (path === '/sessions' && (pathname === '/sessions' || pathname === '/')) return true;
        return false;
      }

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
