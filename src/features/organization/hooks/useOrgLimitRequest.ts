import { useState, useEffect } from 'react';
import { orgNotificationService } from '../services/orgNotification.service';

interface UseOrgLimitRequestProps {
  isOpen?: boolean;
  currentLimit?: number;
  currentStudentsCount?: number;
}

export const useOrgLimitRequest = ({
  isOpen: externalIsOpen,
  currentLimit = 50,
  currentStudentsCount = 0,
}: UseOrgLimitRequestProps = {}) => {
  const [internalIsOpen, setInternalIsOpen] = useState<boolean>(false);
  const isOpen = externalIsOpen !== undefined ? externalIsOpen : internalIsOpen;

  const [requestedLimit, setRequestedLimit] = useState<number | ''>(currentLimit + 25);
  const [justificationMessage, setJustificationMessage] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setRequestedLimit(currentLimit + 25);
      setJustificationMessage('');
      setError(null);
      setSuccessMessage(null);
    }
  }, [isOpen, currentLimit]);

  const openModal = () => setInternalIsOpen(true);
  const closeModal = () => {
    setInternalIsOpen(false);
    setError(null);
    setSuccessMessage(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    if (!requestedLimit || requestedLimit <= currentLimit) {
      setError(`Please enter a capacity limit greater than your current limit (${currentLimit}).`);
      return;
    }

    if (!justificationMessage.trim() || justificationMessage.trim().length < 10) {
      setError('Please provide a convincing explanation of at least 10 characters for the admin review.');
      return;
    }

    setLoading(true);
    try {
      await orgNotificationService.requestLimitIncrease({
        requested_limit: Number(requestedLimit),
        message: justificationMessage.trim(),
      });
      setSuccessMessage('Your request has been submitted to the admin team for review.');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to submit limit request';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return {
    isOpen,
    openModal,
    closeModal,
    requestedLimit,
    setRequestedLimit,
    justificationMessage,
    setJustificationMessage,
    loading,
    error,
    successMessage,
    handleSubmit,
    currentLimit,
    currentStudentsCount,
  };
};
