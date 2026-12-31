/**
 * Calcula un checksum determinista FNV-1a de 64 bits (prefijo `fnv64:`) de forma síncrona.
 * Funciona de forma idéntica en navegadores, workers y jsdom/Vitest.
 */
export function computeChecksum(serialized: string): string {
  let hash = 0xcbf29ce484222325n;
  const prime = 0x100000001b3n;
  const mask = 0xffffffffffffffffn;
  for (let i = 0; i < serialized.length; i += 1) {
    hash ^= BigInt(serialized.charCodeAt(i));
    hash = (hash * prime) & mask;
  }
  return `fnv64:${hash.toString(16).padStart(16, '0')}`;
}
