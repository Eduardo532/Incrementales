export interface OfflineResult {
  elapsedSeconds: number;
  wasClamped: boolean;
  clockSkewDetected: boolean;
}

/**
 * Calcula tiempo offline de forma segura frente a cambios de reloj o límites máximos.
 */
export function computeOfflineElapsed(
  lastSavedAtIso: string | null,
  nowMs: number,
  maxOfflineSeconds: number,
): OfflineResult {
  if (!lastSavedAtIso) {
    return { elapsedSeconds: 0, wasClamped: false, clockSkewDetected: false };
  }
  const lastMs = Date.parse(lastSavedAtIso);
  if (!Number.isFinite(lastMs)) {
    return { elapsedSeconds: 0, wasClamped: false, clockSkewDetected: true };
  }
  const rawSeconds = (nowMs - lastMs) / 1000;
  if (rawSeconds < 0) {
    return { elapsedSeconds: 0, wasClamped: false, clockSkewDetected: true };
  }
  const limit = Math.max(0, maxOfflineSeconds);
  if (rawSeconds > limit) {
    return { elapsedSeconds: limit, wasClamped: true, clockSkewDetected: false };
  }
  return { elapsedSeconds: rawSeconds, wasClamped: false, clockSkewDetected: false };
}
