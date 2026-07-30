'use client';
import { usePathname } from 'next/navigation';
import { ReactNode } from 'react';
import { APP_ROUTES } from '@/core/routes/routes';
import { Navbar } from '../Navbar/Navbar';
import styles from './AppLayout.module.css';

export const AppLayout = ({ children }: { children: ReactNode }) => {
  return (
    <div className={styles.layout}>
      <main className={styles.mainContent}>
        {children}
      </main>
    </div>
  );
};
