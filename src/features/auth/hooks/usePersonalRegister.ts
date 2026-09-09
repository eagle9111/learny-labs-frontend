import { useState, useEffect } from 'react';
import { authService } from '../services/auth.service';
import { extractErrorMessage } from '@/core/utils/errorUtils';
import { LoginResponse } from '../interfaces/auth.interface';

export const usePersonalRegister = (onSuccess: (data?: LoginResponse) => void) => {
  const [fullName, setFullName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [verificationCode, setVerificationCode] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);

  const [isSendingCode, setIsSendingCode] = useState<boolean>(false);
  const [codeSent, setCodeSent] = useState<boolean>(false);
  const [resendCooldown, setResendCooldown] = useState<number>(0);
  const [codeSuccessMessage, setCodeSuccessMessage] = useState<string | null>(null);

  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Cooldown countdown timer
  useEffect(() => {
    let timer: NodeJS.Timeout | null = null;
    if (resendCooldown > 0) {
      timer = setInterval(() => {
        setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [resendCooldown]);

  const handleSendVerificationCode = async () => {
    if (resendCooldown > 0 || isSendingCode) return;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email.trim())) {
      setError('Please enter a valid email address first');
      return;
    }

    setError(null);
    setCodeSuccessMessage(null);
    setIsSendingCode(true);

    try {
      const res = await authService.sendVerificationCode(email.trim().toLowerCase());
      setCodeSent(true);
      setResendCooldown(res.cooldown_seconds || 180);
      setCodeSuccessMessage(`6-digit code sent to ${email.trim().toLowerCase()}`);
    } catch (err: unknown) {
      setError(extractErrorMessage(err, 'Failed to send verification code. Please try again.'));
    } finally {
      setIsSendingCode(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;

    if (!fullName.trim()) {
      setError('Please enter your full name');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email.trim())) {
      setError('Please enter a valid email address');
      return;
    }

    if (!verificationCode.trim() || verificationCode.trim().length !== 6) {
      setError('Please enter the 6-digit verification code sent to your email');
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters long');
      return;
    }

    if (!/[A-Z]/.test(password)) {
      setError('Password must contain at least one uppercase letter');
      return;
    }
    if (!/[a-z]/.test(password)) {
      setError('Password must contain at least one lowercase letter');
      return;
    }
    if (!/[0-9]/.test(password)) {
      setError('Password must contain at least one number');
      return;
    }
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      setError('Password must contain at least one special character');
      return;
    }

    setError(null);
    setLoading(true);

    try {
      const res = await authService.registerPersonal({
        full_name: fullName.trim(),
        email: email.trim().toLowerCase(),
        verification_code: verificationCode.trim(),
        password,
      });
      onSuccess(res);
    } catch (err: unknown) {
      setError(extractErrorMessage(err, 'Registration failed. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  return {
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
  };
};
