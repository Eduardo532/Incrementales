import type { ResourceId } from '../data/resources';
import type { ReforgePhilosophyId } from '../data/reforgeAndChallenges';

export type OverclockLevel = 0 | 0.5 | 1 | 1.5 | 2;
export type BuyQuantity = 1 | 10 | 25 | 'max';
export type ThermalZone = 'cold' | 'optimal' | 'warm' | 'overheated';

export interface AutomationRule {
  id: string;
  label: string;
  description: string;
  techRequired?: string;
  enabled: boolean;
  thresholdPercent: number;
  kind: 'purge_slag' | 'vent_heat' | 'science_boost' | 'throttle_orbit';
}

export interface FoundrySerializedState {
  resources: Record<ResourceId, string>;
  machines: Record<string, number>;
  machineEnabled: Record<string, boolean>;
  overclock: Record<string, OverclockLevel>;
  unlockedTechs: string[];
  unlockedReforgeUpgrades: string[];
  unlockedAchievements: string[];
  completedChallenges: string[];
  completedContracts: Record<string, number>;
  activeChallengeId: string | null;
  philosophy: ReforgePhilosophyId;
  reforgeCount: number;
  lifetimeDesignCores: number;
  heliosPhase: number;
  currentStage: number;
  manualPresses: number;
  manualVents: number;
  manualPurges: number;
  activePlaySeconds: number;
  offlineSecondsTotal: number;
  automationRules: AutomationRule[];
  earthTempBonusOffset: number;
  orbitTempBonusOffset: number;
  sawOptimalTemp: boolean;
  peakPowerMw: number;
  peakRecyclePercent: number;
}

export interface MachineDiagnostic {
  machineId: string;
  owned: number;
  enabled: boolean;
  overclock: OverclockLevel;
  efficiency: number; // 0..1+
  status: 'off' | 'idle' | 'ok' | 'no_input' | 'low_power' | 'overheated' | 'slag_clog' | 'capped';
  statusLabel: string;
}

export interface PlantEvaluation {
  powerSupplyMw: number;
  powerDemandMw: number;
  powerRatio: number;
  cogenBonusMw: number;
  earthHeatGen: number;
  earthCooling: number;
  earthTempC: number;
  earthThermalZone: ThermalZone;
  orbitHeatGen: number;
  orbitCooling: number;
  orbitTempC: number;
  orbitThermalZone: ThermalZone;
  slagPercent: number;
  slagClogFactor: number;
  recyclingEfficiencyPercent: number;
  globalOutputMultiplier: number;
  scienceMultiplier: number;
  caps: Record<ResourceId, number | null>;
  netRates: Record<ResourceId, string>;
  grossRates: Record<ResourceId, string>;
  machineDiagnostics: Record<string, MachineDiagnostic>;
  totalMachinesOwned: number;
}

export interface OfflineSummaryReport {
  elapsedSeconds: number;
  wasClamped: boolean;
  gains: Array<{ id: ResourceId; amount: string }>;
}
