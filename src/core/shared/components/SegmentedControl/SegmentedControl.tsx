'use client';

import React from 'react';
import styles from './SegmentedControl.module.css';

export interface SegmentedControlOption<T extends string = string> {
  value: T;
  label: string;
  icon?: React.ReactNode;
  badge?: number | string;
}

export interface SegmentedControlProps<T extends string = string> {
  options: SegmentedControlOption<T>[];
  value: T;
  onChange: (value: T) => void;
  size?: 'sm' | 'md';
  disabled?: boolean;
  className?: string;
  ariaLabel?: string;
}

export const SegmentedControl = <T extends string = string>({
  options,
  value,
  onChange,
  size = 'md',
  disabled = false,
  className = '',
  ariaLabel = 'Segmented options',
}: SegmentedControlProps<T>): React.ReactElement => {
  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className={`${styles.container} ${size === 'sm' ? styles.containerSm : ''} ${className}`}
    >
      {options.map((option) => {
        const isSelected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={isSelected}
            disabled={disabled}
            className={`${styles.segmentBtn} ${
              size === 'sm' ? styles.segmentBtnSm : ''
            } ${isSelected ? styles.segmentBtnActive : ''}`}
            onClick={() => {
              if (!disabled && option.value !== value) {
                onChange(option.value);
              }
            }}
          >
            {option.icon && <span className={styles.iconWrapper}>{option.icon}</span>}
            <span className={styles.label}>{option.label}</span>
            {option.badge !== undefined && (
              <span
                className={`${styles.badge} ${
                  isSelected ? styles.badgeActive : ''
                }`}
              >
                {option.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};
