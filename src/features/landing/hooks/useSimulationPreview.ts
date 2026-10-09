import { useState, useCallback } from 'react';

export type SimulationLength = '0.8m' | '1.2m' | '1.6m' | '2.0m';

export interface SimulationState {
  length: SimulationLength;
  lengthValue: string;
  className: string;
  speedClass: string;
}

const LENGTH_CONFIGS: Record<SimulationLength, { lengthValue: string; className: string; speedClass: string }> = {
  '0.8m': { lengthValue: '0.8 m', className: 'lengthShort', speedClass: 'speedFast' },
  '1.2m': { lengthValue: '1.2 m', className: 'lengthMedium', speedClass: 'speedNormal' },
  '1.6m': { lengthValue: '1.6 m', className: 'lengthMediumLong', speedClass: 'speedMedium' },
  '2.0m': { lengthValue: '2.0 m', className: 'lengthLong', speedClass: 'speedSlow' },
};

const LENGTH_KEYS: SimulationLength[] = ['0.8m', '1.2m', '1.6m', '2.0m'];

export function useSimulationPreview() {
  const [sliderIndex, setSliderIndex] = useState(1); // 1.2m default

  const handleSliderChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value, 10);
    if (!isNaN(val) && val >= 0 && val < LENGTH_KEYS.length) {
      setSliderIndex(val);
    }
  }, []);

  const currentKey = LENGTH_KEYS[sliderIndex] || '1.2m';
  const config = LENGTH_CONFIGS[currentKey];

  return {
    sliderIndex,
    lengthValue: config.lengthValue,
    lengthClass: config.className,
    speedClass: config.speedClass,
    handleSliderChange,
  };
}
