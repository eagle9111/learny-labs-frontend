'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { GoogleOAuthWrapper } from '../../components/GoogleOAuthWrapper/GoogleOAuthWrapper';
import { GoogleLoginForm } from '../../components/GoogleLoginForm/GoogleLoginForm';
import { OrgLoginForm } from '../../components/OrgLoginForm/OrgLoginForm';
import { OrgRegistrationForm } from '../../components/OrgRegistrationForm/OrgRegistrationForm';
import { ForgotPasswordForm } from '../../components/ForgotPasswordForm/ForgotPasswordForm';
import { BrandFullLogo } from '../../components/BrandFullLogo/BrandFullLogo';
import { useLoginScreen } from '../../hooks/useLoginScreen';
import styles from './LoginScreen.module.css';

export const LoginScreen: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    orgMode,
    setOrgMode,
    handleSuccess,
  } = useLoginScreen();

  const [orgLogoFile, setOrgLogoFile] = useState<File | null>(null);

  const isWide = activeTab === 'organization' && orgMode === 'register';

  return (
    <GoogleOAuthWrapper>
      <div className={styles.pageLayout}>
        {/* Main Centered Stage (ElevenLabs Minimalist Style) */}
        <main className={`${styles.mainStage} ${isWide ? styles.mainStageWide : ''}`}>
          {/* Top Brand Logo */}
          <div className={styles.logoContainer}>
            <BrandFullLogo />
          </div>

          {/* Heading Section */}
          <div className={styles.headingSection}>
            <h1 className={styles.mainTitle}>
              {activeTab === 'personal'
                ? 'Sign in to your account'
                : orgMode === 'login'
                ? 'Organization Login'
                : orgMode === 'register'
                ? 'Create an organization account'
                : 'Reset your password'}
            </h1>
            {activeTab === 'personal' && (
              <p className={styles.subTitle}>Continue with your Google account</p>
            )}
          </div>

          {/* Form & Auth Actions */}
          <div className={styles.formWrapper}>
            {activeTab === 'personal' ? (
              <>
                <GoogleLoginForm />

                <div className={styles.divider}>
                  <span className={styles.dividerText}>or</span>
                </div>

                <div className={styles.switchSection}>
                  <p className={styles.switchNote}>
                    Are you an organization or school?
                    <button
                      type="button"
                      className={styles.actionLink}
                      onClick={() => {
                        setActiveTab('organization');
                        setOrgMode('login');
                      }}
                    >
                      Institution Portal
                    </button>
                  </p>
                </div>
              </>
            ) : (
              <>
                {orgMode === 'login' ? (
                  <>
                    <OrgLoginForm
                      onSuccess={handleSuccess}
                      onForgotPassword={() => setOrgMode('forgot_password')}
                    />

                    <div className={styles.divider}>
                      <span className={styles.dividerText}>or</span>
                    </div>

                    <div className={styles.switchSection}>
                      <p className={styles.switchNote}>
                        Need an institutional account?
                        <button
                          type="button"
                          className={styles.actionLink}
                          onClick={() => setOrgMode('register')}
                        >
                          Register organization
                        </button>
                      </p>
                      <p className={styles.switchNote}>
                        Are you a student?
                        <button
                          type="button"
                          className={styles.actionLink}
                          onClick={() => {
                            setActiveTab('personal');
                            setOrgMode('login');
                          }}
                        >
                          Personal Login
                        </button>
                      </p>
                    </div>
                  </>
                ) : orgMode === 'register' ? (
                  <>
                    <OrgRegistrationForm
                      onSuccess={handleSuccess}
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
                          onClick={() => setOrgMode('login')}
                        >
                          Sign in
                        </button>
                      </p>
                      <p className={styles.switchNote}>
                        Are you a student?
                        <button
                          type="button"
                          className={styles.actionLink}
                          onClick={() => {
                            setActiveTab('personal');
                            setOrgMode('login');
                          }}
                        >
                          Personal Login
                        </button>
                      </p>
                    </div>
                  </>
                ) : (
                  <>
                    <ForgotPasswordForm onBackToLogin={() => setOrgMode('login')} />

                    <div className={styles.divider}>
                      <span className={styles.dividerText}>or</span>
                    </div>

                    <div className={styles.switchSection}>
                      <p className={styles.switchNote}>
                        Remember your password?
                        <button
                          type="button"
                          className={styles.actionLink}
                          onClick={() => setOrgMode('login')}
                        >
                          Sign in
                        </button>
                      </p>
                      <p className={styles.switchNote}>
                        Are you a student?
                        <button
                          type="button"
                          className={styles.actionLink}
                          onClick={() => {
                            setActiveTab('personal');
                            setOrgMode('login');
                          }}
                        >
                          Personal Login
                        </button>
                      </p>
                    </div>
                  </>
                )}
              </>
            )}
          </div>
        </main>

        {/* Clean Minimalist Legal Footer (Matches ElevenLabs bottom text) */}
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
