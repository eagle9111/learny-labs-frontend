import { useState, useEffect, useCallback, ChangeEvent, FormEvent, DragEvent } from 'react';
import { HelpReportCategory } from '../types/helpReports.types';
import { helpReportsService } from '../services/helpReports.service';
import { ApiError } from '@/core/apis/api_helpers';

const MAX_ATTACHMENT_BYTES = 5 * 1024 * 1024; // 5MB

const DANGEROUS_EXTENSIONS = new Set([
  'exe', 'bat', 'cmd', 'com', 'msi', 'scr', 'pif',
  'dll', 'sys', 'vbs', 'vbe', 'wsf', 'wsh', 'ps1',
  'php', 'php3', 'php4', 'php5', 'phtml', 'phar',
  'asp', 'aspx', 'jsp', 'cgi', 'pl', 'py', 'rb', 'sh', 'bash',
  'html', 'htm', 'xhtml', 'svg', 'xml', 'swf', 'jar', 'apk',
]);

const ALLOWED_EXTENSIONS = new Set([
  'png', 'jpg', 'jpeg', 'webp',
  'pdf', 'txt', 'log', 'json', 'csv', 'md', 'doc', 'docx'
]);

interface UseHelpReportsProps {
  initialEmail?: string;
  onSuccessCallback?: () => void;
}

export const useHelpReports = ({ initialEmail = '', onSuccessCallback }: UseHelpReportsProps = {}) => {
  const [email, setEmail] = useState<string>(initialEmail);
  const [category, setCategory] = useState<HelpReportCategory>(HelpReportCategory.GENERAL_INQUIRY);
  const [subject, setSubject] = useState<string>('');
  const [message, setMessage] = useState<string>('');
  const [attachment, setAttachment] = useState<File | null>(null);
  const [honeypot, setHoneypot] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isSuccess, setIsSuccess] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [cooldownSeconds, setCooldownSeconds] = useState<number>(0);

  // Cooldown countdown timer
  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const interval = setInterval(() => {
      setCooldownSeconds((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(interval);
  }, [cooldownSeconds]);

  const validateFileSecurity = useCallback((file: File): string | null => {
    if (file.size > MAX_ATTACHMENT_BYTES) {
      return `Attachment exceeds the 5MB size limit (${(file.size / (1024 * 1024)).toFixed(1)} MB).`;
    }

    if (file.name.includes('\0')) {
      return 'Attachment filename contains invalid characters.';
    }

    const lowerName = file.name.toLowerCase();
    const parts = lowerName.split('.');
    if (parts.length > 1) {
      // Check every extension segment for dangerous types (blocks polyglot like report.pdf.exe)
      for (let i = 1; i < parts.length; i++) {
        const seg = parts[i];
        if (DANGEROUS_EXTENSIONS.has(seg)) {
          return `Files with .${seg} extension are not allowed for security reasons.`;
        }
      }

      const finalExt = parts[parts.length - 1];
      if (!ALLOWED_EXTENSIONS.has(finalExt)) {
        return `Unsupported file format (.${finalExt}). Allowed: images (PNG, JPG, WEBP) and documents (PDF, TXT, LOG, CSV, JSON, DOCX).`;
      }
    }

    return null;
  }, []);

  const handleEmailChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    setEmail(e.target.value);
    setErrorMessage(null);
  }, []);

  const handleCategoryChange = useCallback((cat: HelpReportCategory) => {
    setCategory(cat);
  }, []);

  const handleCategorySelectChange = useCallback((e: ChangeEvent<HTMLSelectElement>) => {
    setCategory(e.target.value as HelpReportCategory);
    setErrorMessage(null);
  }, []);

  const handleSubjectChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    setSubject(e.target.value);
    setErrorMessage(null);
  }, []);

  const handleMessageChange = useCallback((e: ChangeEvent<HTMLTextAreaElement>) => {
    setMessage(e.target.value);
    setErrorMessage(null);
  }, []);

  const handleHoneypotChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    setHoneypot(e.target.value);
  }, []);

  const processSelectedFile = useCallback((file: File) => {
    const validationError = validateFileSecurity(file);
    if (validationError) {
      setErrorMessage(validationError);
      return;
    }
    setErrorMessage(null);
    setAttachment(file);
  }, [validateFileSecurity]);

  const handleFileInputChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processSelectedFile(file);
    }
    // Reset file input value so selecting the same file triggers change
    e.target.value = '';
  }, [processSelectedFile]);

  const handleRemoveFile = useCallback(() => {
    setAttachment(null);
    setErrorMessage(null);
  }, []);

  const handleDragOver = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processSelectedFile(file);
    }
  }, [processSelectedFile]);

  const resetForm = useCallback(() => {
    setEmail(initialEmail);
    setCategory(HelpReportCategory.GENERAL_INQUIRY);
    setSubject('');
    setMessage('');
    setAttachment(null);
    setHoneypot('');
    setIsSubmitting(false);
    setIsSuccess(false);
    setErrorMessage(null);
    setIsDragging(false);
  }, [initialEmail]);

  const handleSubmit = useCallback(async (e: FormEvent) => {
    e.preventDefault();

    if (cooldownSeconds > 0) {
      setErrorMessage(`Please wait ${cooldownSeconds}s before sending another message.`);
      return;
    }

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setErrorMessage('Please enter your email address.');
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(trimmedEmail)) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }

    if (!subject.trim()) {
      setErrorMessage('Please enter a subject summary.');
      return;
    }

    const trimmedMsg = message.trim();
    if (!trimmedMsg) {
      setErrorMessage('Please describe your inquiry or report.');
      return;
    }

    if (trimmedMsg.length < 10) {
      setErrorMessage('Please provide at least 10 characters in your message description.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      await helpReportsService.submitHelpReport({
        email: trimmedEmail,
        category,
        subject: subject.trim(),
        message: trimmedMsg,
        attachment,
        honeypot: honeypot.trim() || undefined,
      });

      setIsSuccess(true);
      setCooldownSeconds(20);
      if (onSuccessCallback) {
        onSuccessCallback();
      }
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        const detail = (err.data as { detail?: string | { msg?: string }[] })?.detail;
        if (err.status === 429) {
          setErrorMessage(
            typeof detail === 'string'
              ? detail
              : 'Too many messages sent. Please wait a few moments before trying again.'
          );
        } else if (typeof detail === 'string') {
          setErrorMessage(detail);
        } else if (Array.isArray(detail) && detail[0]?.msg) {
          setErrorMessage(detail[0].msg);
        } else {
          setErrorMessage(err.message || 'Failed to submit report. Please try again.');
        }
      } else if (err instanceof Error) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage('An unexpected error occurred. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  }, [cooldownSeconds, email, category, subject, message, attachment, honeypot, onSuccessCallback]);

  return {
    email,
    category,
    subject,
    message,
    attachment,
    honeypot,
    cooldownSeconds,
    isSubmitting,
    isSuccess,
    errorMessage,
    isDragging,
    handleEmailChange,
    handleCategoryChange,
    handleCategorySelectChange,
    handleSubjectChange,
    handleMessageChange,
    handleHoneypotChange,
    handleFileInputChange,
    handleRemoveFile,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    handleSubmit,
    resetForm,
  };
};
