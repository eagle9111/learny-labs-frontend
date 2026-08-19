import React from 'react';
import { Check } from 'lucide-react';
import styles from './Checkbox.module.css';

export interface CheckboxProps {
  id?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: React.ReactNode;
  disabled?: boolean;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const Checkbox: React.FC<CheckboxProps> = ({
  id,
  checked,
  onChange,
  label,
  disabled = false,
  className = '',
  size = 'md',
}) => {
  const generatedId = React.useId();
  const inputId = id || generatedId;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!disabled) {
      onChange(e.target.checked);
    }
  };

  return (
    <label
      htmlFor={inputId}
      className={`${styles.checkboxContainer} ${styles[size]} ${
        disabled ? styles.disabled : ''
      } ${className}`}
    >
      <input
        type="checkbox"
        id={inputId}
        checked={checked}
        onChange={handleChange}
        disabled={disabled}
        className={styles.hiddenInput}
      />
      <div
        className={`${styles.customBox} ${
          checked ? styles.customBoxChecked : ''
        }`}
        aria-hidden="true"
      >
        <Check
          size={size === 'sm' ? 11 : size === 'lg' ? 15 : 13}
          strokeWidth={3}
          className={`${styles.checkIcon} ${
            checked ? styles.checkIconVisible : ''
          }`}
        />
      </div>
      {label && <span className={styles.label}>{label}</span>}
    </label>
  );
};
