export type UserRole = "student" | "faculty" | "controller" | "admin";

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  roleLabel: string;
  department: string;
  code: string;
}

export interface MockAccountRecord extends AuthUser {
  password: string;
  otp: string;
}

export interface LoginCredentials {
  identifier: string;
  password: string;
}

export interface PendingOtpSession {
  user: AuthUser;
  requestedAt: number;
  resendAvailableAt: number;
}

export interface AuthSession {
  user: AuthUser;
  authenticatedAt: number;
  expiresReason?: string;
}
