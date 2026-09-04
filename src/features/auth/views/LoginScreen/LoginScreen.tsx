'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { BrandFullLogo } from '../../components/BrandFullLogo/BrandFullLogo';
import { GoogleOAuthWrapper } from '../../components/GoogleOAuthWrapper/GoogleOAuthWrapper';
import { GoogleLoginForm } from '../../components/GoogleLoginForm/GoogleLoginForm';
import { LoginForm } from '../../components/LoginForm/LoginForm';
import { OrgRegistrationForm } from '../../components/OrgRegistrationForm/OrgRegistrationForm';
import { ForgotPasswordForm } from '../../components/ForgotPasswordForm/ForgotPasswordForm';
import { useLoginScreen } from '../../hooks/useLoginScreen';
import { useLandingNavigation } from '@/core/hooks/useLandingNavigation';
import styles from './LoginScreen.module.css';

export const LoginScreen: React.FC = () => {
  const {
    authMode,
    setAuthMode,
    handleSuccess,
  } = useLoginScreen();

  const { navigateToHome } = useLandingNavigation();

  const [orgLogoFile, setOrgLogoFile] = useState<File | null>(null);

  const isWide = authMode === 'org_register';

  return (
    <GoogleOAuthWrapper>
      <div className={styles.pageLayout}>
        {/* Sleek Integrated Back Navigation */}
        <div className={`${styles.topBar} ${isWide ? styles.topBarWide : ''}`}>
          <Link
            href="/"
            onClick={navigateToHome}
            className={styles.backBtn}
            aria-label="Back to home"
            title="Back to home"
          >
            <ArrowLeft size={14} strokeWidth={2.2} />
            <span>Back to home</span>
          </Link>
        </div>

        <main className={`${styles.mainStage} ${isWide ? styles.mainStageWide : ''}`}>
          <div className={styles.authCard}>
            {/* Brand Logo */}
            <div className={styles.logoContainer}>
              <BrandFullLogo />
            </div>

            {/* Heading */}
            <div className={styles.headingSection}>
              <h1 className={styles.mainTitle}>
                {authMode === 'login'
                  ? 'Welcome to Learny Labs'
                  : authMode === 'org_register'
                  ? 'Register Organization'
                  : 'Reset Password'}
              </h1>
              {authMode === 'login' ? (
                <p className={styles.subTitle}>
                  Your intelligent AI tutor &amp; smart blackboard. Continue with Google to open your study workspace.
                </p>
              ) : (
                /* Subtitle for non-login modes (commented out for this release)
                <p className={styles.subTitle}>
                  {authMode === 'org_register'
                    ? 'Register your institution, school, or enterprise'
                    : 'Enter your email to receive a password recovery code'}
                </p>
                */
                null
              )}
            </div>

            {/* Form Content */}
            <div className={styles.formWrapper}>
              {authMode === 'login' && (
                <>
                  <GoogleLoginForm onSuccess={handleSuccess} />

                  {/* Student & Org password login and registration (commented out for this release)
                  <div className={styles.divider}>
                    <span className={styles.dividerText}>or student &amp; org login</span>
                  </div>

                  <LoginForm
                    onSuccess={handleSuccess}
                    onForgotPassword={() => setAuthMode('forgot')}
                  />

                  <div className={styles.switchSection}>
                    <p className={styles.switchNote}>
                      Need an institutional account?
                      <button
                        type="button"
                        className={styles.actionLink}
                        onClick={() => setAuthMode('org_register')}
                      >
                        Register organization
                      </button>
                    </p>
                  </div>
                  */}
                </>
              )}

              {/* Organization Registration Form (commented out for this release)
              {authMode === 'org_register' && (
                <>
                  <OrgRegistrationForm
                    onSuccess={() => setAuthMode('login')}
                    logoFile={orgLogoFile}
                    onLogoSelected={setOrgLogoFile}
                  />

                  <div className={styles.divider}>
                    <span className={styles.dividerText}>or</span>
                  </div>

                  <div className={styles.switchSection}>
                    <p className={styles.switchNote}>
                      Already registered?
                      <button
                        type="button"
                        className={styles.actionLink}
                        onClick={() => setAuthMode('login')}
                      >
                        Sign in
                      </button>
                    </p>
                  </div>
                </>
              )}
              */}

              {/* Forgot Password Form (commented out for this release)
              {authMode === 'forgot' && (
                <>
                  <ForgotPasswordForm onBackToLogin={() => setAuthMode('login')} />

                  <div className={styles.divider}>
                    <span className={styles.dividerText}>or</span>
                  </div>

                  <div className={styles.switchSection}>
                    <p className={styles.switchNote}>
                      Remember your password?
                      <button
                        type="button"
                        className={styles.actionLink}
                        onClick={() => setAuthMode('login')}
                      >
                        Sign in
                      </button>
                    </p>
                  </div>
                </>
              )}
              */}
            </div>

            {/* Trust Badges */}
            <div className={styles.trustBadges}>
              <span className={styles.trustItem}>✓ 1-click access</span>
              <span className={styles.trustDot}>•</span>
              <span className={styles.trustItem}>✓ Secure Google OAuth</span>
            </div>

            {/* Card Legal Footer */}
            <div className={styles.cardFooter}>
              <p className={styles.legalNotice}>
                By signing in, you agree to our{' '}
                <Link href="/terms" className={styles.legalLink} target="_blank">
                  Terms of Service
                </Link>{' '}
                and{' '}
                <Link href="/privacy" className={styles.legalLink} target="_blank">
                  Privacy Policy
                </Link>
                .
              </p>
            </div>
          </div>
        </main>

        {/* Minimalist Bottom Footer */}
        <footer className={styles.bottomFooter}>
          <p className={styles.footerCopyright}>
            © 2026 Learny Labs. All rights reserved.
          </p>
        </footer>
      </div>
    </GoogleOAuthWrapper>
  );
};
