export type ProviderType = 'google' | 'jwt';

export interface ProviderDetail {
  provider: ProviderType;
  is_linked: boolean;
  provider_id: string | null;
  has_password: boolean;
}

export interface UserProvidersResponse {
  email: string;
  providers: ProviderDetail[];
  can_unlink: boolean;
}

export interface SetPasswordPayload {
  new_password: string;
}

export interface LinkGooglePayload {
  token: string;
}

export interface ChangeEmailRequestPayload {
  new_email: string;
  relink_ticket?: string;
}

export interface ChangeEmailVerifyPayload {
  new_email: string;
  verification_code: string;
  relink_ticket?: string;
  new_password?: string;
}

export interface ChangeEmailGooglePayload {
  token: string;
  relink_ticket?: string;
}

export interface VerifyCurrentGooglePayload {
  token: string;
}

export interface VerifyCurrentEmailCodePayload {
  code: string;
}

export interface RelinkTicketResponse {
  verified: boolean;
  relink_ticket: string;
  message: string;
}

export interface AccountSecurityMessageResponse {
  message: string;
  email?: string;
}

