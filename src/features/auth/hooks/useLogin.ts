import { useState } from 'react';
import { CredentialResponse } from '@react-oauth/google';
import { authService } from '../services/auth.service';
import { useAuthStore } from '@/core/store/authStore';
import { LoginDebugData } from '../interfaces/auth.interface';

export const useLogin = () => {
  const refreshUser = useAuthStore((state) => state.fetchUser);
  const [debugData, setDebugData] = useState<LoginDebugData | null>(null);

  const processSuccessfulLogin = async (credentialResponse: CredentialResponse) => {
    try {
      const token = credentialResponse.credential;
      if (!token) throw new Error('No token provided');
      console.log("Google Token:", token);
      
      const data = await authService.loginWithGoogle(token);
      
      // Set the client-side logged_in cookie so the AuthProvider knows to fetch the user
      if (typeof document !== 'undefined') {
        document.cookie = "logged_in=true; path=/; max-age=" + (30 * 24 * 60 * 60) + "; SameSite=Lax; Secure";
      }

      setDebugData({
        googleCredential: credentialResponse,
        backendResponse: data
      });
      
      await refreshUser();
    } catch (error) {
      console.error('Login Failed', error);
      setDebugData({ error: 'Login failed, check console.' });
    }
  };

  const reportLoginError = () => {
    console.log('Login Failed');
    setDebugData({ error: 'Google Login Widget Failed' });
  };

  return {
    processSuccessfulLogin,
    reportLoginError,
    debugData
  };
};
