'use client';

import React from 'react';
import { Eye, EyeOff, AlertCircle } from 'lucide-react';
import { useAdminLogin } from '../../hooks/useAdminLogin';
import styles from './AdminLoginView.module.css';

export const AdminLoginView: React.FC = () => {
  const {
    email,
    password,
    showPassword,
    isSubmitting,
    errorMessage,
    handleEmailChange,
    handlePasswordChange,
    toggleShowPassword,
    handleSubmit,
  } = useAdminLogin();

  return (
    <div className={styles.pageLayout}>
      <main className={styles.mainStage}>
        <div className={styles.logoContainer}>
          <span className={styles.brandText}>Learny Labs</span>
        </div>

        <div className={styles.headingSection}>
          <h1 className={styles.mainTitle}>Admin Sign In</h1>
          <p className={styles.subTitle}>Sign in to Learny Labs Administrator Console</p>
        </div>

        {errorMessage && (
          <div className={styles.errorBanner} role="alert">
            <AlertCircle size={16} />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.inputGroup}>
            <label htmlFor="admin-email" className={styles.label}>
              Email
            </label>
            <div className={styles.inputWrapper}>
              <input
                id="admin-email"
                type="email"
                value={email}
                onChange={handleEmailChange}
                placeholder="Email address"
                maxLength={255}
                required
                autoComplete="email"
                className={styles.input}
                disabled={isSubmitting}
              />
            </div>
          </div>

          <div className={styles.inputGroup}>
            <label htmlFor="admin-password" className={styles.label}>
              Password
            </label>
            <div className={styles.inputWrapper}>
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={handlePasswordChange}
                placeholder="Password"
                maxLength={128}
                required
                autoComplete="current-password"
                className={`${styles.input} ${styles.inputWithToggle}`}
                disabled={isSubmitting}
              />
              <button
                type="button"
                onClick={toggleShowPassword}
                className={styles.passwordToggle}
                tabIndex={-1}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className={styles.submitBtn}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <div className={styles.btnSpinner} />
            ) : (
              <span>Sign In</span>
            )}
          </button>
        </form>
      </main>
    </div>
  );
};
