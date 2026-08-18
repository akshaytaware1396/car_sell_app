export interface User {
  id: string;
  name: string;
  email: string;
  username: string;
  password?: string;
  role?: string;
  createdAt: string;
}

export interface LoginCredentials {
  identifier: string; // email or username
  password: string;
  rememberMe?: boolean;
}

export interface SignupData {
  name: string;
  email: string;
  username: string;
  password: string;
  confirmPassword?: string;
  agreeTerms: boolean;
}
