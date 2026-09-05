import { getRequest, postRequest, deleteRequest } from '@/core/apis/api_helpers';
import {
  UserProvidersResponse,
  ProviderType,
  SetPasswordPayload,
  LinkGooglePayload,
  ChangeEmailRequestPayload,
  ChangeEmailVerifyPayload,
  ChangeEmailGooglePayload,
  RelinkTicketResponse,
  AccountSecurityMessageResponse
} from '../types/account_security.types';

export const accountSecurityService = {
  getProviders: async (): Promise<UserProvidersResponse> => {
    return await getRequest<UserProvidersResponse>('/auth/providers');
  },

  unlinkProvider: async (provider: ProviderType): Promise<AccountSecurityMessageResponse> => {
    return await deleteRequest<AccountSecurityMessageResponse>(`/auth/providers/${provider}`);
  },

  setPassword: async (payload: SetPasswordPayload): Promise<AccountSecurityMessageResponse> => {
    return await postRequest<AccountSecurityMessageResponse>('/auth/set-password', payload);
  },

  linkGoogle: async (payload: LinkGooglePayload): Promise<AccountSecurityMessageResponse> => {
    return await postRequest<AccountSecurityMessageResponse>('/auth/link-google', payload);
  },

  verifyCurrentGoogle: async (token: string): Promise<RelinkTicketResponse> => {
    return await postRequest<RelinkTicketResponse>('/auth/relink/verify-current-google', { token });
  },

  requestCurrentEmailCode: async (): Promise<AccountSecurityMessageResponse> => {
    return await postRequest<AccountSecurityMessageResponse>('/auth/relink/request-current-code', {});
  },

  verifyCurrentEmailCode: async (code: string): Promise<RelinkTicketResponse> => {
    return await postRequest<RelinkTicketResponse>('/auth/relink/verify-current-code', { code });
  },

  requestChangeEmailCode: async (payload: ChangeEmailRequestPayload): Promise<AccountSecurityMessageResponse> => {
    return await postRequest<AccountSecurityMessageResponse>('/auth/change-email/request-code', payload);
  },

  verifyAndChangeEmail: async (payload: ChangeEmailVerifyPayload): Promise<AccountSecurityMessageResponse> => {
    return await postRequest<AccountSecurityMessageResponse>('/auth/change-email/verify', payload);
  },

  changeEmailViaGoogle: async (
    payload: ChangeEmailGooglePayload | string
  ): Promise<AccountSecurityMessageResponse & { reauthenticated?: boolean }> => {
    const body = typeof payload === 'string' ? { token: payload } : payload;
    return await postRequest<AccountSecurityMessageResponse & { reauthenticated?: boolean }>('/auth/change-email/google', body);
  }
};

