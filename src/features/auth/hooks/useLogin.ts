import { useState } from 'react';
import { CredentialResponse } from '@react-oauth/google';
import { authService } from '../services/auth.service';
import { showAlert } from '@/core/shared/alert';
import { extractErrorMessage } from '@/core/utils/errorUtils';

export interface BlockedState {
  isBlocked: boolean;
  message: string;
  isStudent?: boolean;
}

interface UseLoginOptions {
  onSuccess: (data?: import('../interfaces/auth.interface').LoginResponse) => void;
}

export const useLogin = ({ onSuccess }: UseLoginOptions) => {
  const [blockedState, setBlockedState] = useState<BlockedState | null>(null);

  const processSuccessfulLogin = async (credentialResponse: CredentialResponse) => {
    try {
      setBlockedState(null);
      const token = credentialResponse.credential;
      if (!token) throw new Error('No Google credential received.');
      
      const res = await authService.loginWithGoogle(token);
      onSuccess(res);
    } catch (error: unknown) {
      const errorObj = error as { status?: number; response?: { status?: number } };
      const status = errorObj?.status || errorObj?.response?.status;
      const errorMsg = extractErrorMessage(error, 'Google authentication failed.');
      
      const lower = errorMsg.toLowerCase();
      if (
        status === 403 ||
        lower.includes('disabled') ||
        lower.includes('deactivated') ||
        lower.includes('capacity') ||
        lower.includes('blocked')
      ) {
        setBlockedState({
          isBlocked: true,
          message: errorMsg,
          isStudent: false,
        });
      } else {
        showAlert.error(errorMsg);
      }
    }
  };

  const reportLoginError = () => {
    showAlert.error('Google Sign-In was cancelled or failed.');
  };

  return {
    processSuccessfulLogin,
    reportLoginError,
    blockedState,
  };
};

