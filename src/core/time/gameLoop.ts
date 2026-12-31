export interface GameLoopOptions {
  fixedStepMs: number;
  maxDeltaMs: number;
  onTick: (deltaSeconds: number) => void;
}

export interface GameLoopController {
  start(): void;
  stop(): void;
  pause(): void;
  resume(): void;
  isRunning(): boolean;
  isPaused(): boolean;
  stepManual(elapsedMs: number): void;
}

/**
 * Bucle de simulación con paso fijo (fixed timestep) y delta acotado.
 * Desacoplado de React para evitar re-renders innecesarios y espirales de muerte.
 */
export function createGameLoop(options: GameLoopOptions): GameLoopController {
  const { fixedStepMs, maxDeltaMs, onTick } = options;
  let running = false;
  let paused = false;
  let rafId: number | null = null;
  let lastFrameMs: number | null = null;
  let accumulatorMs = 0;

  const advance = (elapsedMs: number) => {
    const safeDelta = Math.min(Math.max(0, elapsedMs), maxDeltaMs);
    accumulatorMs += safeDelta;
    const stepSeconds = fixedStepMs / 1000;
    let safetyCounter = 0;
    while (accumulatorMs >= fixedStepMs && safetyCounter < 1000) {
      onTick(stepSeconds);
      accumulatorMs -= fixedStepMs;
      safetyCounter += 1;
    }
  };

  const frame = (nowMs: number) => {
    if (!running || paused) return;
    if (lastFrameMs === null) {
      lastFrameMs = nowMs;
    } else {
      advance(nowMs - lastFrameMs);
      lastFrameMs = nowMs;
    }
    rafId = globalThis.requestAnimationFrame(frame);
  };

  const handleVisibility = () => {
    if (typeof document === 'undefined') return;
    if (document.hidden) {
      lastFrameMs = null;
    }
  };

  return {
    start() {
      if (running) return;
      running = true;
      paused = false;
      lastFrameMs = null;
      if (typeof document !== 'undefined') {
        document.addEventListener('visibilitychange', handleVisibility);
      }
      if (typeof globalThis.requestAnimationFrame === 'function') {
        rafId = globalThis.requestAnimationFrame(frame);
      }
    },
    stop() {
      running = false;
      paused = false;
      lastFrameMs = null;
      accumulatorMs = 0;
      if (rafId !== null && typeof globalThis.cancelAnimationFrame === 'function') {
        globalThis.cancelAnimationFrame(rafId);
      }
      rafId = null;
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', handleVisibility);
      }
    },
    pause() {
      paused = true;
      lastFrameMs = null;
      if (rafId !== null && typeof globalThis.cancelAnimationFrame === 'function') {
        globalThis.cancelAnimationFrame(rafId);
        rafId = null;
      }
    },
    resume() {
      if (!running || !paused) return;
      paused = false;
      lastFrameMs = null;
      if (typeof globalThis.requestAnimationFrame === 'function') {
        rafId = globalThis.requestAnimationFrame(frame);
      }
    },
    isRunning() {
      return running;
    },
    isPaused() {
      return paused;
    },
    stepManual(elapsedMs: number) {
      advance(elapsedMs);
    },
  };
}
