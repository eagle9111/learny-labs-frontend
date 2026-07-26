import { useState } from 'react';
import { CredentialResponse } from '@react-oauth/google';
import { authService } from '../services/auth.service';
import { useAuth } from '@/core/auth/AuthProvider';
import { LoginDebugData } from '../interfaces/auth.interface';

export const useLogin = () => {
  const { refreshUser } = useAuth();
  const [debugData, setDebugData] = useState<LoginDebugData | null>(null);

  const processSuccessfulLogin = async (credentialResponse: CredentialResponse) => {
    try {
      const token = credentialResponse.credential;
      if (!token) throw new Error('No token provided');
      console.log("Google Token:", token);
      
      const data = await authService.loginWithGoogle(token);
      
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
