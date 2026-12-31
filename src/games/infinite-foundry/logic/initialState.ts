import { FOUNDRY_MACHINES } from '../data/machines';
import type { ModuleId } from '../data/modules';
import { FOUNDRY_RESOURCES, type ResourceId } from '../data/resources';
import type { AutomationRule, FoundrySerializedState, OverclockLevel, PlantLoadout } from './types';

export const DEFAULT_AUTOMATION_RULES: AutomationRule[] = [
  {
    id: 'rule_purge_slag',
    label: 'Purgar escoria excedente',
    conditionLabel: 'Escoria ≥',
    actionLabel: 'Drenar exceso automáticamente',
    description: 'Cuando la escoria supera el umbral, reduce el exceso usando mano robótica.',
    techRequired: 'auto_basic_rules',
    enabled: false,
    thresholdValue: 65,
    unit: '%',
    min: 25,
    max: 95,
    kind: 'purge_slag',
  },
  {
    id: 'rule_vent_heat',
    label: 'Alivio termostático automático',
    conditionLabel: 'Tierra ≥',
    actionLabel: 'Abrir válvula de vapor (-°C)',
    description: 'Cuando la temperatura terrestre alcanza el umbral en °C, alivia el calor.',
    techRequired: 'auto_smart_purge',
    enabled: false,
    thresholdValue: 82,
    unit: '°C',
    min: 50,
    max: 115,
    kind: 'vent_heat',
  },
  {
    id: 'rule_science_boost',
    label: 'Desviar excedente a I+D',
    conditionLabel: 'Tolva Fe ≥',
    actionLabel: 'Convertir excedente en Ciencia',
    description: 'Cuando el hierro supera el umbral del almacén, convierte excedente en Ciencia.',
    techRequired: 'auto_basic_rules',
    enabled: false,
    thresholdValue: 80,
    unit: '%',
    min: 30,
    max: 95,
    kind: 'science_boost',
  },
  {
    id: 'rule_throttle_orbit',
    label: 'Modulación orbital automática',
    conditionLabel: 'Órbita ≥',
    actionLabel: 'Disipar calor del anillo (-°C)',
    description: 'Alivia estrés térmico orbital cuando la temperatura del anillo supera el umbral.',
    techRequired: 'auto_orb_sync',
    enabled: false,
    thresholdValue: 84,
    unit: '°C',
    min: 55,
    max: 115,
    kind: 'throttle_orbit',
  },
];

export function createBuiltinLoadouts(): PlantLoadout[] {
  const steelOc: Record<string, OverclockLevel> = {
    mineExtractor: 1.5,
    coalKiln: 1,
    smelterT1: 1.5,
    steelConverter: 1.5,
    labBench: 0.5,
  };
  const scienceOc: Record<string, OverclockLevel> = {
    labBench: 1.5,
    circuitFab: 1.5,
    droneHub: 1.5,
    steelConverter: 1,
    smelterT1: 1,
  };
  const coldOc: Record<string, OverclockLevel> = {};
  for (const m of FOUNDRY_MACHINES) {
    coldOc[m.id] = m.heatLoad < 0 ? 1.5 : m.powerMw > 0 ? 1 : 0.5;
  }

  return [
    {
      id: 'loadout_steel',
      name: 'Modo Acero',
      builtin: true,
      machineEnabled: { labBench: true, steelConverter: true, smelterT1: true },
      overclock: steelOc,
    },
    {
      id: 'loadout_science',
      name: 'Modo Ciencia',
      builtin: true,
      machineEnabled: { labBench: true, circuitFab: true, droneHub: true },
      overclock: scienceOc,
    },
    {
      id: 'loadout_cold',
      name: 'Modo Frío',
      builtin: true,
      machineEnabled: { coolingTower: true, cogenerator: true, vacuumRadiator: true },
      overclock: coldOc,
    },
  ];
}

export function createEmptyModuleInventory(): Record<ModuleId, number> {
  return {
    mod_speed: 0,
    mod_thermal: 0,
    mod_filter: 0,
    mod_telemetry: 0,
  };
}

export function createInitialFoundryState(): FoundrySerializedState {
  const resources = Object.fromEntries(FOUNDRY_RESOURCES.map((r) => [r.id, '0'])) as Record<
    ResourceId,
    string
  >;
  // Arranque limpio Minuto 0 (Unfolding): solo Hierro visible (4/500)
  resources.iron = '4';

  const machines: Record<string, number> = {};
  const machineEnabled: Record<string, boolean> = {};
  const overclock: Record<string, OverclockLevel> = {};
  for (const m of FOUNDRY_MACHINES) {
    machines[m.id] = 0;
    machineEnabled[m.id] = true;
    overclock[m.id] = 1;
  }

  return {
    resources,
    machines,
    machineEnabled,
    overclock,
    unlockedTechs: [],
    unlockedReforgeUpgrades: [],
    unlockedAchievements: [],
    completedChallenges: [],
    completedContracts: {},
    activeChallengeId: null,
    philosophy: 'standard',
    reforgeCount: 0,
    lifetimeDesignCores: 0,
    heliosPhase: 0,
    currentStage: 1,
    manualPresses: 0,
    manualVents: 0,
    manualPurges: 0,
    activePlaySeconds: 0,
    offlineSecondsTotal: 0,
    automationRules: DEFAULT_AUTOMATION_RULES.map((r) => ({ ...r })),
    earthTempBonusOffset: 0,
    orbitTempBonusOffset: 0,
    sawOptimalTemp: false,
    peakPowerMw: 12,
    peakRecyclePercent: 0,
    discoveredResources: ['iron'],
    tutorialStep: 1,
    tutorialSkipped: false,
    codexReadIds: [],
    bellowsRemainingSec: 0,
    bellowsUsedCount: 0,
    moduleInventory: createEmptyModuleInventory(),
    installedModules: {},
    loadouts: createBuiltinLoadouts(),
    activeLoadoutId: null,
    activeEvent: null,
    nextEventInSec: 180,
    eventSeed: 133742,
    overtimeBankSeconds: 0,
    overtimeSpeed: 1,
    orbitalPriority: 'balanced',
    highPerformanceMode: false,
  };
}

export function isValidFoundryState(raw: unknown): raw is FoundrySerializedState {
  if (!raw || typeof raw !== 'object') return false;
  const s = raw as Partial<FoundrySerializedState>;
  return (
    typeof s.resources === 'object' &&
    s.resources !== null &&
    typeof s.machines === 'object' &&
    s.machines !== null &&
    Array.isArray(s.unlockedTechs) &&
    Array.isArray(s.unlockedReforgeUpgrades) &&
    Array.isArray(s.unlockedAchievements) &&
    typeof s.currentStage === 'number' &&
    typeof s.activePlaySeconds === 'number' &&
    Array.isArray(s.discoveredResources) &&
    typeof s.philosophy === 'string'
  );
}
