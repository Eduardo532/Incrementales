import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const SRC_ROOT = path.resolve(process.cwd(), 'src');

function collectFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectFiles(full));
    } else if (/\.(ts|tsx)$/.test(entry.name) && !entry.name.includes('.test.')) {
      results.push(full);
    }
  }
  return results;
}

const IMPORT_RE = /(?:from|import)\s+['"]([^'"]+)['"]/g;

describe('Fronteras arquitectónicas estáticas', () => {
  it('src/core no importa react, hub, shared, registry, app ni games', () => {
    const files = collectFiles(path.join(SRC_ROOT, 'core'));
    const violations: string[] = [];
    for (const file of files) {
      const content = fs.readFileSync(file, 'utf8');
      for (const m of content.matchAll(IMPORT_RE)) {
        const spec = m[1]!;
        if (
          spec === 'react' ||
          spec.startsWith('react-') ||
          spec.includes('/hub/') ||
          spec.includes('/shared/') ||
          spec.includes('/games/') ||
          spec.includes('/registry/') ||
          spec.includes('/app/')
        ) {
          violations.push(`${path.relative(SRC_ROOT, file)} -> ${spec}`);
        }
      }
    }
    expect(violations).toEqual([]);
  });

  it('ningún juego en src/games/<A> importa otro juego src/games/<B>', () => {
    const gamesRoot = path.join(SRC_ROOT, 'games');
    if (!fs.existsSync(gamesRoot)) return;
    const dirs = fs.readdirSync(gamesRoot, { withFileTypes: true }).filter((d) => d.isDirectory());
    const violations: string[] = [];
    for (const dir of dirs) {
      const files = collectFiles(path.join(gamesRoot, dir.name));
      for (const file of files) {
        const content = fs.readFileSync(file, 'utf8');
        for (const m of content.matchAll(IMPORT_RE)) {
          const spec = m[1]!;
          if (spec.startsWith('.')) {
            const resolved = path.resolve(path.dirname(file), spec);
            const relToGames = path.relative(gamesRoot, resolved);
            if (!relToGames.startsWith('..')) {
              const targetGame = relToGames.split(path.sep)[0];
              if (targetGame && targetGame !== dir.name) {
                violations.push(`${path.relative(SRC_ROOT, file)} -> ${spec}`);
              }
            }
          }
        }
      }
    }
    expect(violations).toEqual([]);
  });
});
