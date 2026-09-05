'use client';

import React from 'react';
import {
  Mail,
  Lock,
  ShieldCheck,
  CheckCircle2,
  Loader2,
  Info,
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Check,
  KeyRound
} from 'lucide-react';
import { GoogleLogin } from '@react-oauth/google';
import { useAccountSecurity } from '../../hooks/useAccountSecurity';
import { useChangePassword } from '../../hooks/useChangePassword';
import styles from './AccountSecurityTab.module.css';

export const AccountSecurityTab: React.FC = () => {
  const {
    providersData,
    isLoading,
    error,
    successMessage,
    isGoogle,
    hasPassword,
    flowStep,
    // Step 1
    currentVerificationCode,
    setCurrentVerificationCode,
    isCurrentCodeSent,
    isRequestingCurrentCode,
    isVerifyingCurrentCode,
    currentCodeCooldown,
    handleStartChangeLink,
    handleVerifyCurrentGoogle,
    handleRequestCurrentEmailCode,
    handleVerifyCurrentEmailCode,
    // Step 2
    handleSelectRelinkTarget,
    handleBackToChoices,
    handleCancel,
    // Step 3A
    handleRelinkGoogle,
    handleGoogleError,
    // Step 3B
    newEmail,
    setNewEmail,
    newEmailCode,
    setNewEmailCode,
    newAccountPassword,
    setNewAccountPassword,
    showNewAccountPassword,
    setShowNewAccountPassword,
    needsPassword,
    passwordValidation,
    isNewCodeSent,
    isRequestingNewCode,
    isVerifyingNewCode,
    newCodeCooldown,
    handleRequestNewEmailCode,
    handleVerifyNewEmailCode,
    isGoogleProcessing,
    refetchProviders
  } = useAccountSecurity();

  const {
    isOpen: isChangePasswordOpen,
    handleOpen: handleOpenChangePasswordRaw,
    handleClose: handleCloseChangePassword,
    oldPassword,
    setOldPassword,
    newPassword,
    setNewPassword,
    confirmPassword,
    setConfirmPassword,
    showOldPassword,
    setShowOldPassword,
    showNewPassword,
    setShowNewPassword,
    showConfirmPassword,
    setShowConfirmPassword,
    passwordValidation: changePasswordValidation,
    passwordsMatch,
    loading: isChangingPassword,
    error: changePasswordError,
    successMessage: changePasswordSuccess,
    handleChangePassword,
  } = useChangePassword({
    hasPassword,
    onSuccess: refetchProviders,
  });

  const handleOpenChangePassword = () => {
    if (flowStep !== 'idle') {
      handleCancel();
    }
    handleOpenChangePasswordRaw();
  };

  const handleStartChangeLinkEnhanced = () => {
    if (isChangePasswordOpen) {
      handleCloseChangePassword();
    }
    handleStartChangeLink();
  };

  if (isLoading) {
    return (
      <div className={styles.loadingBox}>
        <Loader2 className={styles.spinner} size={24} />
        <span>Loading account details...</span>
      </div>
    );
  }

  const isDrawerOpen = flowStep !== 'idle';

  return (
    <div className={styles.container}>
      {/* Alert Notices */}
      {successMessage && (
        <div className={styles.alertSuccess} role="alert">
          <CheckCircle2 size={16} className={styles.alertIcon} />
          <span>{successMessage}</span>
        </div>
      )}
      {error && (
        <div className={styles.alertError} role="alert">
          <Info size={16} className={styles.alertIcon} />
          <span>{error}</span>
        </div>
      )}

      {/* Single Unified Account & Provider Card */}
      <div className={styles.card}>
        <div className={styles.cardHeader}>
          <div className={styles.cardTitleGroup}>
            <div className={styles.cardIconBox}>
              <ShieldCheck size={18} />
            </div>
            <div>
              <h4 className={styles.cardTitle}>Current Account & Provider</h4>
              <p className={styles.cardDescription}>
                Your active authentication identity linked to Learny Labs.
              </p>
            </div>
          </div>
        </div>

        {/* Current Identity Row */}
        <div className={styles.accountRow}>
          <div className={styles.accountLeft}>
            <div className={styles.providerIconCircle}>
              {isGoogle ? (
                <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
              ) : (
                <Lock size={18} className={styles.lockIcon} />
              )}
            </div>
            <div className={styles.accountMeta}>
              <div className={styles.emailRow}>
                <span className={styles.emailText}>{providersData?.email}</span>
                <span className={styles.badgeVerified}>
                  <CheckCircle2 size={12} />
                  <span>Verified</span>
                </span>
              </div>
              <span className={styles.providerSubtitle}>
                <span className={styles.statusDotActive} />
                {isGoogle ? 'Signed in with Google' : 'Signed in with Password'}
              </span>
            </div>
          </div>

          {!isDrawerOpen && (
            <button
              type="button"
              className={styles.changeLinkBtn}
              onClick={handleStartChangeLinkEnhanced}
            >
              Change Link
            </button>
          )}
        </div>

        {/* Change Link Multi-Step Flow */}
        {isDrawerOpen && (
          <div className={styles.changeLinkDrawer}>
            {/* STEP 1: Verify Current Identity */}
            {flowStep === 'verify_current' && (
              <div className={styles.subflowContainer}>
                <div className={styles.drawerHeader}>
                  <h5 className={styles.drawerTitle}>
                    {isGoogle ? 'Verify Your Current Google Identity' : 'Verify Ownership of Current Email'}
                  </h5>
                  <p className={styles.drawerSubtitle}>
                    {isGoogle ? (
                      <>
                        To protect your account, please confirm ownership by signing in with your currently linked Google account (<strong>{providersData?.email}</strong>).
                      </>
                    ) : (
                      <>
                        To protect your account, we need to confirm ownership of your currently registered email address (<strong>{providersData?.email}</strong>).
                      </>
                    )}
                  </p>
                </div>

                {isGoogle ? (
                  <div className={styles.googleAuthBox}>
                    <p className={styles.googleAuthDesc}>
                      Sign in with <strong>{providersData?.email}</strong> to unlock account relinking.
                    </p>

                    {isGoogleProcessing ? (
                      <div className={styles.processingBox}>
                        <Loader2 className={styles.spinner} size={18} />
                        <span>Verifying current Google account...</span>
                      </div>
                    ) : (
                      <div className={styles.googleBtnContainer}>
                        <GoogleLogin
                          onSuccess={(res) => {
                            if (res.credential) {
                              handleVerifyCurrentGoogle(res.credential);
                            }
                          }}
                          onError={handleGoogleError}
                          text="continue_with"
                          shape="rectangular"
                          theme="outline"
                          size="large"
                        />
                      </div>
                    )}

                    <button
                      type="button"
                      className={styles.ghostButton}
                      onClick={handleCancel}
                      disabled={isGoogleProcessing}
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <div>
                    {!isCurrentCodeSent ? (
                      <div className={styles.emailCodeForm}>
                        <p className={styles.formHint}>
                          We will send a 6-digit confirmation code to <strong>{providersData?.email}</strong> to confirm your identity.
                        </p>
                        <div className={styles.drawerFooterRow}>
                          <button
                            type="button"
                            className={styles.primaryButton}
                            onClick={handleRequestCurrentEmailCode}
                            disabled={isRequestingCurrentCode}
                          >
                            {isRequestingCurrentCode && <Loader2 className={styles.spinner} size={14} />}
                            <span>{isRequestingCurrentCode ? 'Sending Code...' : 'Send Verification Code'}</span>
                          </button>
                          <button
                            type="button"
                            className={styles.ghostButton}
                            onClick={handleCancel}
                            disabled={isRequestingCurrentCode}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <form onSubmit={handleVerifyCurrentEmailCode} className={styles.emailCodeForm}>
                        <div className={styles.formGroup}>
                          <label className={styles.formLabel}>
                            Enter 6-Digit Code sent to <strong>{providersData?.email}</strong>
                          </label>
                          <input
                            type="text"
                            maxLength={6}
                            className={`${styles.formInput} ${styles.codeInput}`}
                            placeholder="000000"
                            value={currentVerificationCode}
                            onChange={(e) => setCurrentVerificationCode(e.target.value.replace(/\D/g, ''))}
                            required
                            autoFocus
                            disabled={isVerifyingCurrentCode}
                          />
                        </div>

                        <div className={styles.drawerFooterRow}>
                          <button
                            type="submit"
                            className={styles.primaryButton}
                            disabled={isVerifyingCurrentCode || currentVerificationCode.length !== 6}
                          >
                            {isVerifyingCurrentCode && <Loader2 className={styles.spinner} size={14} />}
                            <span>{isVerifyingCurrentCode ? 'Verifying...' : 'Verify Code'}</span>
                          </button>

                          {currentCodeCooldown > 0 ? (
                            <span className={styles.countdownText}>
                              Resend in {currentCodeCooldown}s
                            </span>
                          ) : (
                            <button
                              type="button"
                              className={styles.secondaryButton}
                              onClick={handleRequestCurrentEmailCode}
                              disabled={isRequestingCurrentCode}
                            >
                              Resend Code
                            </button>
                          )}

                          <button
                            type="button"
                            className={styles.ghostButton}
                            onClick={handleCancel}
                            disabled={isVerifyingCurrentCode}
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* STEP 2: Choose Target */}
            {flowStep === 'choose_target' && (
              <div>
                <div className={styles.verifiedIdentityBanner}>
                  <CheckCircle2 size={16} />
                  <span>Identity confirmed for <strong>{providersData?.email}</strong></span>
                </div>

                <div className={styles.drawerHeader}>
                  <h5 className={styles.drawerTitle}>Change link to what?</h5>
                  <p className={styles.drawerSubtitle}>
                    Select how you want to update your account link:
                  </p>
                </div>

                <div className={styles.methodChoiceGrid}>
                  <button
                    type="button"
                    className={styles.methodCard}
                    onClick={() => handleSelectRelinkTarget('google')}
                  >
                    <div className={styles.methodCardIconWrap}>
                      <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
                        <path
                          fill="#4285F4"
                          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                        />
                        <path
                          fill="#34A853"
                          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                        />
                        <path
                          fill="#FBBC05"
                          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                        />
                        <path
                          fill="#EA4335"
                          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                        />
                      </svg>
                    </div>
                    <div className={styles.methodCardBody}>
                      <div className={styles.methodCardTop}>
                        <span className={styles.methodCardTitle}>Relink via Google</span>
                        <ArrowRight size={15} className={styles.methodCardArrow} />
                      </div>
                      <p className={styles.methodCardDesc}>
                        Switch or link to a Google account for 1-click authentication.
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    className={styles.methodCard}
                    onClick={() => handleSelectRelinkTarget('jwt')}
                  >
                    <div className={styles.methodCardIconWrap}>
                      <Mail size={20} className={styles.mailMethodIcon} />
                    </div>
                    <div className={styles.methodCardBody}>
                      <div className={styles.methodCardTop}>
                        <span className={styles.methodCardTitle}>Relink Custom Email</span>
                        <ArrowRight size={15} className={styles.methodCardArrow} />
                      </div>
                      <p className={styles.methodCardDesc}>
                        Enter a new email address and confirm ownership via a 6-digit code.
                      </p>
                    </div>
                  </button>
                </div>

                <div className={styles.drawerFooterRow}>
                  <button
                    type="button"
                    className={styles.ghostButton}
                    onClick={handleCancel}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3A: Relink via Google */}
            {flowStep === 'relink_google' && (
              <div className={styles.subflowContainer}>
                <button
                  type="button"
                  className={styles.backButton}
                  onClick={handleBackToChoices}
                  disabled={isGoogleProcessing}
                >
                  <ArrowLeft size={14} />
                  <span>Back to choices</span>
                </button>

                <div className={styles.googleAuthBox}>
                  <h5 className={styles.googleAuthTitle}>Sign In with Google</h5>
                  <p className={styles.googleAuthDesc}>
                    Sign in with the Google account you wish to link to Learny Labs.
                  </p>

                  {isGoogleProcessing ? (
                    <div className={styles.processingBox}>
                      <Loader2 className={styles.spinner} size={18} />
                      <span>Linking Google account...</span>
                    </div>
                  ) : (
                    <div className={styles.googleBtnContainer}>
                      <GoogleLogin
                        onSuccess={(res) => {
                          if (res.credential) {
                            handleRelinkGoogle(res.credential);
                          }
                        }}
                        onError={handleGoogleError}
                        text="continue_with"
                        shape="rectangular"
                        theme="outline"
                        size="large"
                      />
                    </div>
                  )}

                  <button
                    type="button"
                    className={styles.ghostButton}
                    onClick={handleCancel}
                    disabled={isGoogleProcessing}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3B: Relink via Custom Email */}
            {flowStep === 'relink_jwt' && (
              <div className={styles.subflowContainer}>
                <button
                  type="button"
                  className={styles.backButton}
                  onClick={handleBackToChoices}
                  disabled={isRequestingNewCode || isVerifyingNewCode}
                >
                  <ArrowLeft size={14} />
                  <span>Back to choices</span>
                </button>

                <div className={styles.drawerHeader}>
                  <h5 className={styles.drawerTitle}>Enter New Email</h5>
                </div>

                {!isNewCodeSent ? (
                  <form onSubmit={handleRequestNewEmailCode} className={styles.emailCodeForm}>
                    <div className={styles.formGroup}>
                      <label className={styles.formLabel} htmlFor="new-account-email">
                        New Email Address
                      </label>
                      <input
                        id="new-account-email"
                        type="email"
                        className={styles.formInput}
                        placeholder="name@example.com"
                        value={newEmail}
                        onChange={(e) => setNewEmail(e.target.value)}
                        required
                        disabled={isRequestingNewCode}
                      />
                      <span className={styles.formHint}>
                        A 6-digit confirmation code will be sent to verify ownership.
                      </span>
                    </div>

                    <div className={styles.drawerFooterRow}>
                      <button
                        type="submit"
                        className={styles.primaryButton}
                        disabled={isRequestingNewCode || !newEmail}
                      >
                        {isRequestingNewCode && <Loader2 className={styles.spinner} size={14} />}
                        <span>{isRequestingNewCode ? 'Sending Code...' : 'Send Verification Code'}</span>
                      </button>
                      <button
                        type="button"
                        className={styles.ghostButton}
                        onClick={handleCancel}
                        disabled={isRequestingNewCode}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <form onSubmit={handleVerifyNewEmailCode} className={styles.emailCodeForm}>
                    <div className={styles.formGroup}>
                      <label className={styles.formLabel}>
                        Enter 6-Digit Code sent to <strong>{newEmail}</strong>
                      </label>
                      <input
                        type="text"
                        maxLength={6}
                        className={`${styles.formInput} ${styles.codeInput}`}
                        placeholder="000000"
                        value={newEmailCode}
                        onChange={(e) => setNewEmailCode(e.target.value.replace(/\D/g, ''))}
                        required
                        autoFocus
                        disabled={isVerifyingNewCode}
                      />
                    </div>

                    {needsPassword && (
                      <div className={styles.formGroup}>
                        <label className={styles.formLabel} htmlFor="new-account-password">
                          Create Account Password
                        </label>
                        <div className={styles.passwordInputWrapper}>
                          <Lock size={15} className={styles.passwordFieldIcon} />
                          <input
                            id="new-account-password"
                            type={showNewAccountPassword ? 'text' : 'password'}
                            className={`${styles.formInput} ${styles.passwordInput}`}
                            placeholder="Min. 8 characters (A-Z, 0-9, symbol)"
                            value={newAccountPassword}
                            onChange={(e) => setNewAccountPassword(e.target.value)}
                            maxLength={128}
                            required
                            disabled={isVerifyingNewCode}
                            autoComplete="new-password"
                          />
                          <button
                            type="button"
                            className={styles.passwordToggleBtn}
                            onClick={() => setShowNewAccountPassword(!showNewAccountPassword)}
                            aria-label={showNewAccountPassword ? 'Hide password' : 'Show password'}
                            tabIndex={-1}
                          >
                            {showNewAccountPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                          </button>
                        </div>

                        {/* Password Requirements Checklist */}
                        <div className={styles.passwordRulesContainer}>
                          <span className={styles.passwordRulesTitle}>Password requirements:</span>
                          <ul className={styles.passwordRulesList}>
                            {passwordValidation.rules.map((rule) => (
                              <li
                                key={rule.id}
                                className={`${styles.passwordRuleItem} ${rule.isValid ? styles.passwordRuleValid : ''}`}
                              >
                                {rule.isValid ? (
                                  <Check size={12} className={styles.ruleIconValid} />
                                ) : (
                                  <span className={styles.ruleBullet} />
                                )}
                                <span>{rule.label}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )}

                    <div className={styles.drawerFooterRow}>
                      <button
                        type="submit"
                        className={styles.primaryButton}
                        disabled={
                          isVerifyingNewCode ||
                          newEmailCode.length !== 6 ||
                          (needsPassword && !passwordValidation.isValid)
                        }
                      >
                        {isVerifyingNewCode && <Loader2 className={styles.spinner} size={14} />}
                        <span>{isVerifyingNewCode ? 'Verifying...' : 'Verify & Change Link'}</span>
                      </button>

                      {newCodeCooldown > 0 ? (
                        <span className={styles.countdownText}>
                          Resend in {newCodeCooldown}s
                        </span>
                      ) : (
                        <button
                          type="button"
                          className={styles.secondaryButton}
                          onClick={handleRequestNewEmailCode}
                          disabled={isRequestingNewCode}
                        >
                          Resend Code
                        </button>
                      )}

                      <button
                        type="button"
                        className={styles.ghostButton}
                        onClick={handleCancel}
                        disabled={isVerifyingNewCode}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Account Password Card */}
      <div className={styles.card}>
        <div className={styles.cardHeader}>
          <div className={styles.cardTitleGroup}>
            <div className={styles.cardIconBox}>
              <KeyRound size={18} />
            </div>
            <div>
              <h4 className={styles.cardTitle}>Account Password</h4>
              <p className={styles.cardDescription}>
                {hasPassword
                  ? 'Manage your personal account password for email-based login.'
                  : 'Add a password to enable direct email & password authentication.'}
              </p>
            </div>
          </div>
        </div>

        {/* Account Password Row */}
        <div className={styles.accountRow}>
          <div className={styles.accountLeft}>
            <div className={styles.providerIconCircle}>
              <Lock size={18} className={styles.lockIcon} />
            </div>
            <div className={styles.accountMeta}>
              <div className={styles.emailRow}>
                <span className={styles.emailText}>
                  {hasPassword ? '••••••••••••' : 'No Password Set'}
                </span>
            
              </div>
            
            </div>
          </div>

          {!isChangePasswordOpen && (
            <button
              type="button"
              className={styles.changeLinkBtn}
              onClick={handleOpenChangePassword}
            >
              {hasPassword ? 'Change Password' : 'Set Password'}
            </button>
          )}
        </div>

        {/* Change / Set Password Drawer */}
        {isChangePasswordOpen && (
          <div className={styles.changeLinkDrawer}>
            <div className={styles.drawerHeader}>
              <h5 className={styles.drawerTitle}>
                {hasPassword ? 'Change Account Password' : 'Create Account Password'}
              </h5>
              <p className={styles.drawerSubtitle}>
                {hasPassword
                  ? 'Enter your current password and choose a new one meeting security criteria.'
                  : 'Set up a secure password to allow signing into your account using email.'}
              </p>
            </div>

            {changePasswordSuccess && (
              <div className={styles.alertSuccess} role="alert">
                <CheckCircle2 size={16} className={styles.alertIcon} />
                <span>{changePasswordSuccess}</span>
              </div>
            )}
            {changePasswordError && (
              <div className={styles.alertError} role="alert">
                <Info size={16} className={styles.alertIcon} />
                <span>{changePasswordError}</span>
              </div>
            )}

            <form onSubmit={handleChangePassword} className={styles.emailCodeForm}>
              {/* Current Password (only if account already has a password) */}
              {hasPassword && (
                <div className={styles.formGroup}>
                  <label className={styles.formLabel} htmlFor="current-account-password">
                    Current Password
                  </label>
                  <div className={styles.passwordInputWrapper}>
                    <Lock size={15} className={styles.passwordFieldIcon} />
                    <input
                      id="current-account-password"
                      type={showOldPassword ? 'text' : 'password'}
                      className={`${styles.formInput} ${styles.passwordInput}`}
                      placeholder="Enter your current password"
                      value={oldPassword}
                      onChange={(e) => setOldPassword(e.target.value)}
                      maxLength={128}
                      required
                      disabled={isChangingPassword}
                      autoComplete="current-password"
                    />
                    <button
                      type="button"
                      className={styles.passwordToggleBtn}
                      onClick={() => setShowOldPassword(!showOldPassword)}
                      aria-label={showOldPassword ? 'Hide current password' : 'Show current password'}
                      tabIndex={-1}
                    >
                      {showOldPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>
              )}

              {/* New Password */}
              <div className={styles.formGroup}>
                <label className={styles.formLabel} htmlFor="new-password-input">
                  {hasPassword ? 'New Password' : 'Password'}
                </label>
                <div className={styles.passwordInputWrapper}>
                  <Lock size={15} className={styles.passwordFieldIcon} />
                  <input
                    id="new-password-input"
                    type={showNewPassword ? 'text' : 'password'}
                    className={`${styles.formInput} ${styles.passwordInput}`}
                    placeholder="Min. 8 characters (A-Z, 0-9, symbol)"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    maxLength={128}
                    required
                    disabled={isChangingPassword}
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    className={styles.passwordToggleBtn}
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    aria-label={showNewPassword ? 'Hide new password' : 'Show new password'}
                    tabIndex={-1}
                  >
                    {showNewPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>

                {/* Password Requirements Checklist matching signup */}
                <div className={styles.passwordRulesContainer}>
                  <span className={styles.passwordRulesTitle}>Password requirements:</span>
                  <ul className={styles.passwordRulesList}>
                    {changePasswordValidation.rules.map((rule) => (
                      <li
                        key={rule.id}
                        className={`${styles.passwordRuleItem} ${rule.isValid ? styles.passwordRuleValid : ''}`}
                      >
                        {rule.isValid ? (
                          <Check size={12} className={styles.ruleIconValid} />
                        ) : (
                          <span className={styles.ruleBullet} />
                        )}
                        <span>{rule.label}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Confirm New Password */}
              <div className={styles.formGroup}>
                <label className={styles.formLabel} htmlFor="confirm-password-input">
                  Confirm {hasPassword ? 'New ' : ''}Password
                </label>
                <div className={styles.passwordInputWrapper}>
                  <Lock size={15} className={styles.passwordFieldIcon} />
                  <input
                    id="confirm-password-input"
                    type={showConfirmPassword ? 'text' : 'password'}
                    className={`${styles.formInput} ${styles.passwordInput}`}
                    placeholder="Re-enter password to confirm"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    maxLength={128}
                    required
                    disabled={isChangingPassword}
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    className={styles.passwordToggleBtn}
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                    tabIndex={-1}
                  >
                    {showConfirmPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
                {!passwordsMatch && (
                  <span className={styles.fieldErrorText}>
                    Passwords do not match.
                  </span>
                )}
              </div>

              <div className={styles.drawerFooterRow}>
                <button
                  type="submit"
                  className={styles.primaryButton}
                  disabled={
                    isChangingPassword ||
                    (hasPassword && !oldPassword.trim()) ||
                    !newPassword ||
                    !confirmPassword ||
                    newPassword !== confirmPassword ||
                    !changePasswordValidation.isValid
                  }
                >
                  {isChangingPassword && <Loader2 className={styles.spinner} size={14} />}
                  <span>
                    {isChangingPassword
                      ? 'Updating...'
                      : hasPassword
                      ? 'Update Password'
                      : 'Set Password'}
                  </span>
                </button>
                <button
                  type="button"
                  className={styles.ghostButton}
                  onClick={handleCloseChangePassword}
                  disabled={isChangingPassword}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
