import React, { useState, useRef, useEffect } from 'react';
import { Plus, MoreHorizontal, Pencil, Trash2 } from 'lucide-react';
import { Project } from '@/core/interfaces/session.interface';
import styles from './SessionCard.module.css';

interface SessionCardProps {
  project: Project;
  onClick: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

const getGradient = (name: string) => {
  const gradients = [
    'linear-gradient(135deg, #60a5fa 0%, #2563eb 100%)', // Bright Blue
    'linear-gradient(135deg, #ff8a65 0%, #f4511e 100%)', // Bright Coral/Orange
    'linear-gradient(135deg, #ffb74d 0%, #f57c00 100%)', // Bright Amber/Yellow
    'linear-gradient(135deg, #c084fc 0%, #9333ea 100%)', // Bright Purple
    'linear-gradient(135deg, #f472b6 0%, #db2777 100%)', // Pink
    'linear-gradient(135deg, #34d399 0%, #059669 100%)', // Emerald Green
    'linear-gradient(135deg, #22d3ee 0%, #0891b2 100%)', // Cyan
  ];
  
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % gradients.length;
  return gradients[index];
};

const getInitials = (name: string) => {
  if (!name) return '';
  const words = name.trim().split(/\s+/);
  const firstWord = words[0];
  const secondWord = words[1] || '';
  return secondWord ? (firstWord[0] + secondWord[0]) : firstWord[0];
};

export const SessionCard: React.FC<SessionCardProps> = ({ project, onClick, onEdit, onDelete }) => {
  const initials = getInitials(project.name);
  const gradient = getGradient(project.name);
  
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    if (isDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isDropdownOpen]);

  const handleMenuClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsDropdownOpen(!isDropdownOpen);
  };

  const handleEditClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsDropdownOpen(false);
    onEdit?.();
  };

  const handleDeleteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsDropdownOpen(false);
    onDelete?.();
  };

  return (
    <div className={styles.cardContainer} onClick={onClick}>
      <div 
        className={styles.tile} 
        style={{ background: gradient }}
      >
        <span className={styles.initials}>{initials}</span>
        
        {(onEdit || onDelete) && (
          <div className={styles.menuContainer} ref={dropdownRef}>
            <button 
              className={styles.menuButton} 
              onClick={handleMenuClick}
            >
              <MoreHorizontal size={20} />
            </button>
            {isDropdownOpen && (
              <div className={styles.dropdownMenu}>
                {onEdit && (
                  <button className={styles.dropdownItem} onClick={handleEditClick}>
                    <Pencil size={14} /> Rename
                  </button>
                )}
                {onDelete && (
                  <button className={`${styles.dropdownItem} ${styles.dangerItem}`} onClick={handleDeleteClick}>
                    <Trash2 size={14} /> Delete
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>
      <div className={styles.title}>{project.name}</div>
    </div>
  );
};

interface AddProjectCardProps {
  onClick: () => void;
}

export const AddProjectCard: React.FC<AddProjectCardProps> = ({ onClick }) => {
  return (
    <div className={styles.cardContainer} onClick={onClick}>
      <div className={styles.addTile}>
        <Plus size={28} className={styles.addIcon} />
        <span className={styles.addLabel}>New Project</span>
      </div>
      <div className={styles.title}>New Project</div>
    </div>
  );
};
