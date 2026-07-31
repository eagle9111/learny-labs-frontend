'use client';
import { GoogleLogin } from '@react-oauth/google';
import { useLogin } from '../../hooks/useLogin';
import styles from './GoogleLoginForm.module.css';

export const GoogleLoginForm = () => {
  const { processSuccessfulLogin, reportLoginError, debugData } = useLogin();

  return (
      <div className={styles.container}>
        <h2 className={styles.title}>Welcome back!</h2>
        <p className={styles.subtitle}>Sign in to access your personalized tutoring sessions</p>
        
        <div className={styles.googleBtnContainer}>
          <div className={styles.googleBtnWrapper}>
            <GoogleLogin
              onSuccess={processSuccessfulLogin}
              onError={reportLoginError}
              shape="pill"
            />
          </div>
        </div>

        {debugData && (
          <div className={styles.debugContainer}>
            <h3 className={styles.debugTitle}>Raw Data (For Debugging):</h3>
            <pre className={styles.debugPre}>{JSON.stringify(debugData, null, 2)}</pre>
          </div>
        )}
      </div>
  );
};
