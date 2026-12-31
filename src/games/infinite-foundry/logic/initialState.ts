import { FOUNDRY_RESOURCES, type ResourceId } from '../data/resources';
import { FOUNDRY_MACHINES } from '../data/machines';
import type { AutomationRule, FoundrySerializedState, OverclockLevel } from './types';

export const DEFAULT_AUTOMATION_RULES: AutomationRule[] = [
  {
    id: 'rule_purge_slag',
    label: 'Purgar escoria excedente',
    description: 'Cuando la escoria supera el umbral, reduce 25% del exceso usando mano robótica.',
    techRequired: 'auto_basic_rules',
    enabled: false,
    thresholdPercent: 65,
    kind: 'purge_slag',
  },
  {
    id: 'rule_vent_heat',
    label: 'Alivio termostático automático',
    description:
      'Cuando la temperatura terrestre excede el umbral, activa válvulas de alivio térmico.',
    techRequired: 'auto_smart_purge',
    enabled: false,
    thresholdPercent: 80,
    kind: 'vent_heat',
  },
  {
    id: 'rule_science_boost',
    label: 'Desviar excedente a I+D',
    description: 'Cuando el hierro supera el umbral del almacén, convierte excedente en Ciencia.',
    techRequired: 'auto_basic_rules',
    enabled: false,
    thresholdPercent: 80,
    kind: 'science_boost',
  },
  {
    id: 'rule_throttle_orbit',
    label: 'Modulación orbital automática',
    description:
      'Limita el estrés térmico orbital cuando la temperatura del anillo supera el umbral.',
    techRequired: 'auto_orb_sync',
    enabled: false,
    thresholdPercent: 82,
    kind: 'throttle_orbit',
  },
];

export function createInitialFoundryState(): FoundrySerializedState {
  const resources = Object.fromEntries(FOUNDRY_RESOURCES.map((r) => [r.id, '0'])) as Record<
    ResourceId,
    string
  >;
  // Recursos mínimos de arranque para decisión inmediata en <1 min
  resources.ore = '12';
  resources.fuel = '10';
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
    philosophy: 'gigaplant',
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
    peakPowerMw: 10,
    peakRecyclePercent: 0,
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
    typeof s.activePlaySeconds === 'number'
  );
}
