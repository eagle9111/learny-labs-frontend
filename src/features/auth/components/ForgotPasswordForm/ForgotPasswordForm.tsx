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
        <label>Account Email</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={styles.input}
          placeholder="you@example.com"
          maxLength={255}
          required
          autoFocus
        />
      </div>

      {error && (
        <div className={styles.errorBanner}>
          <AlertCircle size={16} className={styles.errorIcon} />
          <span>{error}</span>
        </div>
      )}

      {successMessage && (
        <div className={styles.successBanner}>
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
