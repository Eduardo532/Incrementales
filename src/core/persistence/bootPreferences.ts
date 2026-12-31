import type { NumberNotation } from '../contracts';

const KEYS = {
  reducedMotion: 'inc_pref_reduced_motion',
  highContrast: 'inc_pref_high_contrast',
  notation: 'inc_pref_notation',
} as const;

export interface BootPreferences {
  reducedMotion: boolean;
  highContrast: boolean;
  notation: NumberNotation;
}

export function readBootPreferences(): BootPreferences {
  try {
    const prefersReduced =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const rm = globalThis.localStorage?.getItem(KEYS.reducedMotion);
    const hc = globalThis.localStorage?.getItem(KEYS.highContrast);
    const nt = globalThis.localStorage?.getItem(KEYS.notation);
    const notation: NumberNotation =
      nt === 'scientific' || nt === 'engineering' || nt === 'standard' ? nt : 'standard';

    return {
      reducedMotion: rm === null ? prefersReduced : rm === 'true',
      highContrast: hc === 'true',
      notation,
    };
  } catch {
    return { reducedMotion: false, highContrast: false, notation: 'standard' };
  }
}

export function writeBootPreferences(prefs: Partial<BootPreferences>): void {
  try {
    if (prefs.reducedMotion !== undefined) {
      globalThis.localStorage?.setItem(KEYS.reducedMotion, String(prefs.reducedMotion));
    }
    if (prefs.highContrast !== undefined) {
      globalThis.localStorage?.setItem(KEYS.highContrast, String(prefs.highContrast));
    }
    if (prefs.notation !== undefined) {
      globalThis.localStorage?.setItem(KEYS.notation, prefs.notation);
    }
  } catch {
    // Entornos sin localStorage o modo privado estricto
  }
}
