'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft } from 'lucide-react';
import iconImg from '@/assets/logo/learny_labs_icon.png';
import { GoogleOAuthWrapper } from '../../components/GoogleOAuthWrapper/GoogleOAuthWrapper';
import { GoogleLoginForm } from '../../components/GoogleLoginForm/GoogleLoginForm';
import { LoginForm } from '../../components/LoginForm/LoginForm';
import { PersonalRegisterForm } from '../../components/PersonalRegisterForm/PersonalRegisterForm';
import { ForgotPasswordForm } from '../../components/ForgotPasswordForm/ForgotPasswordForm';
import { useLoginScreen } from '../../hooks/useLoginScreen';
import { useLandingNavigation } from '@/core/hooks/useLandingNavigation';
import styles from './LoginScreen.module.css';

export const LoginScreen: React.FC = () => {
  const {
    authMode,
    isEmailOpen,
    handleSuccess,
    handleOpenEmailLogin,
    handleBackToOptions,
    handleSwitchToRegister,
    handleSwitchToLogin,
    handleSwitchToForgot,
  } = useLoginScreen();

  const { navigateToHome } = useLandingNavigation();

  return (
    <GoogleOAuthWrapper>
      <div className={styles.pageContainer}>
        {/* 1. Full Uncropped Background Watermark */}
        <div className={styles.watermarkLayer} aria-hidden="true">
          <span className={styles.watermarkText}>LEARNY LABS</span>
        </div>

        {/* 2. Main 2-Column Split Stage */}
        <main className={styles.mainSplitLayout}>
          {/* Left Column: Clean Editorial Brand Statement */}
          <section className={styles.showcaseColumn}>
            <div className={styles.backBtnRow}>
              <Link
                href="/"
                onClick={navigateToHome}
                className={styles.backBtn}
                aria-label="Back to home"
              >
                <ArrowLeft size={14} strokeWidth={2.2} />
                <span>Back to home</span>
              </Link>
            </div>

            <div className={styles.showcaseHeadingGroup}>
              <h1 className={styles.showcaseTitle}>
                The tutor built around how your mind works.
              </h1>
              <p className={styles.showcaseDescription}>
                Experience real-time Socratic voice dialogue, interactive blackboard proofs, and diagnostic quizzes tailored to your personal mastery pace.
              </p>
            </div>
          </section>

          {/* Right Column: Floating Auth Card */}
          <section className={styles.authColumn}>
            <div className={styles.authCard}>
              {/* Heading */}
              <div className={styles.cardHeader}>

                <h2 className={styles.cardTitle}>
                  {authMode === 'login' && !isEmailOpen && 'Welcome to Learny Labs'}
                  {authMode === 'login' && isEmailOpen && 'Sign In'}
                  {authMode === 'register' && 'Create Account'}
                  {authMode === 'forgot' && 'Reset Password'}
                </h2>
              </div>

              {/* Form Content Stage */}
              <div className={styles.formWrapper}>
                {/* 1. Main Choice Stage: Google and Learny Labs buttons (Identical size & White styling) */}
                {authMode === 'login' && !isEmailOpen && (
                  <div className={styles.mainActionsContainer}>
                    <GoogleLoginForm onSuccess={handleSuccess} />

                    <button
                      type="button"
                      className={styles.learnyLabsBtn}
                      onClick={handleOpenEmailLogin}
                    >
                      <div className={styles.learnyLabsIconWrap}>
                        <Image
                          src={iconImg}
                          alt="Learny Labs"
                          width={18}
                          height={18}
                        />
                      </div>
                      <span className={styles.learnyLabsBtnText}>Continue with Learny Labs</span>
                    </button>

                    <div className={styles.secondarySwitchLinks}>
                      <p className={styles.switchPromptText}>
                        <span>Don&rsquo;t have an account?</span>
                        <button
                          type="button"
                          className={styles.switchActionLink}
                          onClick={handleSwitchToRegister}
                        >
                          Create account
                        </button>
                      </p>
                    </div>
                  </div>
                )}

                {/* 2. Expanded Email Login Form */}
                {authMode === 'login' && isEmailOpen && (
                  <>
                    <div className={styles.subModeNavRow}>
                      <button
                        type="button"
                        className={styles.subModeBackBtn}
                        onClick={handleBackToOptions}
                      >
                        <ArrowLeft size={14} />
                        <span>All sign in options</span>
                      </button>
                    </div>

                    <LoginForm
                      onSuccess={handleSuccess}
                      onForgotPassword={handleSwitchToForgot}
                    />

                    <div className={styles.secondarySwitchLinks}>
                      <p className={styles.switchPromptText}>
                        <span>Don&rsquo;t have an account?</span>
                        <button
                          type="button"
                          className={styles.switchActionLink}
                          onClick={handleSwitchToRegister}
                        >
                          Create account
                        </button>
                      </p>
                    </div>
                  </>
                )}

                {/* 3. Personal User Registration Form (Email + Verification Code) */}
                {authMode === 'register' && (
                  <>
                    <div className={styles.subModeNavRow}>
                      <button
                        type="button"
                        className={styles.subModeBackBtn}
                        onClick={handleBackToOptions}
                      >
                        <ArrowLeft size={14} />
                        <span>All sign in options</span>
                      </button>
                    </div>

                    <PersonalRegisterForm
                      onSuccess={handleSuccess}
                      onSwitchToLogin={handleSwitchToLogin}
                    />
                  </>
                )}

                {/* 4. Forgot Password Form */}
                {authMode === 'forgot' && (
                  <>
                    <div className={styles.subModeNavRow}>
                      <button
                        type="button"
                        className={styles.subModeBackBtn}
                        onClick={handleSwitchToLogin}
                      >
                        <ArrowLeft size={14} />
                        <span>Back to sign in</span>
                      </button>
                    </div>

                    <ForgotPasswordForm onBackToLogin={handleSwitchToLogin} />
                  </>
                )}
              </div>

              {/* Card Legal Footer */}
              <div className={styles.cardLegalFooter}>
                <p className={styles.legalText}>
                  By continuing, you confirm you meet the age requirements and agree to our{' '}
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
          </section>
        </main>

        {/* Minimalist Bottom Footer */}
        <footer className={styles.pageFooter}>
          <p className={styles.copyrightText}>
            &copy; 2026 Learny Labs. All rights reserved.
          </p>
        </footer>
      </div>
    </GoogleOAuthWrapper>
  );
};
