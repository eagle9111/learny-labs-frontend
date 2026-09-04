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
  Globe,
  ShieldCheck,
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

  const stepsList: Array<{ step: RegistrationStep; title: string; subtitle: string; icon: React.ReactNode }> = [
    { step: 1, title: 'Profile', subtitle: 'Brand & Identity', icon: <Building2 size={14} /> },
    { step: 2, title: 'Domain', subtitle: 'Verification & Slug', icon: <Mail size={14} /> },
    { step: 3, title: 'Security', subtitle: 'Master Credentials', icon: <Lock size={14} /> },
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
      {/* Enterprise Stepper Header */}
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
                  {isCompleted ? <Check size={13} strokeWidth={3} /> : s.icon}
                </div>
                <div className={styles.stepTextCol}>
                  <span className={styles.stepTitle}>{s.title}</span>
                  <span className={styles.stepSubtitle}>{s.subtitle}</span>
                </div>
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
              <span>Organization Logo</span>
            </label>
            <ImageUploader
              onImageSelected={setLogoFile}
              currentImage={logoPreviewUrl || undefined}
              selectedFileName={logoFile?.name}
            />
          </div>

          <div className={styles.twoColRow}>
            <div className={styles.inputGroup}>
              <label>Organization / Institution Name</label>
              <input
                type="text"
                name="org_name"
                value={formData.org_name}
                onChange={handleChange}
                className={styles.input}
                placeholder="e.g. Stanford University"
                maxLength={150}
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
                maxLength={100}
                required
              />
            </div>
          </div>

          <div className={styles.inputGroup}>
            <label>
              <span>Official Website URL</span>
              <span className={styles.labelHint}>Optional</span>
            </label>
            <div className={styles.inputWithIcon}>
              <Globe size={16} className={styles.fieldLeadingIcon} />
              <input
                type="url"
                name="website_url"
                value={formData.website_url}
                onChange={handleChange}
                className={`${styles.input} ${styles.inputPrefixed}`}
                placeholder="https://stanford.edu"
                maxLength={2048}
              />
            </div>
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
            <label>
              <span>Organization Workplace Address</span>
              <span className={styles.labelHint}>Unique Workspace ID</span>
            </label>
            <div className={styles.slugInputContainer}>
              <input
                type="text"
                name="org_email_slug"
                value={formData.org_email_slug}
                onChange={handleChange}
                className={`${styles.input} ${styles.slugInput}`}
                placeholder="stanford"
                maxLength={100}
                required
                autoFocus
              />
              <span className={styles.slugDomain}>@learny-labs.com</span>
            </div>
            {formData.org_email_slug && (
              <span className={styles.portalPreviewText}>
                Portal address: <strong>https://learny-labs.com/org/{formData.org_email_slug}</strong>
              </span>
            )}
          </div>

          <div className={styles.inputGroup}>
            <label>Administrator Verification Email</label>
            <div className={styles.emailWithAction}>
              <input
                type="email"
                name="verification_email"
                value={formData.verification_email}
                onChange={handleChange}
                className={styles.input}
                placeholder="admin@institution.edu"
                maxLength={255}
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
              Security code sent to your email. Valid for 5 days.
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
            <div className={styles.summaryHeader}>
              <ShieldCheck size={16} className={styles.summaryIcon} />
              <span>Review Organization Details</span>
            </div>
            <div className={styles.summaryGrid}>
              <div className={styles.summaryItem}>
                <span className={styles.summaryLabel}>Organization</span>
                <span className={styles.summaryValue}>{formData.org_name || '—'}</span>
              </div>
              <div className={styles.summaryItem}>
                <span className={styles.summaryLabel}>Workplace Email</span>
                <span className={styles.summaryValue}>
                  {formData.org_email_slug ? `${formData.org_email_slug}@learny-labs.com` : '—'}
                </span>
              </div>
              <div className={styles.summaryItem}>
                <span className={styles.summaryLabel}>Primary Administrator</span>
                <span className={styles.summaryValue}>{formData.personal_name || '—'}</span>
              </div>
              <div className={styles.summaryItem}>
                <span className={styles.summaryLabel}>Recovery Contact</span>
                <span className={styles.summaryValue}>{formData.verification_email || '—'}</span>
              </div>
            </div>
          </div>

          <div className={styles.twoColRow}>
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
                  maxLength={128}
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
                  maxLength={128}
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
              {loading ? 'Creating Enterprise Workspace...' : 'Complete Registration'}
            </button>
          </div>
        </div>
      )}
    </form>
  );
};
