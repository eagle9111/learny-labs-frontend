import { useState, useCallback, FormEvent, ChangeEvent } from 'react';
import { authService } from '../services/auth.service';
import { showAlert } from '@/core/shared/alert';
import { extractErrorMessage } from '@/core/utils/errorUtils';

interface UseContactSupportProps {
  initialEmail?: string;
  initialSubject?: string;
  onSuccess?: () => void;
}

export const useContactSupport = ({
  initialEmail = '',
  initialSubject = 'Account Access Inquiry',
  onSuccess,
}: UseContactSupportProps = {}) => {
  const [email, setEmail] = useState(initialEmail);
  const [subject, setSubject] = useState(initialSubject);
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleEmailChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    setEmail(e.target.value);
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

  const resetForm = useCallback(() => {
    setEmail(initialEmail);
    setSubject(initialSubject);
    setMessage('');
    setIsSuccess(false);
    setErrorMessage(null);
  }, [initialEmail, initialSubject]);

  const handleSubmit = useCallback(
    async (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      if (!email.trim() || !subject.trim() || !message.trim()) {
        setErrorMessage('Please fill in all required fields.');
        return;
      }

      setIsSubmitting(true);
      setErrorMessage(null);

      try {
        await authService.contactSupport({
          email: email.trim(),
          subject: subject.trim(),
          message: message.trim(),
        });

        setIsSuccess(true);
        showAlert.success('Your message has been sent to our support team.');
        if (onSuccess) {
          onSuccess();
        }
      } catch (err: unknown) {
        const msg = extractErrorMessage(err, 'Failed to send support request. Please try again.');
        setErrorMessage(msg);
      } finally {
        setIsSubmitting(false);
      }
    },
    [email, subject, message, onSuccess]
  );

  return {
    email,
    subject,
    message,
    isSubmitting,
    isSuccess,
    errorMessage,
    handleEmailChange,
    handleSubjectChange,
    handleMessageChange,
    handleSubmit,
    resetForm,
  };
};
