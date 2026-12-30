import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";
import { authService } from "../services/authService";
import type {
  AuthSession,
  AuthUser,
  LoginCredentials,
  PendingOtpSession,
} from "../types/auth";

interface AuthContextValue {
  user: AuthUser | null;
  session: AuthSession | null;
  pendingOtp: PendingOtpSession | null;
  logoutNotice: string | null;
  isAuthenticated: boolean;
  login: (credentials: LoginCredentials) => Promise<PendingOtpSession>;
  verifyOtp: (code: string) => Promise<AuthSession>;
  resendOtp: () => Promise<PendingOtpSession>;
  cancelPendingOtp: () => void;
  logout: (reason?: string) => void;
  clearLogoutNotice: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(() =>
    authService.loadSession()
  );
  const [pendingOtp, setPendingOtp] = useState<PendingOtpSession | null>(() =>
    authService.loadPendingOtp()
  );
  const [logoutNotice, setLogoutNotice] = useState<string | null>(null);

  const login = useCallback(async (credentials: LoginCredentials) => {
    setLogoutNotice(null);
    const pending = await authService.loginWithCredentials(credentials);
    setPendingOtp(pending);
    return pending;
  }, []);

  const verifyOtp = useCallback(
    async (code: string) => {
      if (!pendingOtp) {
        throw new Error("No active verification challenge. Please log in.");
      }
      const nextSession = await authService.verifyOtp(pendingOtp, code);
      setPendingOtp(null);
      setSession(nextSession);
      return nextSession;
    },
    [pendingOtp]
  );

  const resendOtp = useCallback(async () => {
    if (!pendingOtp) {
      throw new Error("No active verification challenge.");
    }
    const updated = await authService.resendOtp(pendingOtp);
    setPendingOtp(updated);
    return updated;
  }, [pendingOtp]);

  const cancelPendingOtp = useCallback(() => {
    authService.clearPendingOtp();
    setPendingOtp(null);
  }, []);

  const logout = useCallback((reason?: string) => {
    authService.clearAll();
    setSession(null);
    setPendingOtp(null);
    if (reason) {
      setLogoutNotice(reason);
    } else {
      setLogoutNotice(null);
    }
  }, []);

  const clearLogoutNotice = useCallback(() => {
    setLogoutNotice(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user: session?.user ?? null,
        session,
        pendingOtp,
        logoutNotice,
        isAuthenticated: Boolean(session?.user),
        login,
        verifyOtp,
        resendOtp,
        cancelPendingOtp,
        logout,
        clearLogoutNotice,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
