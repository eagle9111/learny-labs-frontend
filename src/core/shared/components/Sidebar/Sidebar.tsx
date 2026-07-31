'use client';
import { useAuthStore } from '@/core/store/authStore';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { PanelLeftClose, MoreHorizontal, LogOut } from 'lucide-react';
import Image from 'next/image';
import learnyLabsLogo from '@/assets/logo/learny_labs_icon.png';
import { SIDEBAR_ROUTES } from './routes';
import styles from './Sidebar.module.css';

interface SidebarProps {
  isCollapsed: boolean;
  toggleCollapse: () => void;
}

export const Sidebar = ({ isCollapsed, toggleCollapse }: SidebarProps) => {
  const user = useAuthStore((state) => state.user);
  const pathname = usePathname();

  if (!user) return null;

  return (
    <div className={`${styles.sidebar} ${isCollapsed ? styles.sidebarCollapsed : ''}`}>
      <div className={styles.header}>
        <div className={styles.logoContainer}>
          <Image src={learnyLabsLogo} alt="Learny Labs Logo" width={56} height={56} priority />
          <h2 className={styles.logoText}>Learny Labs</h2>
        </div>
        <div className={styles.headerActions}>
          <button className={styles.iconBtn} onClick={toggleCollapse} aria-label={isCollapsed ? "Open sidebar" : "Close sidebar"} title={isCollapsed ? "Open sidebar" : "Close sidebar"}>
            <PanelLeftClose size={24} />
          </button>
        </div>
      </div>
      
      <nav className={styles.nav}>
        {SIDEBAR_ROUTES.map(route => {
          const isActive = pathname === route.path;
          const Icon = route.icon;
          return (
            <Link 
              key={route.path} 
              href={route.path}
              className={`${styles.navLink} ${isActive ? styles.navLinkActive : ''}`}
            >
              <span className={styles.navIcon}>
                <Icon size={20} />
              </span>
              <span className={styles.navLinkText}>{route.name}</span>
            </Link>
          );
        })}
      </nav>

    </div>
  );
};
