import { useState } from 'react';
import { CredentialResponse } from '@react-oauth/google';
import { authService } from '../services/auth.service';
import { useAuthStore } from '@/core/store/authStore';
import { showAlert } from '@/core/shared/alert';
import { extractErrorMessage } from '@/core/utils/errorUtils';

export interface BlockedState {
  isBlocked: boolean;
  message: string;
  isStudent?: boolean;
}

export const useLogin = () => {
  const refreshUser = useAuthStore((state) => state.fetchUser);
  const [blockedState, setBlockedState] = useState<BlockedState | null>(null);

  const processSuccessfulLogin = async (credentialResponse: CredentialResponse) => {
    try {
      setBlockedState(null);
      const token = credentialResponse.credential;
      if (!token) throw new Error('No Google credential received.');
      
      await authService.loginWithGoogle(token);
      
      // Set the client-side logged_in cookie so the AuthProvider knows to fetch the user
      if (typeof document !== 'undefined') {
        document.cookie = "logged_in=true; path=/; max-age=" + (30 * 24 * 60 * 60) + "; SameSite=Lax; Secure";
      }
      
      await refreshUser();
    } catch (error: unknown) {
      const errorObj = error as { response?: { status?: number } };
      const status = errorObj?.response?.status;
      const errorMsg = extractErrorMessage(error, 'Google authentication failed.');
      
      if (status === 403 || errorMsg.toLowerCase().includes('disabled') || errorMsg.toLowerCase().includes('deactivated') || errorMsg.toLowerCase().includes('blocked')) {
        setBlockedState({
          isBlocked: true,
          message: errorMsg,
          isStudent: false,
        });
      }
      showAlert.error(errorMsg);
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
