import type { ActivityLogEntry } from "../types/papers";

const ACTIVITY_LOG_STORAGE_KEY = "paperguard.activity_log.v1";

function generateLogId(): string {
  if (typeof globalThis.crypto?.randomUUID === "function") {
    return `log-${globalThis.crypto.randomUUID()}`;
  }
  return `log-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function getActivityLogs(): ActivityLogEntry[] {
  try {
    const raw = localStorage.getItem(ACTIVITY_LOG_STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed as ActivityLogEntry[];
  } catch {
    return [];
  }
}

export function appendActivityLog(
  entry: Omit<ActivityLogEntry, "id" | "timestamp">
): ActivityLogEntry {
  const newEntry: ActivityLogEntry = {
    ...entry,
    id: generateLogId(),
    timestamp: new Date().toISOString(),
  };

  const existing = getActivityLogs();
  const next = [newEntry, ...existing];
  localStorage.setItem(ACTIVITY_LOG_STORAGE_KEY, JSON.stringify(next));

  return newEntry;
}
