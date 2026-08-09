'use client';

import { ReactNode } from 'react';
import { SideNav } from '../SideNav/SideNav';
import styles from './AppLayout.module.css';

export const AppLayout = ({ children }: { children: ReactNode }) => {
  return (
    <div className={styles.layout}>
      <SideNav />
      <main className={styles.mainContent}>
        {children}
      </main>
    </div>
  );
};
