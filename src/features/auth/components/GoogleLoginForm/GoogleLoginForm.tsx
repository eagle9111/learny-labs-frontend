'use client';

import React from 'react';
import { GoogleLogin } from '@react-oauth/google';
import { useLogin } from '../../hooks/useLogin';
import { AuthBlockedNotice } from '../AuthBlockedNotice/AuthBlockedNotice';
import styles from './GoogleLoginForm.module.css';

import { LoginResponse } from '../../interfaces/auth.interface';

interface GoogleLoginFormProps {
  onSuccess: (data?: LoginResponse) => void;
}

export const GoogleLoginForm: React.FC<GoogleLoginFormProps> = ({ onSuccess }) => {
  const { processSuccessfulLogin, reportLoginError, blockedState } = useLogin({ onSuccess });

  return (
    <div className={styles.container}>
      {blockedState?.isBlocked && (
        <AuthBlockedNotice
          message={blockedState.message}
          isStudent={blockedState.isStudent}
        />
      )}
      <div className={styles.googleBtnContainer}>
        <div className={styles.googleBtnWrapper}>
          <GoogleLogin
            onSuccess={processSuccessfulLogin}
            onError={reportLoginError}
            shape="rectangular"
            theme="outline"
            text="continue_with"
            size="large"
            width="360"
          />
        </div>
      </div>
    </div>
  );
};
