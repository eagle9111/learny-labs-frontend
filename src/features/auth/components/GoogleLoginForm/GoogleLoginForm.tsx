'use client';

import React from 'react';
import { GoogleLogin } from '@react-oauth/google';
import { useLogin } from '../../hooks/useLogin';
import { AuthBlockedNotice } from '../AuthBlockedNotice/AuthBlockedNotice';
import styles from './GoogleLoginForm.module.css';

export const GoogleLoginForm: React.FC = () => {
  const { processSuccessfulLogin, reportLoginError, blockedState } = useLogin();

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
            width="380"
          />
        </div>
      </div>
    </div>
  );
};
