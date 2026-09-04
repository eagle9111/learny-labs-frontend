'use client';

import React, { ReactNode } from 'react';
import { useAppLayout, UseAppLayoutProps } from './useAppLayout';
import { SideNav } from '../SideNav/SideNav';
import { CreateProjectModal } from '@/features/session_setup/components/CreateProjectModal/CreateProjectModal';
import styles from './AppLayout.module.css';

export interface AppLayoutProps extends UseAppLayoutProps {
  children: ReactNode;
}

export const AppLayout: React.FC<AppLayoutProps> = ({
  children,
  isWorkspaceSubdomain = false,
}) => {
  const {
    user,
    isCreateProjectModalOpen,
    closeCreateProjectModal,
    isMobileNavOpen,
    closeMobileNav,
    shouldBypassLayout,
    showSidebar,
  } = useAppLayout({ isWorkspaceSubdomain });

  if (shouldBypassLayout) {
    return <>{children}</>;
  }

  if (!showSidebar) {
    return (
      <>
        {children}
        {Boolean(user) && (
          <CreateProjectModal
            isOpen={isCreateProjectModalOpen}
            onClose={closeCreateProjectModal}
          />
        )}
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
      {Boolean(user) && (
        <CreateProjectModal
          isOpen={isCreateProjectModalOpen}
          onClose={closeCreateProjectModal}
        />
      )}
    </div>
  );
};

