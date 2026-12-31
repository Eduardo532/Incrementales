export interface DebugEntry {
  timestamp: string;
  scope: string;
  message: string;
  data?: unknown;
}

const MAX_DEBUG_ENTRIES = 100;
const entries: DebugEntry[] = [];

export function isDebugEnabled(): boolean {
  try {
    return Boolean(import.meta.env?.DEV);
  } catch {
    return false;
  }
}

export function debugLog(scope: string, message: string, data?: unknown): void {
  if (!isDebugEnabled()) return;
  entries.push({
    timestamp: new Date().toISOString(),
    scope,
    message,
    data,
  });
  if (entries.length > MAX_DEBUG_ENTRIES) {
    entries.shift();
  }
}

export function getDebugEntries(): readonly DebugEntry[] {
  return entries;
}

export function clearDebugEntries(): void {
  entries.length = 0;
}
