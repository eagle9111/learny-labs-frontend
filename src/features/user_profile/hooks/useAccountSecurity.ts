'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { accountSecurityService } from '../services/account_security.service';
import { UserProvidersResponse, ProviderType } from '../types/account_security.types';
import { extractErrorMessage } from '@/core/utils/errorUtils';
import { useAuthStore } from '@/core/store/authStore';
import { checkPasswordRules } from '@/core/utils/passwordValidation';

export type RelinkFlowStep =
  | 'idle'
  | 'verify_current'
  | 'choose_target'
  | 'relink_google'
  | 'relink_jwt';

export const useAccountSecurity = () => {
  const [providersData, setProvidersData] = useState<UserProvidersResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Unlinking state
  const [isUnlinking, setIsUnlinking] = useState<boolean>(false);

  // Relink multi-step flow state
  const [flowStep, setFlowStep] = useState<RelinkFlowStep>('idle');
  const [relinkTicket, setRelinkTicket] = useState<string | null>(null);

  // Step 1: Current identity verification state
  const [currentVerificationCode, setCurrentVerificationCode] = useState<string>('');
  const [isCurrentCodeSent, setIsCurrentCodeSent] = useState<boolean>(false);
  const [isRequestingCurrentCode, setIsRequestingCurrentCode] = useState<boolean>(false);
  const [isVerifyingCurrentCode, setIsVerifyingCurrentCode] = useState<boolean>(false);
  const [currentCodeCooldown, setCurrentCodeCooldown] = useState<number>(0);

  // Step 3: Target new email state
  const [newEmail, setNewEmail] = useState<string>('');
  const [newEmailCode, setNewEmailCode] = useState<string>('');
  const [newAccountPassword, setNewAccountPassword] = useState<string>('');
  const [showNewAccountPassword, setShowNewAccountPassword] = useState<boolean>(false);
  const [isNewCodeSent, setIsNewCodeSent] = useState<boolean>(false);
  const [isRequestingNewCode, setIsRequestingNewCode] = useState<boolean>(false);
  const [isVerifyingNewCode, setIsVerifyingNewCode] = useState<boolean>(false);
  const [newCodeCooldown, setNewCodeCooldown] = useState<number>(0);

  // Google processing state
  const [isGoogleProcessing, setIsGoogleProcessing] = useState<boolean>(false);

  const currentTimerRef = useRef<NodeJS.Timeout | null>(null);
  const newTimerRef = useRef<NodeJS.Timeout | null>(null);
  const { user, setUser } = useAuthStore();

  const clearNotifications = useCallback(() => {
    setError(null);
    setSuccessMessage(null);
  }, []);

  const refetchProviders = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      setSuccessMessage(null);
      const res = await accountSecurityService.getProviders();
      setProvidersData(res);
    } catch (err: unknown) {
      setError(extractErrorMessage(err, 'Failed to fetch linked account providers.'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;
    accountSecurityService
      .getProviders()
      .then((res) => {
        if (isMounted) {
          setProvidersData(res);
          setIsLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (isMounted) {
          setError(extractErrorMessage(err, 'Failed to fetch linked account providers.'));
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // Cooldown countdown for current email code
  useEffect(() => {
    if (currentCodeCooldown > 0) {
      currentTimerRef.current = setTimeout(() => {
        setCurrentCodeCooldown((prev) => prev - 1);
      }, 1000);
    }
    return () => {
      if (currentTimerRef.current) {
        clearTimeout(currentTimerRef.current);
      }
    };
  }, [currentCodeCooldown]);

  // Cooldown countdown for new email code
  useEffect(() => {
    if (newCodeCooldown > 0) {
      newTimerRef.current = setTimeout(() => {
        setNewCodeCooldown((prev) => prev - 1);
      }, 1000);
    }
    return () => {
      if (newTimerRef.current) {
        clearTimeout(newTimerRef.current);
      }
    };
  }, [newCodeCooldown]);

  const googleProvider = providersData?.providers.find((p) => p.provider === 'google');
  const jwtProvider = providersData?.providers.find((p) => p.provider === 'jwt');
  const isGoogle = Boolean(googleProvider?.is_linked);
  const hasPassword = Boolean(jwtProvider?.has_password);
  const needsPassword = isGoogle || !jwtProvider?.has_password;
  const passwordValidation = checkPasswordRules(newAccountPassword);

  const handleStartChangeLink = () => {
    clearNotifications();
    setFlowStep('verify_current');
    setRelinkTicket(null);
    setCurrentVerificationCode('');
    setIsCurrentCodeSent(false);
    setNewEmail('');
    setNewEmailCode('');
    setNewAccountPassword('');
    setShowNewAccountPassword(false);
    setIsNewCodeSent(false);
  };

  const handleCancel = () => {
    setFlowStep('idle');
    setRelinkTicket(null);
    setCurrentVerificationCode('');
    setIsCurrentCodeSent(false);
    setNewEmail('');
    setNewEmailCode('');
    setNewAccountPassword('');
    setShowNewAccountPassword(false);
    setIsNewCodeSent(false);
    clearNotifications();
  };

  const handleBackToChoices = () => {
    clearNotifications();
    setFlowStep('choose_target');
  };

  // --- STEP 1: Verify Current Identity ---

  // Google current identity verification
  const handleVerifyCurrentGoogle = async (credential: string) => {
    clearNotifications();
    try {
      setIsGoogleProcessing(true);
      const res = await accountSecurityService.verifyCurrentGoogle(credential);
      setRelinkTicket(res.relink_ticket);
      setSuccessMessage('Current Google identity confirmed. Select how you want to relink:');
      setFlowStep('choose_target');
    } catch (err: unknown) {
      setError(extractErrorMessage(err, 'Failed to verify current Google identity. Make sure to sign in with your active account.'));
    } finally {
      setIsGoogleProcessing(false);
    }
  };

  // JWT request code for current email
  const handleRequestCurrentEmailCode = async () => {
    clearNotifications();
    try {
      setIsRequestingCurrentCode(true);
      const res = await accountSecurityService.requestCurrentEmailCode();
      setIsCurrentCodeSent(true);
      setCurrentCodeCooldown(60);
      setSuccessMessage(res.message);
    } catch (err: unknown) {
      setError(extractErrorMessage(err, 'Failed to send verification code to your current email.'));
    } finally {
      setIsRequestingCurrentCode(false);
    }
  };

  // JWT verify code for current email
  const handleVerifyCurrentEmailCode = async (e: React.FormEvent) => {
    e.preventDefault();
    clearNotifications();

    const cleanCode = currentVerificationCode.trim();
    if (cleanCode.length !== 6) {
      setError('Please enter the 6-digit verification code sent to your email.');
      return;
    }

    try {
      setIsVerifyingCurrentCode(true);
      const res = await accountSecurityService.verifyCurrentEmailCode(cleanCode);
      setRelinkTicket(res.relink_ticket);
      setSuccessMessage('Current email verified. Select how you want to relink:');
      setFlowStep('choose_target');
    } catch (err: unknown) {
      setError(extractErrorMessage(err, 'Invalid or expired verification code.'));
    } finally {
      setIsVerifyingCurrentCode(false);
    }
  };

  // --- STEP 2: Choose Target ---

  const handleSelectRelinkTarget = (target: 'google' | 'jwt') => {
    clearNotifications();
    setFlowStep(target === 'google' ? 'relink_google' : 'relink_jwt');
  };

  // --- STEP 3A: Relink to Google ---

  const handleRelinkGoogle = async (credential: string) => {
    clearNotifications();
    try {
      setIsGoogleProcessing(true);
      const res = await accountSecurityService.changeEmailViaGoogle({
        token: credential,
        relink_ticket: relinkTicket || undefined
      });
      setSuccessMessage(res.message);
      if (user && res.email) {
        setUser({ ...user, email: res.email });
      }
      setFlowStep('idle');
      setRelinkTicket(null);
      await refetchProviders();
    } catch (err: unknown) {
      setError(extractErrorMessage(err, 'Failed to link new Google account.'));
    } finally {
      setIsGoogleProcessing(false);
    }
  };

  const handleGoogleError = () => {
    setError('Google authentication was cancelled or failed.');
  };

  // --- STEP 3B: Relink to Custom Email ---

  const handleRequestNewEmailCode = async (e: React.FormEvent) => {
    e.preventDefault();
    clearNotifications();

    const cleanEmail = newEmail.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setError('Please enter a valid new email address.');
      return;
    }

    try {
      setIsRequestingNewCode(true);
      const res = await accountSecurityService.requestChangeEmailCode({
        new_email: cleanEmail,
        relink_ticket: relinkTicket || undefined
      });
      setIsNewCodeSent(true);
      setNewCodeCooldown(180);
      setSuccessMessage(res.message);
    } catch (err: unknown) {
      setError(extractErrorMessage(err, 'Failed to send verification code to new email.'));
    } finally {
      setIsRequestingNewCode(false);
    }
  };

  const handleVerifyNewEmailCode = async (e: React.FormEvent) => {
    e.preventDefault();
    clearNotifications();

    const cleanCode = newEmailCode.trim();
    if (cleanCode.length !== 6) {
      setError('Please enter the complete 6-digit verification code.');
      return;
    }

    if (needsPassword) {
      if (!newAccountPassword) {
        setError('Please create a password for your account.');
        return;
      }
      if (!passwordValidation.isValid) {
        setError(passwordValidation.errorMessage || 'Password does not meet security requirements.');
        return;
      }
    } else if (newAccountPassword && !passwordValidation.isValid) {
      setError(passwordValidation.errorMessage || 'Password does not meet security requirements.');
      return;
    }

    try {
      setIsVerifyingNewCode(true);
      const res = await accountSecurityService.verifyAndChangeEmail({
        new_email: newEmail.trim().toLowerCase(),
        verification_code: cleanCode,
        relink_ticket: relinkTicket || undefined,
        new_password: newAccountPassword || undefined
      });
      setSuccessMessage(res.message);
      setFlowStep('idle');
      setRelinkTicket(null);
      setIsNewCodeSent(false);
      setNewEmailCode('');
      setNewEmail('');
      setNewAccountPassword('');
      setShowNewAccountPassword(false);

      if (user && res.email) {
        setUser({ ...user, email: res.email });
      }

      await refetchProviders();
    } catch (err: unknown) {
      setError(extractErrorMessage(err, 'Failed to verify code and change email.'));
    } finally {
      setIsVerifyingNewCode(false);
    }
  };

  const handleUnlinkProvider = async (provider: ProviderType) => {
    const providerName = provider === 'google' ? 'Google' : 'Learny Labs Password';
    const confirmed = window.confirm(`Are you sure you want to disconnect ${providerName} from your account?`);
    if (!confirmed) return;

    try {
      setIsUnlinking(true);
      clearNotifications();
      const res = await accountSecurityService.unlinkProvider(provider);
      setSuccessMessage(res.message);
      await refetchProviders();
    } catch (err: unknown) {
      setError(extractErrorMessage(err, `Failed to disconnect ${providerName}.`));
    } finally {
      setIsUnlinking(false);
    }
  };

  return {
    providersData,
    isLoading,
    error,
    successMessage,
    isUnlinking,
    isGoogle,
    hasPassword,
    flowStep,
    relinkTicket,
    // Step 1: Current verification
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
    // Step 2: Choose target
    handleSelectRelinkTarget,
    handleBackToChoices,
    handleCancel,
    // Step 3A: Relink Google
    handleRelinkGoogle,
    handleGoogleError,
    // Step 3B: Relink Custom Email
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
    handleUnlinkProvider,
    refetchProviders
  };
};
