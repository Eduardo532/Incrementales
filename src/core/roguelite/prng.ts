export interface SeededRng {
  /** Devuelve un número pseudoaleatorio uniforme en [0, 1). */
  next(): number;
  /** Devuelve un entero uniforme en [min, max] inclusive. */
  nextInt(min: number, max: number): number;
  /** Elige un elemento según pesos positivos. */
  pickWeighted<T>(items: readonly { item: T; weight: number }[]): T;
  /** Mezcla una copia del arreglo de forma determinista (Fisher-Yates). */
  shuffle<T>(items: readonly T[]): T[];
  /** Estado interno serializable para guardar/reanudar runs. */
  getState(): number;
}

/**
 * PRNG determinista mulberry32 para expediciones, botín y retos diarios reproducibles.
 */
export function createSeededRng(seed: number): SeededRng {
  let state = seed >>> 0;

  const next = (): number => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  return {
    next,
    nextInt(min: number, max: number): number {
      const lo = Math.ceil(Math.min(min, max));
      const hi = Math.floor(Math.max(min, max));
      return lo + Math.floor(next() * (hi - lo + 1));
    },
    pickWeighted<T>(items: readonly { item: T; weight: number }[]): T {
      if (items.length === 0) {
        throw new Error('pickWeighted: la tabla de pesos está vacía.');
      }
      let total = 0;
      for (const entry of items) {
        if (entry.weight > 0) total += entry.weight;
      }
      if (total <= 0) {
        throw new Error('pickWeighted: la suma de pesos debe ser > 0.');
      }
      let roll = next() * total;
      for (const entry of items) {
        if (entry.weight <= 0) continue;
        roll -= entry.weight;
        if (roll <= 0) return entry.item;
      }
      return items[items.length - 1]!.item;
    },
    shuffle<T>(items: readonly T[]): T[] {
      const copy = [...items];
      for (let i = copy.length - 1; i > 0; i -= 1) {
        const j = Math.floor(next() * (i + 1));
        const tmp = copy[i]!;
        copy[i] = copy[j]!;
        copy[j] = tmp;
      }
      return copy;
    },
    getState(): number {
      return state >>> 0;
    },
  };
}
