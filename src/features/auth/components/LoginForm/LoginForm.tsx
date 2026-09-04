'use client';

import React, { useState } from 'react';
import { Eye, EyeOff, AlertCircle, Loader2 } from 'lucide-react';
import styles from '../AuthForms.module.css';
import { useUnifiedLogin } from '../../hooks/useUnifiedLogin';
import { AuthBlockedNotice } from '../AuthBlockedNotice/AuthBlockedNotice';

import { LoginResponse } from '../../interfaces/auth.interface';

interface LoginFormProps {
  onSuccess: (data?: LoginResponse) => void;
  onForgotPassword?: () => void;
}

export const LoginForm: React.FC<LoginFormProps> = ({ onSuccess, onForgotPassword }) => {
  const {
    email,
    setEmail,
    password,
    setPassword,
    loading,
    error,
    isBlocked,
    isStudentBlocked,
    handleLogin,
  } = useUnifiedLogin(onSuccess);

  const [showPassword, setShowPassword] = useState<boolean>(false);

  return (
    <form className={styles.formContainer} onSubmit={handleLogin}>
      {error &&
        (isBlocked ? (
          <AuthBlockedNotice
            message={error}
            isStudent={isStudentBlocked}
            userEmail={email}
          />
        ) : (
          <div className={styles.errorBanner}>
            <AlertCircle className={styles.errorIcon} />
            <span>{error}</span>
          </div>
        ))}

      <div className={styles.inputGroup}>
        <label htmlFor="login-email-input">
          <span>Student or Org Email</span>
        </label>
        <input
          id="login-email-input"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={styles.input}
          placeholder="student@school.edu or org@learny-labs.com"
          maxLength={255}
          required
          autoFocus
          autoComplete="email"
        />
        <span className={styles.hintText}>Individual learners sign in with Google above.</span>
      </div>

      <div className={styles.inputGroup}>
        <label htmlFor="login-password-input">
          <span>Password</span>
          {onForgotPassword && (
            <button
              type="button"
              className={styles.forgotPasswordLink}
              onClick={onForgotPassword}
            >
              Forgot password?
            </button>
          )}
        </label>
        <div className={styles.passwordWrapper}>
          <input
            id="login-password-input"
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={`${styles.input} ${styles.passwordInput}`}
            placeholder="••••••••"
            maxLength={128}
            required
            autoComplete="current-password"
          />
          <button
            type="button"
            className={styles.passwordToggleBtn}
            onClick={() => setShowPassword(!showPassword)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
          </button>
        </div>
      </div>

      <button type="submit" className={styles.submitButton} disabled={loading}>
        {loading ? (
          <>
            <Loader2 size={15} className={styles.spinner} />
            <span>Signing in...</span>
          </>
        ) : (
          <span>Sign In</span>
        )}
      </button>
    </form>
  );
};
