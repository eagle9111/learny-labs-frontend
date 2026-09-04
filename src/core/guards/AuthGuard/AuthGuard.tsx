'use client';

import React, { ReactNode } from 'react';
import { useAuthGuard, UseAuthGuardProps } from './useAuthGuard';
import styles from './AuthGuard.module.css';

export interface AuthGuardProps extends UseAuthGuardProps {
  children: ReactNode;
}

export const AuthGuard: React.FC<AuthGuardProps> = ({
  children,
  isWorkspaceSubdomain = false,
}) => {
  const { shouldRender } = useAuthGuard({ isWorkspaceSubdomain });

  if (!shouldRender) {
    return (
      <div className={styles.container}>
        <div className={styles.spinner}></div>
        <div className={styles.text}>Loading Learny Labs...</div>
      </div>
    );
  }

  return <>{children}</>;
};

