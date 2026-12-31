import { BigNum } from '../../../core/math/bigNum';
import { createGameStorage } from '../../../core/persistence/gameStorage';
import type { ModuleId } from '../data/modules';
import { FOUNDRY_RESOURCES, type ResourceId } from '../data/resources';
import {
  DEFAULT_AUTOMATION_RULES,
  createBuiltinLoadouts,
  createEmptyModuleInventory,
  createInitialFoundryState,
  isValidFoundryState,
} from './../logic/initialState';
import type { AutomationRule, FoundrySerializedState, OverclockLevel } from '../logic/types';

export const FOUNDRY_GAME_ID = 'infinite-foundry';
export const FOUNDRY_SCHEMA_VERSION = 2;
export const FOUNDRY_APP_VERSION = '2.0.0';

function addBn(a: string | undefined, b: string | undefined): string {
  return BigNum.from(a ?? '0')
    .add(BigNum.from(b ?? '0'))
    .toCanonicalString();
}

/**
 * Migración segura schemaVersion 1 -> 2 (Living Foundry).
 * Fusiona `plates -> steel`, `polymers -> catalysts`, `orbitalMatter -> alloys`,
 * `platePress -> steelConverter`, `polymerReactor -> catalystLab`,
 * y normaliza filosofía neutral `standard` si `reforgeCount === 0`.
 */
export function migrateFoundryV1ToV2(raw: unknown): FoundrySerializedState {
  const base = createInitialFoundryState();
  if (!raw || typeof raw !== 'object') return base;
  const old = raw as Record<string, unknown>;
  const oldRes = (old.resources ?? {}) as Record<string, string | undefined>;
  const oldMachines = (old.machines ?? {}) as Record<string, number | undefined>;
  const oldEnabled = (old.machineEnabled ?? {}) as Record<string, boolean | undefined>;
  const oldOc = (old.overclock ?? {}) as Record<string, OverclockLevel | undefined>;
  const oldTechs = Array.isArray(old.unlockedTechs) ? (old.unlockedTechs as string[]) : [];
  const oldRules = Array.isArray(old.automationRules)
    ? (old.automationRules as Array<Record<string, unknown>>)
    : [];

  const resources = { ...base.resources };
  for (const r of FOUNDRY_RESOURCES) {
    resources[r.id] = oldRes[r.id] ?? '0';
  }
  // Fusión de recursos puente v1 -> v2
  resources.steel = addBn(resources.steel, oldRes.plates);
  resources.catalysts = addBn(resources.catalysts, oldRes.polymers);
  resources.alloys = addBn(resources.alloys, oldRes.orbitalMatter);

  const machines = { ...base.machines };
  const machineEnabled = { ...base.machineEnabled };
  const overclock = { ...base.overclock };
  for (const key of Object.keys(machines)) {
    if (typeof oldMachines[key] === 'number') machines[key] = oldMachines[key]!;
    if (typeof oldEnabled[key] === 'boolean') machineEnabled[key] = oldEnabled[key]!;
    if (typeof oldOc[key] === 'number') overclock[key] = oldOc[key]!;
  }
  if (typeof oldMachines.platePress === 'number' && oldMachines.platePress > 0) {
    machines.steelConverter = (machines.steelConverter ?? 0) + oldMachines.platePress;
  }
  if (typeof oldMachines.polymerReactor === 'number' && oldMachines.polymerReactor > 0) {
    machines.catalystLab = (machines.catalystLab ?? 0) + oldMachines.polymerReactor;
  }

  const techMap: Record<string, string> = {
    met_heavy_plates: 'met_heavy_rolling',
    met_polymer_chem: 'met_chemical_reagents',
  };
  const unlockedTechs = Array.from(new Set(oldTechs.map((t) => techMap[t] ?? t)));

  const automationRules: AutomationRule[] = DEFAULT_AUTOMATION_RULES.map((def) => {
    const prev = oldRules.find((r) => r.id === def.id);
    if (!prev) return { ...def };
    const rawThreshold =
      typeof prev.thresholdValue === 'number'
        ? prev.thresholdValue
        : typeof prev.thresholdPercent === 'number'
          ? prev.thresholdPercent
          : def.thresholdValue;
    return {
      ...def,
      enabled: Boolean(prev.enabled),
      thresholdValue: Math.max(def.min, Math.min(def.max, Math.round(rawThreshold))),
    };
  });

  const reforgeCount = typeof old.reforgeCount === 'number' ? old.reforgeCount : 0;
  const currentStage = typeof old.currentStage === 'number' ? old.currentStage : 1;
  const oldPhil = typeof old.philosophy === 'string' ? old.philosophy : 'standard';
  const philosophy =
    reforgeCount === 0
      ? 'standard'
      : oldPhil === 'gigaplant' || oldPhil === 'green_circuit' || oldPhil === 'compact_swarm'
        ? oldPhil
        : 'standard';

  const discovered = new Set<ResourceId>(['iron']);
  for (const r of FOUNDRY_RESOURCES) {
    if (r.isMeta) {
      if (currentStage >= 2 || reforgeCount > 0) discovered.add(r.id);
      continue;
    }
    if (r.stage <= currentStage || BigNum.from(resources[r.id] ?? '0').gt(0)) {
      discovered.add(r.id);
    }
  }

  return {
    ...base,
    resources,
    machines,
    machineEnabled,
    overclock,
    unlockedTechs,
    unlockedReforgeUpgrades: Array.isArray(old.unlockedReforgeUpgrades)
      ? (old.unlockedReforgeUpgrades as string[])
      : [],
    unlockedAchievements: Array.isArray(old.unlockedAchievements)
      ? (old.unlockedAchievements as string[])
      : [],
    completedChallenges: Array.isArray(old.completedChallenges)
      ? (old.completedChallenges as string[])
      : [],
    completedContracts:
      old.completedContracts && typeof old.completedContracts === 'object'
        ? (old.completedContracts as Record<string, number>)
        : {},
    activeChallengeId: typeof old.activeChallengeId === 'string' ? old.activeChallengeId : null,
    philosophy,
    reforgeCount,
    lifetimeDesignCores: typeof old.lifetimeDesignCores === 'number' ? old.lifetimeDesignCores : 0,
    heliosPhase: typeof old.heliosPhase === 'number' ? old.heliosPhase : 0,
    currentStage,
    manualPresses: typeof old.manualPresses === 'number' ? old.manualPresses : 0,
    manualVents: typeof old.manualVents === 'number' ? old.manualVents : 0,
    manualPurges: typeof old.manualPurges === 'number' ? old.manualPurges : 0,
    activePlaySeconds: typeof old.activePlaySeconds === 'number' ? old.activePlaySeconds : 0,
    offlineSecondsTotal: typeof old.offlineSecondsTotal === 'number' ? old.offlineSecondsTotal : 0,
    automationRules,
    earthTempBonusOffset:
      typeof old.earthTempBonusOffset === 'number' ? old.earthTempBonusOffset : 0,
    orbitTempBonusOffset:
      typeof old.orbitTempBonusOffset === 'number' ? old.orbitTempBonusOffset : 0,
    sawOptimalTemp: Boolean(old.sawOptimalTemp),
    peakPowerMw: typeof old.peakPowerMw === 'number' ? old.peakPowerMw : 12,
    peakRecyclePercent: typeof old.peakRecyclePercent === 'number' ? old.peakRecyclePercent : 0,
    discoveredResources: Array.from(discovered),
    tutorialStep: currentStage >= 2 || unlockedTechs.length > 0 ? 'done' : 1,
    tutorialSkipped: false,
    codexReadIds: [],
    bellowsRemainingSec: 0,
    bellowsUsedCount: 0,
    moduleInventory: createEmptyModuleInventory() as Record<ModuleId, number>,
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

export function createFoundryStorage() {
  return createGameStorage<FoundrySerializedState>({
    gameId: FOUNDRY_GAME_ID,
    schemaVersion: FOUNDRY_SCHEMA_VERSION,
    appVersion: FOUNDRY_APP_VERSION,
    migrations: {
      1: migrateFoundryV1ToV2,
    },
    validate: isValidFoundryState,
  });
}
