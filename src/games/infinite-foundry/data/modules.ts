import type { ResourceId } from './resources';

export type ModuleId = 'mod_speed' | 'mod_thermal' | 'mod_filter' | 'mod_telemetry';

export interface FoundryModuleDef {
  id: ModuleId;
  name: string;
  shortLabel: string;
  description: string;
  color: string;
  costs: Partial<Record<ResourceId, number>>;
  speedMult?: number;
  heatMult?: number;
  coolingMult?: number;
  powerDemandMult?: number;
  slagMult?: number;
  recycleMult?: number;
  scienceBonusMult?: number;
  flatSciencePerSec?: number;
}

export const FOUNDRY_MODULES: readonly FoundryModuleDef[] = [
  {
    id: 'mod_speed',
    name: 'Módulo de Impulso',
    shortLabel: '+20% Vel.',
    description: '+20% velocidad de producción/carga a cambio de +10% calor y demanda MW.',
    color: '#FF944D',
    costs: { steel: 35, copper: 25 },
    speedMult: 1.2,
    heatMult: 1.1,
    powerDemandMult: 1.1,
  },
  {
    id: 'mod_thermal',
    name: 'Disipador Cerámico',
    shortLabel: '-18% Calor',
    description: 'Reduce -18% el calor generado (o potencia +18% las torres de refrigeración).',
    color: '#38BDF8',
    costs: { steel: 30, silicon: 20 },
    heatMult: 0.82,
    coolingMult: 1.18,
  },
  {
    id: 'mod_filter',
    name: 'Filtro de Escoria',
    shortLabel: '-30% ESC',
    description: 'Reduce -30% la escoria emitida (o potencia +25% el reciclaje).',
    color: '#22C55E',
    costs: { steel: 25, copper: 30, silicon: 15 },
    slagMult: 0.7,
    recycleMult: 1.25,
  },
  {
    id: 'mod_telemetry',
    name: 'Recuperador I+D',
    shortLabel: '+25% I+D',
    description: '+25% Ciencia en máquinas de investigación (o +0.4 I+D/s en cualquier módulo).',
    color: '#C084FC',
    costs: { silicon: 25, circuits: 15 },
    scienceBonusMult: 1.25,
    flatSciencePerSec: 0.4,
  },
];

export const MODULE_BY_ID: Record<ModuleId, FoundryModuleDef> = Object.fromEntries(
  FOUNDRY_MODULES.map((m) => [m.id, m]),
) as Record<ModuleId, FoundryModuleDef>;
