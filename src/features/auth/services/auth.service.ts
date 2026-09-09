import { postRequest, getRequest, putRequest, deleteRequest } from '@/core/apis/api_helpers';
import { userTokenStorage } from '@/core/utils/tokenStorage';
import { setLoginCookie } from '@/core/utils/cookieUtils';
import { invalidatePendingAuthFetches } from '@/core/store/authStore';
import {
  LoginResponse,
  OrgRegistrationResponse,
  User,
  JWTLoginRequest,
  OrgRegistrationRequest,
  PersonalRegistrationRequest,
  SendVerificationCodeResponse,
  ForgotPasswordRequest,
  ChangePasswordRequest
} from '../interfaces/auth.interface';

export const authService = {
  loginWithGoogle: async (token: string) => {
    const res = await postRequest<LoginResponse>('/auth/google/login', { token });
    if (res?.access_token) {
      invalidatePendingAuthFetches();
      userTokenStorage.set(res.access_token, res.refresh_token || undefined);
      setLoginCookie('logged_in');
    }
    return res;
  },
  loginWithJWT: async (data: JWTLoginRequest) => {
    const res = await postRequest<LoginResponse>('/auth/jwt/login', data);
    if (res?.access_token) {
      invalidatePendingAuthFetches();
      userTokenStorage.set(res.access_token, res.refresh_token || undefined);
      setLoginCookie('logged_in');
    }
    return res;
  },
  registerPersonal: async (data: PersonalRegistrationRequest) => {
    const res = await postRequest<LoginResponse>('/auth/jwt/register/personal', data);
    if (res?.access_token) {
      invalidatePendingAuthFetches();
      userTokenStorage.set(res.access_token, res.refresh_token || undefined);
      setLoginCookie('logged_in');
    }
    return res;
  },
  forgotPassword: async (data: ForgotPasswordRequest) => {
    return await postRequest<{ message: string }>('/auth/forgot-password', data);
  },
  changePassword: async (data: ChangePasswordRequest) => {
    return await postRequest<{ message: string }>('/auth/change-password', data);
  },
  sendVerificationCode: async (email: string) => {
    return await postRequest<SendVerificationCodeResponse>('/auth/send-verification-code', { email });
  },
  registerOrganization: async (data: OrgRegistrationRequest) => {
    return await postRequest<OrgRegistrationResponse>('/auth/jwt/register/organization', data);
  },
  updateOrganization: async (data: {
    org_name?: string;
    personal_name?: string;
    logo_url?: string;
    website_url?: string;
  }) => {
    return await putRequest<User>('/auth/organization', data);
  },
  deleteAccount: async (data: { password?: string; confirm_text?: string }) => {
    return await deleteRequest<{ message: string }>('/auth/account', data);
  },
  uploadLogo: async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return await postRequest<{ url: string }>('/auth/jwt/upload-logo', formData);
  },
  getCurrentUser: async () => {
    return await getRequest<User>('/auth/me');
  },
  syncSession: async (refreshToken: string) => {
    return await postRequest<LoginResponse>('/auth/refresh', { refresh_token: refreshToken });
  },
  contactSupport: async (data: { email: string; subject: string; message: string }) => {
    return await postRequest<{ message: string }>('/auth/contact-support', data);
  },
  logout: async () => {
    const refreshToken = userTokenStorage.getRefreshToken();
    return await postRequest('/auth/logout', { refresh_token: refreshToken || undefined });
  }
};
