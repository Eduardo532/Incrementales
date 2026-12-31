export type GameStatus = 'available' | 'in_development' | 'planned' | 'maintenance';

export type GameGenre =
  | 'incremental'
  | 'roguelite'
  | 'organization'
  | 'logistics'
  | 'strategy'
  | 'crafting'
  | 'puzzle'
  | 'simulation'
  | 'automation';

export type NumberNotation = 'standard' | 'scientific' | 'engineering';

export type CoreSystemKey =
  | 'contracts'
  | 'math'
  | 'time'
  | 'resources'
  | 'incremental'
  | 'progression'
  | 'roguelite'
  | 'inventory'
  | 'events'
  | 'persistence'
  | 'achievements'
  | 'stats'
  | 'audio'
  | 'settings'
  | 'notifications'
  | 'i18n'
  | 'debug';

export interface GameProgressSummary {
  completionPercent: number;
  stageLabel: string;
  activePlaySeconds: number;
  achievementsUnlocked: number;
  achievementsTotal: number;
  lastPlayedAt: string | null;
}

export interface GameStagePreview {
  stage: string;
  activeHours: number;
  summary: string;
}

export interface GameManifest {
  id: string;
  number: string;
  title: string;
  tagline: string;
  description: string;
  genres: GameGenre[];
  status: GameStatus;
  version: string;
  saveSchemaVersion: number;
  featured?: boolean;
  hasUpdateBadge?: string;
  accentColor: string;
  secondaryColor?: string;
  bgColor?: string;
  estimatedHours: {
    activeMin: number;
    activeTargetMax: number;
    passiveNote?: string;
  };
  gddPath: string;
  coreSystems: CoreSystemKey[];
  keyMechanics: string[];
  stagesPreview?: GameStagePreview[];
  maintenanceReason?: string;
  loadModule?: () => Promise<{ default: GameModule }>;
}

export interface GlobalSettingsSnapshot {
  notation: NumberNotation;
  masterVolume: number;
  sfxVolume: number;
  ambientVolume: number;
  muted: boolean;
  reducedMotion: boolean;
  highContrast: boolean;
  autosaveIntervalSeconds: number;
  language: 'es';
}

export interface NotificationPayload {
  title: string;
  body?: string;
  tone?: 'info' | 'success' | 'warning' | 'error';
  durationMs?: number;
}

export interface HubBridge {
  reportProgress(summary: GameProgressSummary): void;
  notify(payload: NotificationPayload): void;
  requestReturnToHub(): void;
  getGlobalSettings(): GlobalSettingsSnapshot;
  subscribeGlobalSettings(listener: (snapshot: GlobalSettingsSnapshot) => void): () => void;
}

export interface GameComponentProps {
  bridge: HubBridge;
}

export interface GameModule {
  id: string;
  RootComponent: (props: GameComponentProps) => unknown;
  readProgressSummary(): Promise<GameProgressSummary | null>;
  flushSave(): Promise<void>;
  setPaused(paused: boolean): void;
  dispose(): void;
}

export interface SaveEnvelope<TPayload> {
  formatVersion: 1;
  gameId: string;
  schemaVersion: number;
  appVersion: string;
  savedAt: string;
  activePlaySeconds: number;
  checksum: string;
  payload: TPayload;
}

export interface GameChangelogEntry {
  id: string;
  version: string;
  date: string;
  title: string;
  summary: string;
  gameId?: string;
}
