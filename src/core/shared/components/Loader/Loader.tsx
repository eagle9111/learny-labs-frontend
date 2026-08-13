import React from 'react';
import { Loader2 } from 'lucide-react';
import styles from './Loader.module.css';

interface LoaderProps {
  message?: string;
  size?: number;
}

export const Loader: React.FC<LoaderProps> = ({ message = 'Loading...', size = 24 }) => {
  return (
    <div className={styles.container}>
      <Loader2 className={styles.spinner} size={size} />
      {message && <span className={styles.message}>{message}</span>}
    </div>
  );
};
