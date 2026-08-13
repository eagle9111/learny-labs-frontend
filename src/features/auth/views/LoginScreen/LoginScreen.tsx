'use client';

import { GoogleOAuthWrapper } from '../../components/GoogleOAuthWrapper/GoogleOAuthWrapper';
import { GoogleLoginForm } from '../../components/GoogleLoginForm/GoogleLoginForm';
import styles from './LoginScreen.module.css';

export const LoginScreen = () => {
  return (
    <GoogleOAuthWrapper>
      <div className={styles.layout}>
        <GoogleLoginForm />
      </div>
    </GoogleOAuthWrapper>
  );
};

