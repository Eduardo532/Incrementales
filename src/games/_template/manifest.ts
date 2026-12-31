import type { GameManifest } from '../../core/contracts';

/**
 * Plantilla de referencia para nuevos videojuegos.
 * NO está registrada en `src/registry/catalog.ts` y NO se empaqueta en producción.
 */
export const templateManifest: GameManifest = {
  id: 'template-sample',
  number: '00',
  title: 'Template Sample',
  tagline: 'Plantilla estructural para incorporar nuevos títulos.',
  description: 'Módulo de referencia que implementa el contrato GameModule aislado.',
  genres: ['incremental'],
  status: 'planned',
  version: '0.1.0',
  saveSchemaVersion: 1,
  accentColor: '#E8A849',
  estimatedHours: {
    activeMin: 30,
    activeTargetMax: 45,
  },
  gddPath: 'docs/wiki/11-Documentos-de-Diseno-GDD.md',
  coreSystems: ['contracts', 'persistence', 'settings', 'stats'],
  keyMechanics: ['Ejemplo de módulo aislado'],
};
