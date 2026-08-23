import { useState, useEffect } from 'react';
import { authService } from '../services/auth.service';
import axios from 'axios';

export type RegistrationStep = 1 | 2 | 3;

export const useOrgRegistration = (
  onSuccess: () => void,
  externalLogoFile?: File | null,
  onExternalLogoChange?: (file: File | null) => void
) => {
  const [currentStep, setCurrentStep] = useState<RegistrationStep>(1);
  const [formData, setFormData] = useState({
    org_name: '',
    personal_name: '',
    org_email_slug: '',
    verification_email: '',
    verification_code: '',
    website_url: '',
    password: '',
    confirmPassword: '',
  });
  const [internalLogoFile, setInternalLogoFile] = useState<File | null>(null);
  const [uploadedLogoUrl, setUploadedLogoUrl] = useState<string | null>(null);
  const [lastUploadedFile, setLastUploadedFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSendingCode, setIsSendingCode] = useState(false);
  const [codeSent, setCodeSent] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [codeSuccessMessage, setCodeSuccessMessage] = useState<string | null>(null);

  const logoFile = externalLogoFile !== undefined ? externalLogoFile : internalLogoFile;

  // Countdown timer for resend cooldown (3 minutes = 180 seconds)
  useEffect(() => {
    if (resendCooldown <= 0) return;

    const timer = setInterval(() => {
      setResendCooldown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [resendCooldown]);

  const handleSetLogoFile = (file: File | null) => {
    if (onExternalLogoChange) {
      onExternalLogoChange(file);
    } else {
      setInternalLogoFile(file);
    }
    // Invalidate cached logo URL only if a new file is chosen
    if (file !== lastUploadedFile) {
      setUploadedLogoUrl(null);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError(null);
  };

  const handleSendVerificationCode = async () => {
    if (resendCooldown > 0 || isSendingCode) return;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.verification_email || !emailRegex.test(formData.verification_email.trim())) {
      setError('Please enter a valid verification email address first');
      return;
    }

    setError(null);
    setCodeSuccessMessage(null);
    setIsSendingCode(true);

    try {
      const res = await authService.sendVerificationCode(formData.verification_email.trim());
      setCodeSent(true);
      setResendCooldown(res.cooldown_seconds || 180);
      setCodeSuccessMessage(`6-digit code sent to ${formData.verification_email.trim()}`);
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.detail || 'Failed to send verification code');
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Failed to send verification code. Please try again.');
      }
    } finally {
      setIsSendingCode(false);
    }
  };

  const validateStep1 = () => {
    if (!logoFile && !uploadedLogoUrl) {
      return 'Please upload your organization logo in the left panel (Required)';
    }
    if (!formData.org_name.trim()) {
      return 'Please enter your organization name';
    }
    if (!formData.personal_name.trim()) {
      return 'Please enter the administrator personal name';
    }
    return null;
  };

  const validateStep2 = () => {
    if (!formData.org_email_slug.trim()) {
      return 'Please enter an organization email slug';
    }
    if (!/^[a-zA-Z0-9-]+$/.test(formData.org_email_slug.trim())) {
      return 'Organization slug can only contain letters, numbers, and dashes';
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.verification_email || !emailRegex.test(formData.verification_email.trim())) {
      return 'Please provide a valid verification / recovery email address';
    }
    if (!formData.verification_code.trim()) {
      return 'Please enter the 6-digit verification code sent to your email';
    }
    if (formData.verification_code.trim().length !== 6) {
      return 'Verification code must be exactly 6 digits';
    }
    return null;
  };

  const validateStep3 = () => {
    if (!formData.password) {
      return 'Please enter a password';
    }
    if (formData.password.length < 8) {
      return 'Password must be at least 8 characters';
    }
    if (formData.password !== formData.confirmPassword) {
      return 'Passwords do not match';
    }
    return null;
  };

  const nextStep = () => {
    setError(null);
    if (currentStep === 1) {
      const err = validateStep1();
      if (err) {
        setError(err);
        return;
      }
      setCurrentStep(2);
    } else if (currentStep === 2) {
      const err = validateStep2();
      if (err) {
        setError(err);
        return;
      }
      setCurrentStep(3);
    }
  };

  const prevStep = () => {
    setError(null);
    if (currentStep === 3) setCurrentStep(2);
    else if (currentStep === 2) setCurrentStep(1);
  };

  const goToStep = (step: RegistrationStep) => {
    setError(null);
    if (step === 1) {
      setCurrentStep(1);
    } else if (step === 2) {
      const err1 = validateStep1();
      if (err1) {
        setError(err1);
        return;
      }
      setCurrentStep(2);
    } else if (step === 3) {
      const err1 = validateStep1();
      if (err1) {
        setError(err1);
        return;
      }
      const err2 = validateStep2();
      if (err2) {
        setError(err2);
        return;
      }
      setCurrentStep(3);
    }
  };

  const validateAll = () => {
    const err1 = validateStep1();
    if (err1) return { step: 1 as RegistrationStep, message: err1 };
    const err2 = validateStep2();
    if (err2) return { step: 2 as RegistrationStep, message: err2 };
    const err3 = validateStep3();
    if (err3) return { step: 3 as RegistrationStep, message: err3 };
    return null;
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationError = validateAll();
    if (validationError) {
      setCurrentStep(validationError.step);
      setError(validationError.message);
      return;
    }
    setError(null);
    setLoading(true);

    try {
      if (!logoFile && !uploadedLogoUrl) {
        setCurrentStep(1);
        setError('Please upload your organization logo in the left panel (Required)');
        setLoading(false);
        return;
      }

      let finalLogoUrl: string = uploadedLogoUrl || '';

      // Upload logo only once, or if the user changed the file
      if (logoFile && (!uploadedLogoUrl || logoFile !== lastUploadedFile)) {
        const uploadRes = await authService.uploadLogo(logoFile);
        finalLogoUrl = uploadRes.url;
        setUploadedLogoUrl(uploadRes.url);
        setLastUploadedFile(logoFile);
      }

      await authService.registerOrganization({
        org_name: formData.org_name.trim(),
        personal_name: formData.personal_name.trim(),
        org_email_slug: formData.org_email_slug.trim(),
        verification_email: formData.verification_email.trim(),
        verification_code: formData.verification_code.trim(),
        website_url: formData.website_url.trim() || undefined,
        password: formData.password,
        logo_url: finalLogoUrl,
      });
      onSuccess();
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.detail || 'Registration failed');
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Registration failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return {
    currentStep,
    nextStep,
    prevStep,
    goToStep,
    formData,
    handleChange,
    logoFile,
    setLogoFile: handleSetLogoFile,
    loading,
    error,
    isSendingCode,
    codeSent,
    resendCooldown,
    codeSuccessMessage,
    handleSendVerificationCode,
    handleRegister,
  };
};
