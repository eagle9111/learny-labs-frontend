export interface User {
  id: string;
  email: string;
  full_name: string | null;
  pic: string | null;
}

export interface LoginResponse {
  message: string;
  user: User;
}

export interface LoginDebugData {
  googleCredential?: any; // Using any here temporarily unless we import CredentialResponse, but better to just use a broad record for debugging
  backendResponse?: LoginResponse;
  error?: string;
}
