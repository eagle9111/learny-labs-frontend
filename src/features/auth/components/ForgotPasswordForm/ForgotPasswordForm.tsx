import React from 'react';
import { AlertCircle, CheckCircle2, ArrowLeft } from 'lucide-react';
import styles from '../AuthForms.module.css';
import { useForgotPassword } from '../../hooks/useForgotPassword';

interface ForgotPasswordFormProps {
  onBackToLogin?: () => void;
}

export const ForgotPasswordForm: React.FC<ForgotPasswordFormProps> = ({ onBackToLogin }) => {
  const {
    email,
    setEmail,
    loading,
    error,
    successMessage,
    handleSubmit,
  } = useForgotPassword();

  return (
    <form className={styles.formContainer} onSubmit={handleSubmit}>
      <div className={styles.inputGroup}>
        <label htmlFor="reset-email">Account Email</label>
        <input
          id="reset-email"
          autoComplete="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={styles.input}
          placeholder="you@example.com"
          maxLength={255}
          required
        />
      </div>

      {error && (
        <div className={styles.errorBanner} role="alert">
          <AlertCircle size={16} className={styles.errorIcon} />
          <span>{error}</span>
        </div>
      )}

      {successMessage && (
        <div className={styles.successBanner} role="status">
          <CheckCircle2 size={16} className={styles.successIcon} />
          <span>{successMessage}</span>
        </div>
      )}

      <div className={styles.navRow}>
        {onBackToLogin && (
          <button
            type="button"
            className={styles.backStepButton}
            onClick={onBackToLogin}
            disabled={loading}
          >
            <ArrowLeft size={16} />
            <span>Back</span>
          </button>
        )}
        <button type="submit" className={styles.submitButton} disabled={loading}>
          {loading ? 'Sending Temporary Password...' : 'Send Temporary Password'}
        </button>
      </div>
    </form>
  );
};
