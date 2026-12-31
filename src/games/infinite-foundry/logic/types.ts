import type { FoundryEventId } from '../data/events';
import type { ModuleId } from '../data/modules';
import type { ReforgePhilosophyId } from '../data/reforgeAndChallenges';
import type { ResourceId } from '../data/resources';

export type OverclockLevel = 0 | 0.5 | 1 | 1.5 | 2;
export type BuyQuantity = 1 | 10 | 'max';
export type ThermalZone = 'cold' | 'optimal' | 'warm' | 'overheated';
export type OrbitalPriority = 'balanced' | 'alloys' | 'circuits' | 'catalysts';
export type TutorialStep = 1 | 2 | 3 | 4 | 5 | 6 | 'done';
export type CrucibleMode = 'forge' | 'bellows' | 'pulse';
export type OvertimeSpeed = 1 | 2 | 3;

export interface AutomationRule {
  id: string;
  label: string;
  conditionLabel: string;
  actionLabel: string;
  description: string;
  techRequired?: string;
  enabled: boolean;
  thresholdValue: number;
  unit: '%' | '°C';
  min: number;
  max: number;
  kind: 'purge_slag' | 'vent_heat' | 'science_boost' | 'throttle_orbit';
}

export interface PlantLoadout {
  id: string;
  name: string;
  builtin?: boolean;
  machineEnabled: Record<string, boolean>;
  overclock: Record<string, OverclockLevel>;
}

export interface ActiveFoundryEvent {
  id: FoundryEventId;
  remainingSec: number;
  totalSec: number;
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
  // Campos v2.0 (Living Foundry)
  discoveredResources: ResourceId[];
  tutorialStep: TutorialStep;
  tutorialSkipped: boolean;
  codexReadIds: string[];
  bellowsRemainingSec: number;
  bellowsUsedCount: number;
  moduleInventory: Record<ModuleId, number>;
  installedModules: Record<string, ModuleId[]>;
  loadouts: PlantLoadout[];
  activeLoadoutId: string | null;
  activeEvent: ActiveFoundryEvent | null;
  nextEventInSec: number;
  eventSeed: number;
  overtimeBankSeconds: number;
  overtimeSpeed: OvertimeSpeed;
  orbitalPriority: OrbitalPriority;
  highPerformanceMode: boolean;
}

export type MachineStatus =
  | 'off'
  | 'idle'
  | 'ok'
  | 'partial_input'
  | 'no_input'
  | 'low_power'
  | 'overheated'
  | 'slag_clog'
  | 'orbital_cap';

export interface MachineDiagnostic {
  machineId: string;
  owned: number;
  enabled: boolean;
  overclock: OverclockLevel;
  efficiency: number; // 0..1.5+
  efficiencyPercent: number; // 0..100+
  status: MachineStatus;
  statusLabel: string;
  bottleneckResource?: ResourceId;
  deficitPerSec?: number;
}

export interface FlowContributor {
  machineId: string;
  name: string;
  count: number;
  rate: number;
}

export interface ResourceFlowDetail {
  id: ResourceId;
  gross: number;
  consumed: number;
  net: number;
  producers: FlowContributor[];
  consumers: FlowContributor[];
  timeToLimitSec: number | null;
  timeLimitKind: 'full' | 'empty' | null;
}

export interface ObjectiveStatus {
  tag: string;
  title: string;
  current: number;
  target: number;
  progressPct: number;
  rewardLabel: string;
  unit?: string;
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
  orbitalCargoSupplyTons: number;
  orbitalCargoDemandTons: number;
  orbitalCargoRatio: number;
  bellowsActive: boolean;
  bellowsMult: number;
  caps: Record<ResourceId, number | null>;
  netRates: Record<ResourceId, string>;
  grossRates: Record<ResourceId, string>;
  resourceBreakdown: Record<ResourceId, ResourceFlowDetail>;
  machineDiagnostics: Record<string, MachineDiagnostic>;
  totalMachinesOwned: number;
}

export interface OfflineSummaryReport {
  elapsedSeconds: number;
  wasClamped: boolean;
  overtimeBankAddedSec: number;
  gains: Array<{ id: ResourceId; amount: string }>;
}
