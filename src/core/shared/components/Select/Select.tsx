import React, { useState, useRef, useEffect } from 'react';
import { InfoTooltip } from '../InfoTooltip/InfoTooltip';
import styles from './Select.module.css';
import { ChevronDown, Check } from 'lucide-react';

interface SelectChangeEvent {
  target: {
    value: string;
    name?: string;
  };
}

interface SelectProps extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'onChange'> {
  options: { value: string; label: string }[];
  label?: string;
  error?: string;
  tooltip?: string;
  onChange?: (e: SelectChangeEvent) => void;
  value?: string;
  disabled?: boolean;
  required?: boolean;
  searchable?: boolean;
  allowCustomWriteIn?: boolean;
  variant?: 'sm' | 'md';
}

export const Select: React.FC<SelectProps> = ({ 
  options, 
  label, 
  error, 
  tooltip, 
  className, 
  onChange, 
  value, 
  disabled, 
  searchable = true,
  allowCustomWriteIn = false,
  variant = 'md',
  ...props 
}) => {
  const isSmall = variant === 'sm';
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const selectedOption = options.find(opt => opt.value === value) || 
    (value ? { value: value, label: value.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) } : options[0]);

  const [isWritingCustom, setIsWritingCustom] = useState(value === 'other');

  useEffect(() => {
    if (isOpen && searchable && searchInputRef.current) {
      const isTouchOrMobile =
        typeof window !== 'undefined' &&
        ('ontouchstart' in window || navigator.maxTouchPoints > 0 || window.innerWidth <= 768);
      if (!isTouchOrMobile) {
        setTimeout(() => searchInputRef.current?.focus(), 50);
      }
    }
  }, [isOpen, searchable]);

  useEffect(() => {
    const closeOnOutsideClick = (event: MouseEvent | TouchEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setSearchQuery('');
      }
    };
    document.addEventListener('mousedown', closeOnOutsideClick);
    document.addEventListener('touchstart', closeOnOutsideClick);
    return () => {
      document.removeEventListener('mousedown', closeOnOutsideClick);
      document.removeEventListener('touchstart', closeOnOutsideClick);
    };
  }, []);

  const selectOption = (val: string) => {
    if (val === 'other' && allowCustomWriteIn) {
      setIsWritingCustom(true);
      if (onChange) onChange({ target: { value: 'other' } });
    } else {
      setIsWritingCustom(false);
      if (onChange) onChange({ target: { value: val } });
    }
    setIsOpen(false);
    setSearchQuery('');
  };

  const filteredOptions = options.filter(opt =>
    opt.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
    opt.value.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className={`${styles.container} ${isOpen ? styles.containerOpen : ''}`} ref={containerRef}>
      {label && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
          <label className={styles.label}>
            {label}
            {props.required && <span style={{ color: '#ef4444', marginLeft: '4px' }}>*</span>}
          </label>
          {tooltip && <InfoTooltip content={tooltip} />}
        </div>
      )}
      <div 
        className={`${styles.selectWrapper} ${isOpen ? styles.isOpen : ''} ${error ? styles.selectError : ''} ${disabled ? styles.selectDisabled : ''} ${className || ''}`}
        onClick={() => !disabled && setIsOpen(!isOpen)}
        style={{
          ...(disabled ? { opacity: 0.6, cursor: 'not-allowed', backgroundColor: 'var(--color-bg-card)' } : {}),
          ...(isSmall ? { minHeight: '32px', height: '32px', padding: '0 28px 0 10px', fontSize: '0.8rem', borderRadius: '6px' } : {}),
        }}
      >
        <div className={styles.selectDisplay}>
          {selectedOption?.label || 'Select...'}
        </div>
        <ChevronDown size={isSmall ? 14 : 18} className={`${styles.chevronIcon} ${isOpen ? styles.chevronOpen : ''}`} style={isSmall ? { right: '8px' } : {}} />
      </div>

      {isOpen && (
        <div className={styles.dropdownMenu}>
          {searchable && (
            <div className={styles.searchContainer} onClick={(e) => e.stopPropagation()}>
              <input 
                ref={searchInputRef}
                type="text"
                placeholder="Search options..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    e.stopPropagation();
                    if (filteredOptions.length > 0) {
                      selectOption(filteredOptions[0].value);
                    }
                  }
                }}
                className={styles.searchInput}
              />
            </div>
          )}
          {filteredOptions.length > 0 ? (
            filteredOptions.map((opt) => (
              <div
                key={opt.value}
                className={`${styles.dropdownOption} ${opt.value === value ? styles.dropdownOptionSelected : ''}`}
                onClick={() => selectOption(opt.value)}
              >
                <span className={styles.dropdownOptionText}>{opt.label}</span>
                {opt.value === value && <Check size={16} className={styles.checkIcon} />}
              </div>
            ))
          ) : (
            <div className={styles.noOptions}>No options found</div>
          )}
        </div>
      )}

      {/* Custom write-in text field when "Other" is selected */}
      {(value === 'other' || isWritingCustom) && allowCustomWriteIn && (
        <input 
          type="text"
          placeholder="Specify custom value..."
          value={value === 'other' ? '' : value}
          onChange={(e) => onChange && onChange({ target: { value: e.target.value || 'other' } })}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              e.stopPropagation();
            }
          }}
          className={styles.customWriteInInput}
        />
      )}

      {error && <span className={styles.errorText}>{error}</span>}
    </div>
  );
};
