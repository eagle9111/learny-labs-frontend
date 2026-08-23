'use client';

import React from 'react';
import Link from 'next/link';
import { GoogleLogin } from '@react-oauth/google';
import { useLogin } from '../../hooks/useLogin';
import styles from './GoogleLoginForm.module.css';

export const GoogleLoginForm: React.FC = () => {
  const { processSuccessfulLogin, reportLoginError, debugData } = useLogin();

  return (
    <div className={styles.container}>
      {/* Google Login Button */}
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

      {debugData && (
        <div className={styles.debugContainer}>
          <h3 className={styles.debugTitle}>Authentication Telemetry (Debug):</h3>
          <pre className={styles.debugPre}>{JSON.stringify(debugData, null, 2)}</pre>
        </div>
      )}
    </div>
  );
};
