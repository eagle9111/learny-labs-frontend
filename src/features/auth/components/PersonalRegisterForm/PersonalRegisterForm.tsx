'use client';

import React from 'react';
import { Eye, EyeOff, AlertCircle, CheckCircle2, Loader2, Mail, Lock, User as UserIcon, KeyRound } from 'lucide-react';
import styles from '../AuthForms.module.css';
import { usePersonalRegister } from '../../hooks/usePersonalRegister';
import { LoginResponse } from '../../interfaces/auth.interface';

interface PersonalRegisterFormProps {
  onSuccess: (data?: LoginResponse) => void;
  onSwitchToLogin?: () => void;
}

export const PersonalRegisterForm: React.FC<PersonalRegisterFormProps> = ({
  onSuccess,
  onSwitchToLogin,
}) => {
  const {
    fullName,
    setFullName,
    email,
    setEmail,
    verificationCode,
    setVerificationCode,
    password,
    setPassword,
    showPassword,
    setShowPassword,
    isSendingCode,
    codeSent,
    resendCooldown,
    codeSuccessMessage,
    loading,
    error,
    handleSendVerificationCode,
    handleSubmit,
  } = usePersonalRegister(onSuccess);

  return (
    <form className={styles.formContainer} onSubmit={handleSubmit}>
      {error && (
        <div className={styles.errorBanner} role="alert">
          <AlertCircle className={styles.errorIcon} size={16} />
          <span>{error}</span>
        </div>
      )}

      {codeSuccessMessage && (
        <div className={styles.successBanner} role="status">
          <CheckCircle2 className={styles.successIcon} size={16} />
          <span>{codeSuccessMessage}</span>
        </div>
      )}

      {/* Full Name */}
      <div className={styles.inputGroup}>
        <label htmlFor="reg-name-input">
          <span>Full Name</span>
        </label>
        <div className={styles.inputWithIcon}>
          <UserIcon size={16} className={styles.fieldLeadingIcon} />
          <input
            id="reg-name-input"
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className={`${styles.input} ${styles.inputPrefixed}`}
            placeholder="Alex Morgan"
            maxLength={100}
            required
            autoFocus
            autoComplete="name"
          />
        </div>
      </div>

      {/* Email with Send Code Action */}
      <div className={styles.inputGroup}>
        <label htmlFor="reg-email-input">
          <span>Email Address</span>
        </label>
        <div className={styles.emailWithAction}>
          <div className={`${styles.inputWithIcon} ${styles.emailInputWrapper}`}>
            <Mail size={16} className={styles.fieldLeadingIcon} />
            <input
              id="reg-email-input"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={`${styles.input} ${styles.inputPrefixed}`}
              placeholder="you@example.com"
              maxLength={255}
              required
              autoComplete="email"
            />
          </div>
          <button
            type="button"
            className={styles.sendCodeBtn}
            onClick={handleSendVerificationCode}
            disabled={isSendingCode || resendCooldown > 0}
            title={resendCooldown > 0 ? `Wait ${resendCooldown}s to resend` : 'Send verification code'}
          >
            {isSendingCode ? (
              <>
                <Loader2 size={14} className={styles.spinner} />
                <span>Sending...</span>
              </>
            ) : resendCooldown > 0 ? (
              <span>Resend ({resendCooldown}s)</span>
            ) : codeSent ? (
              <span>Resend Code</span>
            ) : (
              <span>Send Code</span>
            )}
          </button>
        </div>
      </div>

      {/* Verification Code */}
      <div className={styles.inputGroup}>
        <label htmlFor="reg-code-input">
          <span>6-Digit Verification Code</span>
        </label>
        <div className={styles.inputWithIcon}>
          <KeyRound size={16} className={styles.fieldLeadingIcon} />
          <input
            id="reg-code-input"
            type="text"
            value={verificationCode}
            onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
            className={`${styles.input} ${styles.inputPrefixed} ${styles.codeInput}`}
            placeholder="••••••"
            maxLength={6}
            required
            autoComplete="one-time-code"
          />
        </div>
      </div>

      {/* Password */}
      <div className={styles.inputGroup}>
        <label htmlFor="reg-password-input">
          <span>Password</span>
        </label>
        <div className={`${styles.inputWithIcon} ${styles.passwordWrapper}`}>
          <Lock size={16} className={styles.fieldLeadingIcon} />
          <input
            id="reg-password-input"
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={`${styles.input} ${styles.inputPrefixed} ${styles.passwordInput}`}
            placeholder="Min. 8 characters (A-Z, 0-9, symbol)"
            maxLength={128}
            required
            autoComplete="new-password"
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

      {/* Submit Button */}
      <button type="submit" className={styles.submitButton} disabled={loading}>
        {loading ? (
          <>
            <Loader2 size={16} className={styles.spinner} />
            <span>Creating Account...</span>
          </>
        ) : (
          <span>Create Account</span>
        )}
      </button>

      {/* Switch to Login */}
      {onSwitchToLogin && (
        <div className={styles.switchPrompt}>
          <span>Already have an account?</span>
          <button type="button" className={styles.switchActionBtn} onClick={onSwitchToLogin}>
            Sign in
          </button>
        </div>
      )}
    </form>
  );
};
