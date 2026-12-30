import { useCallback, useEffect, useRef, useState } from "react";

interface UseIdleLogoutOptions {
  enabled: boolean;
  idleTimeoutMs?: number;
  warningDurationMs?: number;
  onTimeout: () => void;
}

interface UseIdleLogoutResult {
  showWarning: boolean;
  remainingSeconds: number;
  staySignedIn: () => void;
}

const DEFAULT_IDLE_TIMEOUT_MS = 5 * 60 * 1000; // 5 minutes
const DEFAULT_WARNING_DURATION_MS = 30 * 1000; // 30 seconds

export function useIdleLogout({
  enabled,
  idleTimeoutMs = DEFAULT_IDLE_TIMEOUT_MS,
  warningDurationMs = DEFAULT_WARNING_DURATION_MS,
  onTimeout,
}: UseIdleLogoutOptions): UseIdleLogoutResult {
  const [showWarning, setShowWarning] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState(
    Math.ceil(warningDurationMs / 1000)
  );

  const warningAtRef = useRef<number>(0);
  const logoutAtRef = useRef<number>(0);
  const showWarningRef = useRef<boolean>(false);
  const onTimeoutRef = useRef(onTimeout);
  onTimeoutRef.current = onTimeout;

  const resetTimers = useCallback(() => {
    const now = Date.now();
    const warningDelay = Math.max(1000, idleTimeoutMs - warningDurationMs);
    warningAtRef.current = now + warningDelay;
    logoutAtRef.current = now + idleTimeoutMs;
    showWarningRef.current = false;
    setShowWarning(false);
    setRemainingSeconds(Math.ceil(warningDurationMs / 1000));
  }, [idleTimeoutMs, warningDurationMs]);

  const staySignedIn = useCallback(() => {
    resetTimers();
  }, [resetTimers]);

  useEffect(() => {
    if (!enabled) {
      setShowWarning(false);
      showWarningRef.current = false;
      return;
    }

    resetTimers();

    const handleActivity = () => {
      // Do not silently dismiss the 30s warning popup on passive mouse moves
      if (showWarningRef.current) return;
      const now = Date.now();
      const warningDelay = Math.max(1000, idleTimeoutMs - warningDurationMs);
      warningAtRef.current = now + warningDelay;
      logoutAtRef.current = now + idleTimeoutMs;
    };

    const events: Array<keyof WindowEventMap> = [
      "mousemove",
      "mousedown",
      "keydown",
      "scroll",
      "touchstart",
    ];

    events.forEach((evt) =>
      window.addEventListener(evt, handleActivity, { passive: true })
    );

    const interval = window.setInterval(() => {
      const now = Date.now();

      if (now >= logoutAtRef.current) {
        window.clearInterval(interval);
        showWarningRef.current = false;
        setShowWarning(false);
        onTimeoutRef.current();
        return;
      }

      if (now >= warningAtRef.current) {
        if (!showWarningRef.current) {
          showWarningRef.current = true;
          setShowWarning(true);
        }
        const secs = Math.max(
          0,
          Math.ceil((logoutAtRef.current - now) / 1000)
        );
        setRemainingSeconds(secs);
      }
    }, 500);

    return () => {
      window.clearInterval(interval);
      events.forEach((evt) => window.removeEventListener(evt, handleActivity));
    };
  }, [enabled, idleTimeoutMs, warningDurationMs, resetTimers]);

  return {
    showWarning,
    remainingSeconds,
    staySignedIn,
  };
}
