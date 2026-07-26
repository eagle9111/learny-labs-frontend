'use client';
import { usePathname } from 'next/navigation';
import { ReactNode, useState, useEffect } from 'react';
import { Menu } from 'lucide-react';
import Image from 'next/image';
import bloomLogo from '@/assets/logo/bloom_icon.png';
import { APP_ROUTES } from '@/core/routes/routes';
import { Sidebar } from '../Sidebar/Sidebar';
import styles from './AppLayout.module.css';

export const AppLayout = ({ children }: { children: ReactNode }) => {
  const pathname = usePathname();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  
  useEffect(() => {
    const updateMobileState = () => {
      if (window.innerWidth <= 768) {
        setIsSidebarCollapsed(true);
      } else {
        setIsSidebarCollapsed(false);
      }
    };
    
    updateMobileState();
    
    window.addEventListener('resize', updateMobileState);
    return () => window.removeEventListener('resize', updateMobileState);
  }, []);

  useEffect(() => {
    const handleOpenSidebar = () => setIsSidebarCollapsed(false);
    window.addEventListener('open-sidebar', handleOpenSidebar);
    return () => window.removeEventListener('open-sidebar', handleOpenSidebar);
  }, []);

  let currentRoute = APP_ROUTES.find((r) => r.path === pathname);
  if (!currentRoute && pathname.startsWith('/sessions/')) {
    currentRoute = { path: pathname, name: 'Session', isProtected: true, includeSidebar: true };
  }
  const showSidebar = currentRoute?.includeSidebar ?? false;
  const isCustomHeaderRoute = pathname.startsWith('/sessions/') || pathname.startsWith('/classroom/');

  return (
    <div className={styles.layout}>
      {showSidebar && (
        <Sidebar 
          isCollapsed={isSidebarCollapsed} 
          toggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)} 
        />
      )}
      {showSidebar && !isSidebarCollapsed && (
        <div 
          className={styles.mobileBackdrop} 
          onClick={() => setIsSidebarCollapsed(true)}
        />
      )}
      <main className={`${styles.mainContent}`}>
        {showSidebar && !isCustomHeaderRoute && (
          <div className={styles.mobileHeader}>
            <button 
              className={styles.mobileMenuBtn}
              onClick={() => setIsSidebarCollapsed(false)}
              aria-label="Open menu"
            >
              <Menu size={24} />
            </button>
            <div className={styles.mobileLogoContainer}>
              <Image src={bloomLogo} alt="Bloom Logo" width={48} height={48} priority />
              <h1 className={styles.mobileTitle}>Bloom</h1>
            </div>
          </div>
        )}
        {children}
      </main>
    </div>
  );
};
