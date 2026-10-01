import type { CredentialResponse } from '@react-oauth/google';

export interface Organization {
  id: string;
  org_name: string;
  org_email_slug: string;
  verification_email: string;
  logo_url: string | null;
  website_url: string | null;
  is_verified: boolean;
  max_students?: number;
}

export interface User {
  id: string;
  email: string;
  full_name: string | null;
  pic: string | null;
  role?: string;
  organization_id?: string | null;
  organization?: Organization | null;
  credits?: number;
}

export interface LoginResponse {
  message: string;
  user: User;
  access_token?: string;
  refresh_token?: string;
}

export interface OrgRegistrationResponse {
  message: string;
  org_name: string;
  verification_email: string;
}

export interface JWTLoginRequest {
  email: string;
  password: string;
}

export interface OrgRegistrationRequest {
  org_name: string;
  personal_name: string;
  org_email_slug: string;
  verification_email: string;
  verification_code: string;
  password: string;
  logo_url: string;
  website_url?: string;
}

export interface PersonalRegistrationRequest {
  full_name: string;
  email: string;
  verification_code: string;
  password: string;
}

export interface SendVerificationCodeResponse {
  message: string;
  cooldown_seconds: number;
  expires_in_minutes?: number;
  expires_in_days?: number;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ChangePasswordRequest {
  old_password: string;
  new_password: string;
}

export interface ContactSupportRequest {
  email: string;
  subject: string;
  message: string;
}

export interface ContactSupportResponse {
  message: string;
}
