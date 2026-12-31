import { create } from 'zustand';
import type {
  GameProgressSummary,
  GlobalSettingsSnapshot,
  NotificationPayload,
} from '../../core/contracts';
import {
  DEFAULT_GLOBAL_SETTINGS,
  createHubStorage,
  type HubMetaState,
  type HubStorage,
} from '../../core/persistence/hubStorage';
import { readBootPreferences, writeBootPreferences } from '../../core/persistence/bootPreferences';
import {
  NotificationQueue,
  type ActiveNotification,
} from '../../core/notifications/notificationQueue';
import { sharedAudio } from '../../core/audio/audioEngine';

export interface HubStoreState {
  hydrated: boolean;
  favorites: string[];
  recentlyPlayed: Array<{ gameId: string; lastPlayedAt: string }>;
  progressByGame: Record<string, GameProgressSummary>;
  seenUpdates: string[];
  settings: GlobalSettingsSnapshot;
  notifications: readonly ActiveNotification[];
  hydrate: () => Promise<void>;
  toggleFavorite: (gameId: string) => Promise<void>;
  recordRecentPlay: (gameId: string) => Promise<void>;
  updateGameProgress: (gameId: string, summary: GameProgressSummary) => Promise<void>;
  markUpdatesSeen: (ids: string[]) => Promise<void>;
  updateSettings: (patch: Partial<GlobalSettingsSnapshot>) => Promise<void>;
  pushNotification: (payload: NotificationPayload) => void;
  dismissNotification: (id: string) => void;
  exportHubMeta: () => string;
  resetHubData: () => Promise<void>;
}

const bootPrefs = readBootPreferences();
const initialSettings: GlobalSettingsSnapshot = {
  ...DEFAULT_GLOBAL_SETTINGS,
  reducedMotion: bootPrefs.reducedMotion,
  highContrast: bootPrefs.highContrast,
  notation: bootPrefs.notation,
};

const hubStorage: HubStorage = createHubStorage();
export const hubNotifications = new NotificationQueue(4);

function applyDocumentPrefs(settings: GlobalSettingsSnapshot): void {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.reducedMotion = String(settings.reducedMotion);
  document.documentElement.dataset.highContrast = String(settings.highContrast);
}

function buildPersistable(state: HubStoreState): HubMetaState {
  return {
    favorites: state.favorites,
    recentlyPlayed: state.recentlyPlayed,
    progressByGame: state.progressByGame,
    seenUpdates: state.seenUpdates,
    settings: state.settings,
  };
}

export const useHubStore = create<HubStoreState>((set, get) => {
  hubNotifications.subscribe((items) => {
    set({ notifications: items });
  });

  return {
    hydrated: false,
    favorites: [],
    recentlyPlayed: [],
    progressByGame: {},
    seenUpdates: [],
    settings: initialSettings,
    notifications: [],

    async hydrate() {
      try {
        const meta = await hubStorage.loadMeta();
        const mergedSettings: GlobalSettingsSnapshot = {
          ...initialSettings,
          ...meta.settings,
        };
        applyDocumentPrefs(mergedSettings);
        sharedAudio.updateSettings(mergedSettings);
        set({
          hydrated: true,
          favorites: meta.favorites,
          recentlyPlayed: meta.recentlyPlayed,
          progressByGame: meta.progressByGame,
          seenUpdates: meta.seenUpdates,
          settings: mergedSettings,
        });
      } catch {
        applyDocumentPrefs(initialSettings);
        set({ hydrated: true });
      }
    },

    async toggleFavorite(gameId: string) {
      const current = get().favorites;
      const exists = current.includes(gameId);
      const favorites = exists ? current.filter((id) => id !== gameId) : [...current, gameId];
      set({ favorites });
      await hubStorage.saveMeta(buildPersistable({ ...get(), favorites }));
    },

    async recordRecentPlay(gameId: string) {
      const now = new Date().toISOString();
      const filtered = get().recentlyPlayed.filter((item) => item.gameId !== gameId);
      const recentlyPlayed = [{ gameId, lastPlayedAt: now }, ...filtered].slice(0, 8);
      set({ recentlyPlayed });
      await hubStorage.saveMeta(buildPersistable({ ...get(), recentlyPlayed }));
    },

    async updateGameProgress(gameId: string, summary: GameProgressSummary) {
      const progressByGame = { ...get().progressByGame, [gameId]: summary };
      set({ progressByGame });
      await hubStorage.saveMeta(buildPersistable({ ...get(), progressByGame }));
    },

    async markUpdatesSeen(ids: string[]) {
      const next = [...new Set([...get().seenUpdates, ...ids])];
      set({ seenUpdates: next });
      await hubStorage.saveMeta(buildPersistable({ ...get(), seenUpdates: next }));
    },

    async updateSettings(patch: Partial<GlobalSettingsSnapshot>) {
      const settings: GlobalSettingsSnapshot = { ...get().settings, ...patch };
      applyDocumentPrefs(settings);
      sharedAudio.updateSettings(settings);
      writeBootPreferences({
        reducedMotion: settings.reducedMotion,
        highContrast: settings.highContrast,
        notation: settings.notation,
      });
      set({ settings });
      await hubStorage.saveMeta(buildPersistable({ ...get(), settings }));
    },

    pushNotification(payload: NotificationPayload) {
      const created = hubNotifications.push(payload);
      if (created.durationMs && created.durationMs > 0) {
        globalThis.setTimeout(() => {
          hubNotifications.dismiss(created.id);
        }, created.durationMs);
      }
    },

    dismissNotification(id: string) {
      hubNotifications.dismiss(id);
    },

    exportHubMeta() {
      return JSON.stringify(
        {
          exportedAt: new Date().toISOString(),
          dbName: 'inc_hub_meta_v1',
          data: buildPersistable(get()),
        },
        null,
        2,
      );
    },

    async resetHubData() {
      await hubStorage.clear();
      applyDocumentPrefs(DEFAULT_GLOBAL_SETTINGS);
      sharedAudio.updateSettings(DEFAULT_GLOBAL_SETTINGS);
      writeBootPreferences({
        reducedMotion: DEFAULT_GLOBAL_SETTINGS.reducedMotion,
        highContrast: DEFAULT_GLOBAL_SETTINGS.highContrast,
        notation: DEFAULT_GLOBAL_SETTINGS.notation,
      });
      set({
        favorites: [],
        recentlyPlayed: [],
        progressByGame: {},
        seenUpdates: [],
        settings: { ...DEFAULT_GLOBAL_SETTINGS },
      });
    },
  };
});
