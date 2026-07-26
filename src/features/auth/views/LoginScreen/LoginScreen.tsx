'use client';
import { GoogleLoginForm } from '../../components/GoogleLoginForm/GoogleLoginForm';
import styles from './LoginScreen.module.css';

export const LoginScreen = () => {
  return (
    <div className={styles.layout}>
      <GoogleLoginForm />
    </div>
  );
};
