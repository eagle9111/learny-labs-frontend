import React from 'react';
import { InfoTooltip } from '../InfoTooltip/InfoTooltip';
import styles from './Slider.module.css';

interface SliderProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  label?: string;
  tooltip?: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
  unit?: string;
  disabled?: boolean;
}

export const Slider: React.FC<SliderProps> = ({ 
  label, 
  tooltip, 
  value, 
  min, 
  max, 
  onChange, 
  unit = '',
  className, 
  disabled,
  ...props 
}) => {
  const percentage = ((value - min) / (max - min)) * 100;

  return (
    <div className={`${styles.container} ${className || ''}`}>
      {label && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
          <label className={styles.label}>
            {label}
            {props.required && <span style={{ color: 'var(--color-error)', marginLeft: '4px' }}>*</span>}
          </label>
          {tooltip && <InfoTooltip content={tooltip} />}
        </div>
      )}
      <div className={styles.sliderContainer}>
        <input
          type="range"
          className={styles.slider}
          min={min}
          max={max}
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(parseInt(e.target.value))}
          style={{
            background: `linear-gradient(90deg, var(--color-primary) ${percentage}%, #e2e8f0 ${percentage}%)`,
            opacity: disabled ? 0.6 : 1,
            cursor: disabled ? 'not-allowed' : 'pointer'
          }}
          {...props}
        />
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <input
            type="number"
            className={styles.numberInput}
            min={min}
            max={max}
            value={value}
            disabled={disabled}
            style={{ opacity: disabled ? 0.6 : 1, cursor: disabled ? 'not-allowed' : 'auto', backgroundColor: disabled ? 'var(--color-bg-card)' : '' }}
            onChange={(e) => {
              const val = parseInt(e.target.value);
              if (!isNaN(val)) onChange(Math.min(Math.max(val, min), max));
            }}
          />
          {unit && <span className={styles.unit}>{unit}</span>}
        </div>
      </div>
    </div>
  );
};
