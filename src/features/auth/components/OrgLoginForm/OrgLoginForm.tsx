import React, { useState } from 'react';
import { Eye, EyeOff, AlertCircle, Loader2 } from 'lucide-react';
import styles from '../AuthForms.module.css';
import { useOrgLogin } from '../../hooks/useOrgLogin';
import { AuthBlockedNotice } from '../AuthBlockedNotice/AuthBlockedNotice';

interface OrgLoginFormProps {
  onSuccess: () => void;
  onForgotPassword?: () => void;
}

export const OrgLoginForm: React.FC<OrgLoginFormProps> = ({ onSuccess, onForgotPassword }) => {
  const {
    email,
    setEmail,
    password,
    setPassword,
    loading,
    error,
    isBlocked,
    handleLogin,
  } = useOrgLogin(onSuccess);

  const [showPassword, setShowPassword] = useState(false);

  return (
    <form className={styles.formContainer} onSubmit={handleLogin}>
      {error &&
        (isBlocked ? (
          <AuthBlockedNotice message={error} isStudent={false} userEmail={email} />
        ) : (
          <div className={styles.errorBanner}>
            <AlertCircle className={styles.errorIcon} />
            <span>{error}</span>
          </div>
        ))}

      <div className={styles.inputGroup}>
        <label>
          <span>Organization Email</span>
        </label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={styles.input}
          placeholder="org@learny-labs.com"
          maxLength={255}
          required
          autoFocus
        />
      </div>

      <div className={styles.inputGroup}>
        <label>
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
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={`${styles.input} ${styles.passwordInput}`}
            placeholder="••••••••"
            maxLength={128}
            required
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
