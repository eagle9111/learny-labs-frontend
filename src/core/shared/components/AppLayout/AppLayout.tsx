'use client';

import React, { ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { useAuthStore } from '@/core/store/authStore';
import { useProjectStore } from '@/core/store/projectStore';
import { SideNav } from '../SideNav/SideNav';
import { CreateProjectModal } from '@/features/session_setup/components/CreateProjectModal/CreateProjectModal';
import styles from './AppLayout.module.css';

export const AppLayout = ({ children }: { children: ReactNode }) => {
  const pathname = usePathname();
  const user = useAuthStore((state) => state.user);
  const isCreateProjectModalOpen = useProjectStore(
    (state) => state.isCreateProjectModalOpen
  );
  const closeCreateProjectModal = useProjectStore(
    (state) => state.closeCreateProjectModal
  );
  const isMobileNavOpen = useProjectStore((state) => state.isMobileNavOpen);
  const closeMobileNav = useProjectStore((state) => state.closeMobileNav);

  // Hide sidebar on auth/login pages, legal pages, when unauthenticated, or on full-screen classroom pages
  const isLoginPage = pathname === '/login';
  const isLegalPage = pathname === '/privacy' || pathname === '/terms';
  const isClassroomPage = pathname?.startsWith('/classroom');
  const showSidebar = Boolean(user) && !isLoginPage && !isLegalPage && !isClassroomPage;

  if (!showSidebar) {
    return (
      <>
        {children}
        <CreateProjectModal
          isOpen={isCreateProjectModalOpen}
          onClose={closeCreateProjectModal}
        />
      </>
    );
  }

  return (
    <div className={styles.layout}>
      <SideNav
        isOpen={isMobileNavOpen}
        onClose={closeMobileNav}
      />
      <main className={styles.mainContent}>
        {children}
      </main>

      {/* Global Create Project Modal */}
      <CreateProjectModal
        isOpen={isCreateProjectModalOpen}
        onClose={closeCreateProjectModal}
      />
    </div>
  );
};
