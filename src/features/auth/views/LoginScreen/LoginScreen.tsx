'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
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
        <main className={styles.mainSplitLayout}>
          <section className={styles.showcaseColumn} aria-label="Learning with Learny Labs">
            <Link href="/" onClick={navigateToHome} className={styles.brand}>
              <Image src={iconImg} alt="" width={32} height={32} />
              <span>Learny Labs</span>
            </Link>
            <div className={styles.showcaseHeadingGroup}>
              <h1 className={styles.showcaseTitle}>Learn with<br />your own tutor.</h1>
              <p className={styles.showcaseDescription}>Ask questions, follow the explanation on the board,<br />and work through the parts you find difficult.</p>
            </div>
            <div className={styles.illustration}>
              <Image src="/images/learning-sculpture.webp" alt="An open notebook with sculptural orbits, paper diagrams, and a flowing voice waveform" fill priority sizes="(max-width: 900px) 100vw, 55vw" />
            </div>
            <div className={styles.showcaseBottom}>
              <span>Your questions. Your study materials. Your lesson.</span>
              <ArrowUpRight size={22} strokeWidth={1.5} aria-hidden="true" />
            </div>
          </section>

          {/* Right Column: Floating Auth Card */}
          <section className={styles.authColumn}>
            <Link href="/" onClick={navigateToHome} className={styles.mobileBrand}><Image src={iconImg} alt="" width={24} height={24} /><span>Learny Labs</span></Link>
            <Link href="/" onClick={navigateToHome} className={styles.backBtn}><ArrowLeft size={16} /> Back to home</Link>
            <div className={styles.authCard}>
              {/* Heading */}
              <div className={styles.cardHeader}>

                <h2 className={styles.cardTitle}>
                  {authMode === 'login' && !isEmailOpen && 'Welcome back.'}
                  {authMode === 'login' && isEmailOpen && 'Welcome back.'}
                  {authMode === 'register' && 'Create your account'}
                  {authMode === 'forgot' && 'Reset your password'}
                </h2>
                <p className={styles.cardSubtitle}>{authMode === 'register' ? 'Set up your account to start learning.' : authMode === 'forgot' ? 'We’ll help you reset your password.' : 'Sign in to continue your lessons.'}</p>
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
                      <Image src={iconImg} alt="" width={20} height={20} />
                      <span>Continue with Learny Labs</span>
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
            &copy; 2026 Learny Labs.
          </p>
        </footer>
      </div>
    </GoogleOAuthWrapper>
  );
};
