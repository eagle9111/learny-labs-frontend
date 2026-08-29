'use client';

import React from 'react';
import { useParticleField } from './useParticleField';
import styles from './HeroParticleField.module.css';

export const HeroParticleField: React.FC = () => {
  const { canvasRef } = useParticleField();

  return (
    <div className={styles.particleContainer}>
      <canvas ref={canvasRef} className={styles.particleCanvas} />
    </div>
  );
};
