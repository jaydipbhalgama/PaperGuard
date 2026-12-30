import { MOCK_USERS } from "../data/mockUsers";
import type {
  AuthSession,
  AuthUser,
  LoginCredentials,
  PendingOtpSession,
} from "../types/auth";

const SESSION_KEY = "paperguard.session.v1";
const PENDING_OTP_KEY = "paperguard.pending_otp.v1";
const OTP_RESEND_SECONDS = 30;

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function toPublicUser(record: (typeof MOCK_USERS)[number]): AuthUser {
  const { password: _password, otp: _otp, ...publicUser } = record;
  return publicUser;
}

export const authService = {
  async loginWithCredentials(
    credentials: LoginCredentials
  ): Promise<PendingOtpSession> {
    await delay(420);

    const normalized = credentials.identifier.trim().toLowerCase();
    const matched = MOCK_USERS.find(
      (u) =>
        u.email.toLowerCase() === normalized ||
        u.code.toLowerCase() === normalized
    );

    if (!matched || matched.password !== credentials.password) {
      throw new Error(
        "Invalid institutional ID/email or password. Check the Demo accounts panel if testing."
      );
    }

    const now = Date.now();
    const pending: PendingOtpSession = {
      user: toPublicUser(matched),
      requestedAt: now,
      resendAvailableAt: now + OTP_RESEND_SECONDS * 1000,
    };

    sessionStorage.setItem(PENDING_OTP_KEY, JSON.stringify(pending));
    return pending;
  },

  async verifyOtp(
    pending: PendingOtpSession,
    otpInput: string
  ): Promise<AuthSession> {
    await delay(380);

    const matched = MOCK_USERS.find((u) => u.id === pending.user.id);
    if (!matched) {
      throw new Error("Verification session expired. Please sign in again.");
    }

    if (otpInput.trim() !== matched.otp) {
      throw new Error("Incorrect 6-digit verification code. Try 123456.");
    }

    const session: AuthSession = {
      user: toPublicUser(matched),
      authenticatedAt: Date.now(),
    };

    sessionStorage.removeItem(PENDING_OTP_KEY);
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return session;
  },

  async resendOtp(pending: PendingOtpSession): Promise<PendingOtpSession> {
    await delay(280);
    const updated: PendingOtpSession = {
      ...pending,
      requestedAt: Date.now(),
      resendAvailableAt: Date.now() + OTP_RESEND_SECONDS * 1000,
    };
    sessionStorage.setItem(PENDING_OTP_KEY, JSON.stringify(updated));
    return updated;
  },

  loadSession(): AuthSession | null {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      return JSON.parse(raw) as AuthSession;
    } catch {
      return null;
    }
  },

  loadPendingOtp(): PendingOtpSession | null {
    try {
      const raw = sessionStorage.getItem(PENDING_OTP_KEY);
      if (!raw) return null;
      return JSON.parse(raw) as PendingOtpSession;
    } catch {
      return null;
    }
  },

  clearAll(): void {
    sessionStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(PENDING_OTP_KEY);
  },

  clearPendingOtp(): void {
    sessionStorage.removeItem(PENDING_OTP_KEY);
  },
};
