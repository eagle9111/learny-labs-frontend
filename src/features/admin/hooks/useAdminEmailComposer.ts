'use client';

import { useState, useMemo, useCallback, useEffect } from 'react';
import {
  AdminEmailBadgeType,
  AdminSenderEmail,
  AdminSendEmailResponse,
} from '../interfaces/adminEmail.interface';
import {
  adminEmailService,
  EMAIL_TEMPLATE_PRESETS,
} from '../services/adminEmail.service';

export const useAdminEmailComposer = () => {
  // Recipient
  const [recipientEmail, setRecipientEmailState] = useState<string>('');

  // Email Content
  const [subject, setSubject] = useState<string>(
    EMAIL_TEMPLATE_PRESETS[0].subject
  );
  const [headline, setHeadline] = useState<string>(
    EMAIL_TEMPLATE_PRESETS[0].headline
  );
  const [greeting, setGreeting] = useState<string>(
    EMAIL_TEMPLATE_PRESETS[0].greeting
  );
  const [badgeText, setBadgeText] = useState<string>(
    EMAIL_TEMPLATE_PRESETS[0].badgeText
  );
  const [badgeType, setBadgeType] = useState<AdminEmailBadgeType>(
    EMAIL_TEMPLATE_PRESETS[0].badgeType
  );
  const [body, setBody] = useState<string>(
    EMAIL_TEMPLATE_PRESETS[0].body
  );
  const [ctaText, setCtaText] = useState<string>('');
  const [ctaUrl, setCtaUrl] = useState<string>('');
  const [signOff, setSignOff] = useState<string>(
    EMAIL_TEMPLATE_PRESETS[0].signOff
  );
  const [senderName, setSenderName] = useState<string>('Learny Labs');

  // Sender Email: noreply@ (default for announcements), help@ (support), sales@ (payments/billing)
  const [senderAddress, setSenderAddress] = useState<AdminSenderEmail>(
    AdminSenderEmail.NOREPLY
  );

  // Unsubscribe & Preferences link
  const [includeUnsubscribe, setIncludeUnsubscribe] = useState<boolean>(true);

  // Student name resolved from database
  const [resolvedStudentName, setResolvedStudentName] = useState<string | null>(null);
  const [isLookingUpUser, setIsLookingUpUser] = useState<boolean>(false);

  // Preview Mode: desktop vs mobile
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');

  // Submission & Confirmation state
  const [isConfirmOpen, setIsConfirmOpen] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successResult, setSuccessResult] = useState<AdminSendEmailResponse | null>(null);

  // Recipient setter with smart unsubscribe auto-toggle
  const setRecipientEmail = useCallback((val: string) => {
    setRecipientEmailState(val);
    if (val.trim().toLowerCase() === 'all' || val.trim().toLowerCase() === 'all_users') {
      setIncludeUnsubscribe(true);
      setSenderAddress(AdminSenderEmail.NOREPLY);
    }
  }, []);

  // Live lookup of student name when typing recipient email
  useEffect(() => {
    const trimmed = recipientEmail.trim();
    if (!trimmed || trimmed.toLowerCase() === 'all' || trimmed.toLowerCase() === 'all_users' || !trimmed.includes('@')) {
      setResolvedStudentName(null);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        setIsLookingUpUser(true);
        const res = await adminEmailService.lookupUser(trimmed);
        if (res.found && res.full_name) {
          setResolvedStudentName(res.full_name);
        } else {
          setResolvedStudentName(null);
        }
      } catch {
        setResolvedStudentName(null);
      } finally {
        setIsLookingUpUser(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [recipientEmail]);

  // Template Loader
  const applyTemplate = useCallback((templateId: string) => {
    const tmpl = EMAIL_TEMPLATE_PRESETS.find((t) => t.id === templateId);
    if (!tmpl) return;

    setSubject(tmpl.subject);
    setHeadline(tmpl.headline);
    setGreeting(tmpl.greeting);
    setBadgeText(tmpl.badgeText);
    setBadgeType(tmpl.badgeType);
    setBody(tmpl.body);
    setCtaText(tmpl.ctaText);
    setCtaUrl(tmpl.ctaUrl);
    setSignOff(tmpl.signOff);
    setErrorMessage(null);

    // Auto-pick sensible sender address based on category
    if (templateId === 'credit_reward') {
      setSenderAddress(AdminSenderEmail.SALES);
      setIncludeUnsubscribe(true);
    } else if (templateId === 'feature_announcement' || templateId === 'security_notice') {
      setSenderAddress(AdminSenderEmail.NOREPLY);
      setIncludeUnsubscribe(true);
    } else if (templateId === 'blank') {
      setSenderAddress(AdminSenderEmail.HELP);
      setIncludeUnsubscribe(true);
    } else {
      setSenderAddress(AdminSenderEmail.NOREPLY);
      setIncludeUnsubscribe(true);
    }
  }, []);

  // Quick Inserters
  const insertGreeting = useCallback((snippet: string) => {
    setGreeting(snippet);
  }, []);

  const insertEnding = useCallback((snippet: string) => {
    setSignOff(snippet);
  }, []);

  const insertCta = useCallback((btnText: string, btnUrl: string) => {
    setCtaText(btnText);
    setCtaUrl(btnUrl);
  }, []);

  const setBadge = useCallback((text: string, type: AdminEmailBadgeType) => {
    setBadgeText(text);
    setBadgeType(type);
  }, []);

  const setQuickRecipient = useCallback((target: string) => {
    setRecipientEmail(target);
  }, [setRecipientEmail]);

  // Validation
  const validationError = useMemo(() => {
    if (!recipientEmail.trim()) {
      return 'Please specify at least one recipient email address or "all".';
    }
    if (!subject.trim() || subject.trim().length < 3) {
      return 'Subject line is required (minimum 3 characters).';
    }
    if (!body.trim() || body.trim().length < 5) {
      return 'Email body content is required (minimum 5 characters).';
    }
    if (ctaText.trim() && !ctaUrl.trim()) {
      return 'Please provide a valid destination URL for your Call to Action button.';
    }
    return null;
  }, [recipientEmail, subject, body, ctaText, ctaUrl]);

  const isValid = validationError === null;

  // Open & Close Confirmation Modal
  const openConfirmModal = useCallback(() => {
    if (!isValid || isSubmitting) return;
    setErrorMessage(null);
    setIsConfirmOpen(true);
  }, [isValid, isSubmitting]);

  const closeConfirmModal = useCallback(() => {
    if (isSubmitting) return;
    setIsConfirmOpen(false);
  }, [isSubmitting]);

  // Dispatch Email
  const submitSendEmail = useCallback(async (): Promise<boolean> => {
    if (!isValid || isSubmitting) return false;

    setIsSubmitting(true);
    setErrorMessage(null);
    setSuccessResult(null);

    try {
      const response = await adminEmailService.sendEmail({
        recipient_email: recipientEmail.trim(),
        subject: subject.trim(),
        headline: headline.trim() || undefined,
        greeting: greeting.trim() || undefined,
        badge_text: badgeText.trim() || undefined,
        badge_type: badgeType,
        body: body.trim(),
        cta_text: ctaText.trim() || undefined,
        cta_url: ctaUrl.trim() || undefined,
        sign_off: signOff.trim() || undefined,
        sender_name: senderName.trim() || undefined,
        sender_address: senderAddress,
        include_unsubscribe: includeUnsubscribe,
      });

      setSuccessResult(response);
      setIsConfirmOpen(false);
      return true;
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Failed to dispatch email. Please check your SMTP configuration.';
      setErrorMessage(msg);
      return false;
    } finally {
      setIsSubmitting(false);
    }
  }, [
    isValid,
    isSubmitting,
    recipientEmail,
    subject,
    headline,
    greeting,
    badgeText,
    badgeType,
    body,
    ctaText,
    ctaUrl,
    signOff,
    senderName,
    senderAddress,
    includeUnsubscribe,
  ]);

  return {
    // Form fields
    recipientEmail,
    setRecipientEmail,
    subject,
    setSubject,
    headline,
    setHeadline,
    greeting,
    setGreeting,
    badgeText,
    setBadgeText,
    badgeType,
    setBadgeType,
    body,
    setBody,
    ctaText,
    setCtaText,
    ctaUrl,
    setCtaUrl,
    signOff,
    setSignOff,
    senderName,
    setSenderName,
    senderAddress,
    setSenderAddress,
    includeUnsubscribe,
    setIncludeUnsubscribe,
    resolvedStudentName,
    isLookingUpUser,

    // Preview
    previewDevice,
    setPreviewDevice,

    // Inserters & Presets
    applyTemplate,
    insertGreeting,
    insertEnding,
    insertCta,
    setBadge,
    setQuickRecipient,

    // Validation & State
    isValid,
    validationError,
    isConfirmOpen,
    openConfirmModal,
    closeConfirmModal,
    isSubmitting,
    errorMessage,
    successResult,
    submitSendEmail,
  };
};
