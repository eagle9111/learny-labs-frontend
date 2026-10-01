'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { userAuthApi } from '@/core/apis/userAuth.api';

export const useUnsubscribe = () => {
  const searchParams = useSearchParams();
  const rawEmail = searchParams.get('email') || '';
  const rawToken = searchParams.get('token') || '';
  const email = rawEmail.trim().toLowerCase();
  const token = rawToken.trim();

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSuccess, setIsSuccess] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!email) {
      setIsLoading(false);
      setErrorMessage('No email address provided.');
      return;
    }

    if (!token) {
      setIsLoading(false);
      setErrorMessage('Missing security verification token. Please use the direct unsubscribe link sent to your email.');
      return;
    }

    let isMounted = true;

    const performUnsubscribe = async () => {
      try {
        setIsLoading(true);
        setErrorMessage(null);
        await userAuthApi.unsubscribe(email, token);
        if (isMounted) {
          setIsSuccess(true);
        }
      } catch (err: unknown) {
        if (isMounted) {
          setIsSuccess(false);
          setErrorMessage('Invalid or expired unsubscribe link. You cannot modify preferences for this email address.');
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    performUnsubscribe();

    return () => {
      isMounted = false;
    };
  }, [email, token]);

  return {
    email,
    isLoading,
    isSuccess,
    errorMessage,
  };
};
