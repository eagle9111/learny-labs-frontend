'use client';
import { useState, useRef, useEffect, ReactNode } from 'react';
import styles from './DropdownMenu.module.css';

export interface DropdownItem {
  label?: string;
  icon?: ReactNode;
  onClick?: () => void;
  danger?: boolean;
  separator?: boolean;
}

export interface DropdownMenuProps {
  trigger: ReactNode | ((isOpen: boolean) => ReactNode);
  items: DropdownItem[];
  header?: ReactNode;
}

export const DropdownMenu = ({ trigger, items, header }: DropdownMenuProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const closeOnOutsideClick = (event: MouseEvent | TouchEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', closeOnOutsideClick);
    document.addEventListener('touchstart', closeOnOutsideClick);
    return () => {
      document.removeEventListener('mousedown', closeOnOutsideClick);
      document.removeEventListener('touchstart', closeOnOutsideClick);
    };
  }, []);

  return (
    <div className={styles.container} ref={menuRef}>
      <div onClick={() => setIsOpen(!isOpen)} className={styles.triggerWrapper}>
        {typeof trigger === 'function' ? trigger(isOpen) : trigger}
      </div>
      
      {isOpen && (
        <div className={styles.menu}>
          {header && <div className={styles.menuHeader}>{header}</div>}
          {items.map((item, index) => {
            if (item.separator) {
              return <div key={`sep-${index}`} className={styles.separator} />;
            }
            
            return (
              <button
                key={index}
                className={`${styles.item} ${item.danger ? styles.danger : ''}`}
                onClick={() => {
                  item.onClick?.();
                  setIsOpen(false);
                }}
              >
                {item.icon && <span className={styles.itemIcon}>{item.icon}</span>}
                <span className={styles.itemLabel}>{item.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
