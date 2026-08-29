'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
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
        {/* Sleek Apple-Style Back Button */}
        <a
          href="/"
          onClick={navigateToHome}
          className={styles.backBtn}
          aria-label="Back to home"
          title="Back to home"
        >
          <ArrowLeft size={18} strokeWidth={2} />
        </a>

        <main className={`${styles.mainStage} ${isWide ? styles.mainStageWide : ''}`}>
          {/* Brand Wordmark Text */}
          <div className={styles.logoContainer}>
            <Link href="/" className={styles.brandWordmark}>
              Learny Labs
            </Link>
          </div>

          {/* Heading */}
          <div className={styles.headingSection}>
            <h1 className={styles.mainTitle}>
              {authMode === 'login'
                ? 'Sign In'
                : authMode === 'org_register'
                ? 'Register Organization'
                : 'Reset Password'}
            </h1>
            {authMode !== 'login' && (
              <p className={styles.subTitle}>
                {authMode === 'org_register'
                  ? 'Register your institution, school, or enterprise'
                  : 'Enter your email to receive a password recovery code'}
              </p>
            )}
          </div>

          {/* Form Content */}
          <div className={styles.formWrapper}>
            {authMode === 'login' && (
              <>
                <GoogleLoginForm onSuccess={handleSuccess} />

                <div className={styles.divider}>
                  <span className={styles.dividerText}>or continue with email</span>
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
              </>
            )}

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
          </div>
        </main>

        {/* Minimalist Legal Footer */}
        <footer className={styles.bottomFooter}>
          <p className={styles.legalNotice}>
            By continuing, you agree to our{' '}
            <Link href="/terms" className={styles.legalLink} target="_blank">
              Terms of Service
            </Link>{' '}
            and{' '}
            <Link href="/privacy" className={styles.legalLink} target="_blank">
              Privacy Policy
            </Link>
            .
          </p>
        </footer>
      </div>
    </GoogleOAuthWrapper>
  );
};
