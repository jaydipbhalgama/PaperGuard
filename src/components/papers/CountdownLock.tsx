import { useEffect, useState } from "react";
import { Lock, Unlock } from "lucide-react";
import { Badge } from "../ui/Badge";

interface CountdownLockProps {
  unlockAt: string;
  className?: string;
}

function padTwo(value: number): string {
  return String(value).padStart(2, "0");
}

function formatRemainingTime(remainingMs: number): string {
  const totalSeconds = Math.max(1, Math.ceil(remainingMs / 1000));
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (days > 0) {
    return `${days}d ${padTwo(hours)}h ${padTwo(minutes)}m ${padTwo(seconds)}s`;
  }
  return `${padTwo(hours)}h ${padTwo(minutes)}m ${padTwo(seconds)}s`;
}

export function CountdownLock({ unlockAt, className = "" }: CountdownLockProps) {
  const [now, setNow] = useState<number>(() => Date.now());
  const unlockTime = new Date(unlockAt).getTime();
  const isValidDate = !Number.isNaN(unlockTime);
  const remainingMs = isValidDate ? unlockTime - now : 0;
  const isLocked = isValidDate && remainingMs > 0;

  useEffect(() => {
    setNow(Date.now());
    if (!isValidDate || unlockTime <= Date.now()) {
      return;
    }

    const timer = window.setInterval(() => {
      const current = Date.now();
      setNow(current);
      if (current >= unlockTime) {
        window.clearInterval(timer);
      }
    }, 1000);

    return () => window.clearInterval(timer);
  }, [unlockAt, unlockTime, isValidDate]);

  if (!isValidDate) {
    return (
      <Badge tone="neutral" className={className}>
        <Lock className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Invalid lock time</span>
      </Badge>
    );
  }

  if (isLocked) {
    return (
      <Badge tone="warning" className={`tabular-nums ${className}`}>
        <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>Locked · Unlocks in {formatRemainingTime(remainingMs)}</span>
      </Badge>
    );
  }

  return (
    <Badge tone="success" className={className}>
      <Unlock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>Unlocked</span>
    </Badge>
  );
}
