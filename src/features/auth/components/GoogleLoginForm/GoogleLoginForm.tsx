'use client';

import React from 'react';
import { useGoogleButtonWidth } from '../../hooks/useGoogleButtonWidth';
import { GoogleLogin } from '@react-oauth/google';
import { useLogin } from '../../hooks/useLogin';
import { useGoogleRedirect } from '../../hooks/useGoogleRedirect';
import { AuthBlockedNotice } from '../AuthBlockedNotice/AuthBlockedNotice';
import styles from './GoogleLoginForm.module.css';

import { LoginResponse } from '../../interfaces/auth.interface';

interface GoogleLoginFormProps {
  onSuccess: (data?: LoginResponse) => void;
}

export const GoogleLoginForm: React.FC<GoogleLoginFormProps> = ({ onSuccess }) => {
  const { ref, width } = useGoogleButtonWidth();
  const { processSuccessfulLogin, reportLoginError, blockedState } = useLogin({ onSuccess });
  const loginUri = useGoogleRedirect(processSuccessfulLogin, reportLoginError);

  return (
    <div className={styles.container}>
      {blockedState?.isBlocked && (
        <AuthBlockedNotice
          message={blockedState.message}
          isStudent={blockedState.isStudent}
        />
      )}
      <div className={styles.googleBtnContainer}>
        <div ref={ref} className={styles.googleBtnWrapper}>
          <GoogleLogin
            key={loginUri || 'popup'}
            ux_mode={loginUri ? 'redirect' : 'popup'}
            login_uri={loginUri}
            onSuccess={processSuccessfulLogin}
            onError={reportLoginError}
            shape="rectangular"
            theme="outline"
            text="continue_with"
            size="large"
            width={String(width)}
          />
        </div>
      </div>
    </div>
  );
};
