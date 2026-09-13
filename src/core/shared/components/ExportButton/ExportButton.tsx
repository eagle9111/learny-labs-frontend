'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Download, ChevronRight, ChevronLeft, FileText, FileCode, FileType } from 'lucide-react';
import styles from './ExportButton.module.css';

export interface ExportButtonProps {
  onExport: (format: 'txt' | 'json' | 'md' | 'pdf') => void;
  onExportAll: (format: 'txt' | 'json' | 'md' | 'pdf') => void;
  disabled?: boolean;
}

export const ExportButton: React.FC<ExportButtonProps> = ({
  onExport,
  onExportAll,
  disabled = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [menuState, setMenuState] = useState<'root' | 'filtered' | 'all'>('root');
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent | TouchEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
        setMenuState('root');
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('touchstart', handleOutsideClick);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('touchstart', handleOutsideClick);
    };
  }, []);

  const handleToggle = () => {
    if (!disabled) {
      setIsOpen(!isOpen);
      setMenuState('root');
    }
  };

  const selectFormat = (type: 'filtered' | 'all', format: 'txt' | 'json' | 'md' | 'pdf') => {
    if (type === 'filtered') {
      onExport(format);
    } else {
      onExportAll(format);
    }
    setIsOpen(false);
    setMenuState('root');
  };

  return (
    <div className={styles.container} ref={dropdownRef}>
      <button 
        className={styles.btn} 
        disabled={disabled} 
        onClick={handleToggle}
        aria-haspopup="true"
        aria-expanded={isOpen}
      >
        <Download size={16} />
        <span>Export Chat</span>
      </button>

      {isOpen && (
        <div className={styles.dropdownMenu}>
          {menuState === 'root' && (
            <div className={styles.menuList}>
              <button className={styles.menuItem} onClick={() => setMenuState('filtered')}>
                <span className={styles.menuItemText}>Export Filtered View</span>
                <ChevronRight size={16} className={styles.arrowIcon} />
              </button>
              <button className={styles.menuItem} onClick={() => setMenuState('all')}>
                <span className={styles.menuItemText}>Export Entire Chat</span>
                <ChevronRight size={16} className={styles.arrowIcon} />
              </button>
            </div>
          )}

          {menuState === 'filtered' && (
            <div className={styles.menuList}>
              <button className={styles.backItem} onClick={() => setMenuState('root')}>
                <ChevronLeft size={16} />
                <span>Back to options</span>
              </button>
              <div className={styles.divider} />
              <button className={styles.menuItem} onClick={() => selectFormat('filtered', 'pdf')}>
                <FileText size={16} className={styles.formatIcon} />
                <span className={styles.menuItemText}>PDF Document (.pdf)</span>
              </button>
              <button className={styles.menuItem} onClick={() => selectFormat('filtered', 'txt')}>
                <FileText size={16} className={styles.formatIcon} />
                <span className={styles.menuItemText}>Text File (.txt)</span>
              </button>
              <button className={styles.menuItem} onClick={() => selectFormat('filtered', 'md')}>
                <FileType size={16} className={styles.formatIcon} />
                <span className={styles.menuItemText}>Markdown (.md)</span>
              </button>
              <button className={styles.menuItem} onClick={() => selectFormat('filtered', 'json')}>
                <FileCode size={16} className={styles.formatIcon} />
                <span className={styles.menuItemText}>JSON File (.json)</span>
              </button>
            </div>
          )}

          {menuState === 'all' && (
            <div className={styles.menuList}>
              <button className={styles.backItem} onClick={() => setMenuState('root')}>
                <ChevronLeft size={16} />
                <span>Back to options</span>
              </button>
              <div className={styles.divider} />
              <button className={styles.menuItem} onClick={() => selectFormat('all', 'pdf')}>
                <FileText size={16} className={styles.formatIcon} />
                <span className={styles.menuItemText}>PDF Document (.pdf)</span>
              </button>
              <button className={styles.menuItem} onClick={() => selectFormat('all', 'txt')}>
                <FileText size={16} className={styles.formatIcon} />
                <span className={styles.menuItemText}>Text File (.txt)</span>
              </button>
              <button className={styles.menuItem} onClick={() => selectFormat('all', 'md')}>
                <FileType size={16} className={styles.formatIcon} />
                <span className={styles.menuItemText}>Markdown (.md)</span>
              </button>
              <button className={styles.menuItem} onClick={() => selectFormat('all', 'json')}>
                <FileCode size={16} className={styles.formatIcon} />
                <span className={styles.menuItemText}>JSON File (.json)</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
