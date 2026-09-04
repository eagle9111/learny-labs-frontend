import React, { useState } from 'react';
import { Eye, EyeOff, Loader2, AlertCircle } from 'lucide-react';
import styles from '../AuthForms.module.css';
import { useStudentLogin } from '../../hooks/useStudentLogin';
import { AuthBlockedNotice } from '../AuthBlockedNotice/AuthBlockedNotice';

interface StudentLoginFormProps {
  onSuccess: () => void;
}

export const StudentLoginForm: React.FC<StudentLoginFormProps> = ({ onSuccess }) => {
  const {
    email,
    setEmail,
    password,
    setPassword,
    loading,
    error,
    isBlocked,
    handleLogin,
  } = useStudentLogin(onSuccess);

  const [showPassword, setShowPassword] = useState(false);

  return (
    <form className={styles.formContainer} onSubmit={handleLogin}>
      {error &&
        (isBlocked ? (
          <AuthBlockedNotice message={error} isStudent={true} />
        ) : (
          <div className={styles.errorBanner}>
            <AlertCircle className={styles.errorIcon} />
            <span>{error}</span>
          </div>
        ))}

      <div className={styles.inputGroup}>
        <label>Student Email</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={styles.input}
          placeholder="name@example.com"
          maxLength={255}
          required
          autoFocus
        />
      </div>

      <div className={styles.inputGroup}>
        <label>Student Password</label>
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
        <span className={styles.labelHint}>
          Students: Please contact your organization to get your email and password.
        </span>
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
