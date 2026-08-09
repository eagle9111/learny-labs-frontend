import React from 'react';
import { Plus } from 'lucide-react';
import styles from './AddProjectCard.module.css';

export interface AddProjectCardProps {
  onClick: () => void;
}

export const AddProjectCard: React.FC<AddProjectCardProps> = ({ onClick }) => {
  return (
    <div className={styles.addCardContainer} onClick={onClick}>
      <div className={styles.addIconCircle}>
        <Plus size={22} />
      </div>
      <div className={styles.addTitle}>Create New Project</div>
    </div>
  );
};
