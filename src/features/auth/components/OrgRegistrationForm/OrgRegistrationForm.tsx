import React, { useState } from 'react';
import {
  Check,
  ChevronRight,
  ChevronLeft,
  Building2,
  Mail,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import styles from '../AuthForms.module.css';
import { ImageUploader } from '../ImageUploader/ImageUploader';
import { useOrgRegistration, type RegistrationStep } from '../../hooks/useOrgRegistration';

interface OrgRegistrationFormProps {
  onSuccess: () => void;
  logoFile?: File | null;
  onLogoSelected?: (file: File | null) => void;
}

export const OrgRegistrationForm: React.FC<OrgRegistrationFormProps> = ({
  onSuccess,
  logoFile,
  onLogoSelected,
}) => {
  const {
    currentStep,
    nextStep,
    prevStep,
    goToStep,
    formData,
    handleChange,
    logoPreviewUrl,
    setLogoFile,
    loading,
    error,
    isSendingCode,
    codeSent,
    resendCooldown,
    codeSuccessMessage,
    isSubmitted,
    submittedData,
    handleSendVerificationCode,
    handleRegister,
  } = useOrgRegistration(onSuccess, logoFile, onLogoSelected);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const formatCooldown = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const stepsList: Array<{ step: RegistrationStep; title: string; icon: React.ReactNode }> = [
    { step: 1, title: 'Profile', icon: <Building2 size={14} /> },
    { step: 2, title: 'Domain & Code', icon: <Mail size={14} /> },
    { step: 3, title: 'Security', icon: <Lock size={14} /> },
  ];

  if (isSubmitted) {
    return (
      <div className={styles.submittedContainer}>
        <div className={styles.submittedIconBox}>
          <Clock size={36} />
        </div>
        <h2 className={styles.submittedTitle}>Application Under Review</h2>
        <p className={styles.submittedDescription}>
          Thank you for registering <strong>{submittedData?.org_name || formData.org_name}</strong>.
          Your application has been received and is currently under administrative review.
        </p>
        <div className={styles.submittedNotice}>
          <Mail size={16} className={styles.submittedNoticeIcon} />
          <span>
            Once approved by our administrators, you will receive a confirmation email at{' '}
            <strong>{submittedData?.verification_email || formData.verification_email}</strong>.
          </span>
        </div>
        <button
          type="button"
          className={styles.backToLoginBtn}
          onClick={onSuccess}
        >
          Return to Sign In
        </button>
      </div>
    );
  }

  return (
    <form className={styles.formContainer} onSubmit={handleRegister}>
      {/* Visual Stepper Header */}
      <div className={styles.stepperContainer}>
        {stepsList.map((s, idx) => {
          const isCompleted = currentStep > s.step;
          const isActive = currentStep === s.step;

          return (
            <React.Fragment key={s.step}>
              <button
                type="button"
                className={`${styles.stepNode} ${isActive ? styles.stepNodeActive : ''} ${
                  isCompleted ? styles.stepNodeCompleted : ''
                }`}
                onClick={() => goToStep(s.step)}
              >
                <div className={styles.stepCircle}>
                  {isCompleted ? <Check size={12} strokeWidth={3} /> : s.icon}
                </div>
                <span className={styles.stepTitle}>{s.title}</span>
              </button>

              {idx < stepsList.length - 1 && (
                <div
                  className={`${styles.stepConnector} ${
                    currentStep > s.step ? styles.stepConnectorActive : ''
                  }`}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>

      {/* Global Error Banner */}
      {error && (
        <div className={styles.errorBanner}>
          <AlertCircle size={16} className={styles.errorIcon} />
          <span>{error}</span>
        </div>
      )}

      {/* STEP 1: ORGANIZATION & ADMIN PROFILE */}
      {currentStep === 1 && (
        <div className={styles.stepPanel}>
          <div className={styles.inputGroup}>
            <label>
              Organization Logo
              <span className={styles.labelHint}>Required</span>
            </label>
            <ImageUploader
              onImageSelected={setLogoFile}
              currentImage={logoPreviewUrl || undefined}
              selectedFileName={logoFile?.name}
            />
          </div>

          <div className={styles.inputGroup}>
            <label>Organization / School Name</label>
            <input
              type="text"
              name="org_name"
              value={formData.org_name}
              onChange={handleChange}
              className={styles.input}
              placeholder="e.g. Acme Academy"
              required
              autoFocus
            />
          </div>

          <div className={styles.inputGroup}>
            <label>Primary Administrator Name</label>
            <input
              type="text"
              name="personal_name"
              value={formData.personal_name}
              onChange={handleChange}
              className={styles.input}
              placeholder="e.g. Dr. Jane Smith"
              required
            />
          </div>

          <div className={styles.inputGroup}>
            <label>Website URL (Optional)</label>
            <input
              type="url"
              name="website_url"
              value={formData.website_url}
              onChange={handleChange}
              className={styles.input}
              placeholder="https://acme.edu"
            />
          </div>

          <div className={styles.stepActions}>
            <button
              type="button"
              className={styles.submitButton}
              onClick={nextStep}
            >
              <span>Continue to Domain Setup</span>
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: DOMAIN SLUG & VERIFICATION CODE */}
      {currentStep === 2 && (
        <div className={styles.stepPanel}>
          <div className={styles.inputGroup}>
            <label>Organization Login Email</label>
            <div className={styles.slugInputContainer}>
              <input
                type="text"
                name="org_email_slug"
                value={formData.org_email_slug}
                onChange={handleChange}
                className={`${styles.input} ${styles.slugInput}`}
                placeholder="acme"
                required
                autoFocus
              />
              <span className={styles.slugDomain}>@learny-labs.com</span>
            </div>
          </div>

          <div className={styles.inputGroup}>
            <label>Verification / Recovery Email</label>
            <div className={styles.emailWithAction}>
              <input
                type="email"
                name="verification_email"
                value={formData.verification_email}
                onChange={handleChange}
                className={styles.input}
                placeholder="admin@example.com"
                required
              />
              <button
                type="button"
                className={styles.sendCodeBtn}
                onClick={handleSendVerificationCode}
                disabled={isSendingCode || resendCooldown > 0}
              >
                {isSendingCode
                  ? 'Sending...'
                  : resendCooldown > 0
                  ? `Resend (${formatCooldown(resendCooldown)})`
                  : codeSent
                  ? 'Resend Code'
                  : 'Send Code'}
              </button>
            </div>
          </div>

          {codeSuccessMessage && (
            <div className={styles.successBanner}>
              <CheckCircle2 size={16} className={styles.successIcon} />
              <span>{codeSuccessMessage}</span>
            </div>
          )}

          <div className={styles.inputGroup}>
            <label>6-Digit Verification Code</label>
            <input
              type="text"
              name="verification_code"
              value={formData.verification_code}
              onChange={handleChange}
              className={`${styles.input} ${styles.codeInput}`}
              placeholder="123456"
              maxLength={6}
              autoComplete="one-time-code"
              required
            />
            <span className={styles.hintText}>
              Code valid for 5 days. Resend available every 3 min.
            </span>
          </div>

          <div className={styles.navRow}>
            <button
              type="button"
              className={styles.backStepButton}
              onClick={prevStep}
            >
              <ChevronLeft size={16} />
              <span>Back</span>
            </button>
            <button
              type="button"
              className={styles.submitButton}
              onClick={nextStep}
            >
              <span>Continue to Security</span>
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: SECURITY & PASSWORD CREATION */}
      {currentStep === 3 && (
        <div className={styles.stepPanel}>
          {/* Quick Review Badge Card */}
          <div className={styles.summaryCard}>
            <div className={styles.summaryRow}>
              <span className={styles.summaryLabel}>Organization:</span>
              <span className={styles.summaryValue}>{formData.org_name || '—'}</span>
            </div>
            <div className={styles.summaryRow}>
              <span className={styles.summaryLabel}>Login Address:</span>
              <span className={styles.summaryValue}>
                {formData.org_email_slug ? `${formData.org_email_slug}@learny-labs.com` : '—'}
              </span>
            </div>
            <div className={styles.summaryRow}>
              <span className={styles.summaryLabel}>Recovery:</span>
              <span className={styles.summaryValue}>{formData.verification_email || '—'}</span>
            </div>
          </div>

          <div className={styles.inputGroup}>
            <label>Master Password</label>
            <div className={styles.passwordWrapper}>
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={formData.password}
                onChange={handleChange}
                className={`${styles.input} ${styles.passwordInput}`}
                placeholder="At least 8 characters"
                required
                autoFocus
              />
              <button
                type="button"
                className={styles.passwordToggleBtn}
                onClick={() => setShowPassword(!showPassword)}
                title={showPassword ? 'Hide password' : 'Show password'}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? (
                  <EyeOff size={16} className={styles.toggleIcon} />
                ) : (
                  <Eye size={16} className={styles.toggleIcon} />
                )}
              </button>
            </div>
          </div>

          <div className={styles.inputGroup}>
            <label>Confirm Password</label>
            <div className={styles.passwordWrapper}>
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                className={`${styles.input} ${styles.passwordInput}`}
                placeholder="Re-enter password"
                required
              />
              <button
                type="button"
                className={styles.passwordToggleBtn}
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                title={showConfirmPassword ? 'Hide password' : 'Show password'}
                aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
              >
                {showConfirmPassword ? (
                  <EyeOff size={16} className={styles.toggleIcon} />
                ) : (
                  <Eye size={16} className={styles.toggleIcon} />
                )}
              </button>
            </div>
          </div>

          <div className={styles.navRow}>
            <button
              type="button"
              className={styles.backStepButton}
              onClick={prevStep}
              disabled={loading}
            >
              <ChevronLeft size={16} />
              <span>Back</span>
            </button>
            <button
              type="submit"
              className={styles.submitButton}
              disabled={loading}
            >
              {loading ? 'Creating Workspace...' : 'Register Organization'}
            </button>
          </div>
        </div>
      )}
    </form>
  );
};
