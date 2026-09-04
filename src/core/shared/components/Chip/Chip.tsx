import React from 'react';
import styles from './Chip.module.css';

export interface ChipProps {
  children: React.ReactNode;
  variant?: 'subtle' | 'accent' | 'destructive';
  size?: 'sm' | 'md';
  icon?: React.ReactNode;
  dot?: boolean;
  className?: string;
  onClick?: () => void;
}

export const Chip: React.FC<ChipProps> = ({
  children,
  variant = 'subtle',
  size = 'sm',
  icon,
  dot = false,
  className = '',
  onClick,
}) => {
  const Component = onClick ? 'button' : 'span';

  return (
    <Component
      className={`${styles.chip} ${styles[variant]} ${styles[size]} ${onClick ? styles.clickable : ''} ${className}`}
      onClick={onClick}
      type={onClick ? 'button' : undefined}
    >
      {dot && <span className={styles.dot} />}
      {icon && <span className={styles.icon}>{icon}</span>}
      <span className={styles.label}>{children}</span>
    </Component>
  );
};
