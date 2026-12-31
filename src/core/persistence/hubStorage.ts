import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { GameProgressSummary, GlobalSettingsSnapshot } from '../contracts';

export const HUB_DB_NAME = 'inc_hub_meta_v1';

export const DEFAULT_GLOBAL_SETTINGS: GlobalSettingsSnapshot = {
  notation: 'standard',
  masterVolume: 0.7,
  sfxVolume: 0.8,
  ambientVolume: 0.4,
  muted: false,
  reducedMotion: false,
  highContrast: false,
  autosaveIntervalSeconds: 20,
  language: 'es',
};

export interface HubMetaState {
  favorites: string[];
  recentlyPlayed: Array<{ gameId: string; lastPlayedAt: string }>;
  progressByGame: Record<string, GameProgressSummary>;
  seenUpdates: string[];
  settings: GlobalSettingsSnapshot;
}

interface HubDBSchema extends DBSchema {
  kv: {
    key: string;
    value: HubMetaState;
  };
}

export const EMPTY_HUB_META: HubMetaState = {
  favorites: [],
  recentlyPlayed: [],
  progressByGame: {},
  seenUpdates: [],
  settings: DEFAULT_GLOBAL_SETTINGS,
};

export interface HubStorage {
  loadMeta(): Promise<HubMetaState>;
  saveMeta(meta: HubMetaState): Promise<void>;
  clear(): Promise<void>;
  close(): void;
}

export function createHubStorage(): HubStorage {
  let dbPromise: Promise<IDBPDatabase<HubDBSchema>> | null = null;

  const getDb = async (): Promise<IDBPDatabase<HubDBSchema>> => {
    if (!dbPromise) {
      dbPromise = openDB<HubDBSchema>(HUB_DB_NAME, 1, {
        upgrade(db) {
          if (!db.objectStoreNames.contains('kv')) {
            db.createObjectStore('kv');
          }
        },
      });
    }
    return dbPromise;
  };

  return {
    async loadMeta() {
      const db = await getDb();
      const raw = await db.get('kv', 'meta');
      if (!raw) {
        return {
          ...EMPTY_HUB_META,
          settings: { ...DEFAULT_GLOBAL_SETTINGS },
        };
      }
      return {
        favorites: Array.isArray(raw.favorites) ? raw.favorites : [],
        recentlyPlayed: Array.isArray(raw.recentlyPlayed) ? raw.recentlyPlayed : [],
        progressByGame:
          raw.progressByGame && typeof raw.progressByGame === 'object' ? raw.progressByGame : {},
        seenUpdates: Array.isArray(raw.seenUpdates) ? raw.seenUpdates : [],
        settings: {
          ...DEFAULT_GLOBAL_SETTINGS,
          ...(raw.settings ?? {}),
        },
      };
    },
    async saveMeta(meta: HubMetaState) {
      const db = await getDb();
      await db.put('kv', meta, 'meta');
    },
    async clear() {
      const db = await getDb();
      await db.clear('kv');
    },
    close() {
      if (dbPromise) {
        void dbPromise.then((db) => db.close());
        dbPromise = null;
      }
    },
  };
}
