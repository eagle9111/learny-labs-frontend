'use client';

import React from 'react';
import { BrandFullLogo } from '../BrandFullLogo/BrandFullLogo';
import { ImageUploader } from '../ImageUploader/ImageUploader';
import styles from './AuthDescriptionPanel.module.css';

export type AuthModeType = 'personal' | 'org_login' | 'org_register' | 'org_forgot';

interface AuthDescriptionPanelProps {
  mode: AuthModeType;
  logoFile?: File | null;
  onLogoSelected?: (file: File) => void;
}

const DESCRIPTIONS: Record<AuthModeType, string> = {
  personal:
    'Access your personal AI study companion and smart blackboard. Master complex concepts with real-time voice tutoring, step-by-step mathematical proofs, and adaptive practice assessments.',
  org_login:
    'Sign in to your institutional workspace. Orchestrate classrooms, review student mastery diagnostics, and manage educational curriculum with your team.',
  org_register:
    'Create a dedicated institution workspace for your school or learning center with custom subdomains, instructor seats, and collaborative AI tutoring.',
  org_forgot:
    'Generate a secure temporary password delivered directly to your recovery email via our automated Zoho Mail gateway.',
};

export const AuthDescriptionPanel: React.FC<AuthDescriptionPanelProps> = ({
  mode,
  logoFile,
  onLogoSelected,
}) => {
  const descriptionText = DESCRIPTIONS[mode] || DESCRIPTIONS.personal;

  return (
    <div className={styles.topLeftCard}>
      {/* Top Logo Area: Organization Logo Uploader (during Org Register) OR Full Learny Labs Logo */}
      <div className={styles.logoSection}>
        {mode === 'org_register' && onLogoSelected ? (
          <ImageUploader
            onImageSelected={onLogoSelected}
            currentImage={logoFile ? URL.createObjectURL(logoFile) : undefined}
            variant="hero"
          />
        ) : (
          <BrandFullLogo />
        )}
      </div>

      {/* Description text area */}
      <div key={mode} className={styles.descriptionArea}>
        <p className={styles.descriptionText}>{descriptionText}</p>
      </div>
    </div>
  );
};
