import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { SaveEnvelope } from '../contracts';
import {
  createSaveEnvelope,
  parseSaveImport,
  serializeSaveExport,
  verifySaveEnvelope,
} from './envelope';

export const MAX_BACKUP_SLOTS = 3;

interface GameSaveDBSchema extends DBSchema {
  meta: {
    key: string;
    value: {
      key: string;
      value: string | number;
    };
  };
  saves: {
    key: string;
    value: SaveEnvelope<unknown>;
  };
  backups: {
    key: string;
    value: SaveEnvelope<unknown>;
  };
}

export type MigrationFn = (payload: unknown) => unknown;

export interface GameStorageConfig<TPayload> {
  gameId: string;
  schemaVersion: number;
  appVersion: string;
  migrations?: Readonly<Record<number, MigrationFn>>;
  validate?: (payload: unknown) => payload is TPayload;
}

export type LoadSaveResult<TPayload> =
  | { status: 'empty' }
  | { status: 'ok'; envelope: SaveEnvelope<TPayload>; migratedFrom?: number }
  | {
      status: 'recovered';
      envelope: SaveEnvelope<TPayload>;
      backupKey: string;
      reason: string;
    }
  | { status: 'corrupted'; reason: string };

export interface GameStorage<TPayload> {
  readonly dbName: string;
  save(
    payload: TPayload,
    activePlaySeconds: number,
    slot?: string,
  ): Promise<SaveEnvelope<TPayload>>;
  load(slot?: string): Promise<LoadSaveResult<TPayload>>;
  listBackups(): Promise<Array<{ key: string; savedAt: string; schemaVersion: number }>>;
  exportSave(slot?: string): Promise<string | null>;
  importSave(jsonText: string, slot?: string): Promise<LoadSaveResult<TPayload>>;
  resetGameData(): Promise<void>;
  close(): void;
}

export function getGameDbName(gameId: string): string {
  return `inc_game_${gameId}`;
}

/**
 * Crea un almacén IndexedDB completamente independiente para un videojuego (`inc_game_<slug>`).
 * Incluye sobre con checksum, 3 backups rotativos, backups previos a migración y recuperación automática.
 */
export function createGameStorage<TPayload>(
  config: GameStorageConfig<TPayload>,
): GameStorage<TPayload> {
  const dbName = getGameDbName(config.gameId);
  let dbPromise: Promise<IDBPDatabase<GameSaveDBSchema>> | null = null;
  let activeOps = 0;
  let closeRequested = false;

  const getDb = async (): Promise<IDBPDatabase<GameSaveDBSchema>> => {
    closeRequested = false;
    if (!dbPromise) {
      dbPromise = openDB<GameSaveDBSchema>(dbName, 1, {
        upgrade(db) {
          if (!db.objectStoreNames.contains('meta')) {
            db.createObjectStore('meta', { keyPath: 'key' });
          }
          if (!db.objectStoreNames.contains('saves')) {
            db.createObjectStore('saves');
          }
          if (!db.objectStoreNames.contains('backups')) {
            db.createObjectStore('backups');
          }
        },
      });
    }
    return dbPromise;
  };

  const withDb = async <T>(fn: (db: IDBPDatabase<GameSaveDBSchema>) => Promise<T>): Promise<T> => {
    activeOps += 1;
    try {
      const db = await getDb();
      return await fn(db);
    } catch (err) {
      const isClosing =
        err instanceof Error &&
        (err.name === 'InvalidStateError' || err.message.includes('closing'));
      if (isClosing) {
        dbPromise = null;
        const freshDb = await getDb();
        return await fn(freshDb);
      }
      throw err;
    } finally {
      activeOps = Math.max(0, activeOps - 1);
      if (closeRequested && activeOps === 0 && dbPromise) {
        const closing = dbPromise;
        dbPromise = null;
        closeRequested = false;
        void closing.then((db) => db.close());
      }
    }
  };

  const applyMigrations = (
    envelope: SaveEnvelope<unknown>,
  ):
    | { ok: true; envelope: SaveEnvelope<TPayload>; migratedFrom?: number }
    | { ok: false; reason: string } => {
    if (envelope.schemaVersion > config.schemaVersion) {
      return {
        ok: false,
        reason: `El guardado pertenece a una versión futura del juego (v${envelope.schemaVersion} > v${config.schemaVersion}).`,
      };
    }

    let currentPayload: unknown = envelope.payload;
    let currentVersion = envelope.schemaVersion;
    const originalVersion = envelope.schemaVersion;

    while (currentVersion < config.schemaVersion) {
      const migrate = config.migrations?.[currentVersion];
      if (!migrate) {
        return {
          ok: false,
          reason: `Falta migrador desde schemaVersion v${currentVersion} hacia v${currentVersion + 1}.`,
        };
      }
      try {
        currentPayload = migrate(currentPayload);
        currentVersion += 1;
      } catch (err) {
        return {
          ok: false,
          reason: `Error al migrar desde v${currentVersion}: ${err instanceof Error ? err.message : String(err)}`,
        };
      }
    }

    if (config.validate && !config.validate(currentPayload)) {
      return { ok: false, reason: 'El payload resultante no pasó la validación de esquema.' };
    }

    const finalEnvelope =
      originalVersion !== currentVersion
        ? createSaveEnvelope<TPayload>({
            gameId: config.gameId,
            schemaVersion: config.schemaVersion,
            appVersion: config.appVersion,
            activePlaySeconds: envelope.activePlaySeconds,
            payload: currentPayload as TPayload,
            savedAt: envelope.savedAt,
          })
        : ({
            ...envelope,
            payload: currentPayload as TPayload,
          } as SaveEnvelope<TPayload>);

    return originalVersion !== currentVersion
      ? { ok: true, envelope: finalEnvelope, migratedFrom: originalVersion }
      : { ok: true, envelope: finalEnvelope };
  };

  const rotateBackup = async (
    db: IDBPDatabase<GameSaveDBSchema>,
    previous: SaveEnvelope<unknown>,
  ) => {
    const tx = db.transaction(['backups', 'meta'], 'readwrite');
    const b0 = await tx.objectStore('backups').get('backup-0');
    const b1 = await tx.objectStore('backups').get('backup-1');
    if (b1) await tx.objectStore('backups').put(b1, 'backup-2');
    if (b0) await tx.objectStore('backups').put(b0, 'backup-1');
    await tx.objectStore('backups').put(previous, 'backup-0');
    await tx.objectStore('meta').put({ key: 'lastBackupAt', value: previous.savedAt });
    await tx.done;
  };

  const tryLoadFromBackups = async (
    db: IDBPDatabase<GameSaveDBSchema>,
    primaryReason: string,
  ): Promise<LoadSaveResult<TPayload>> => {
    for (let i = 0; i < MAX_BACKUP_SLOTS; i += 1) {
      const backupKey = `backup-${i}`;
      const rawBackup = await db.get('backups', backupKey);
      if (!rawBackup) continue;
      const verified = verifySaveEnvelope<unknown>(rawBackup, config.gameId);
      if (!verified.ok) continue;
      const migrated = applyMigrations(verified.envelope);
      if (!migrated.ok) continue;
      return {
        status: 'recovered',
        envelope: migrated.envelope,
        backupKey,
        reason: primaryReason,
      };
    }
    return { status: 'corrupted', reason: primaryReason };
  };

  return {
    dbName,

    async save(payload: TPayload, activePlaySeconds: number, slot = 'auto') {
      return withDb(async (db) => {
        if (slot === 'auto') {
          const previous = await db.get('saves', 'auto');
          if (previous) {
            const checkPrev = verifySaveEnvelope<unknown>(previous, config.gameId);
            if (checkPrev.ok) {
              await rotateBackup(db, previous);
            }
          }
        }
        const envelope = createSaveEnvelope<TPayload>({
          gameId: config.gameId,
          schemaVersion: config.schemaVersion,
          appVersion: config.appVersion,
          activePlaySeconds,
          payload,
        });
        const tx = db.transaction(['saves', 'meta'], 'readwrite');
        await tx.objectStore('saves').put(envelope, slot);
        await tx.objectStore('meta').put({ key: 'schemaVersion', value: config.schemaVersion });
        await tx.objectStore('meta').put({ key: 'lastSavedAt', value: envelope.savedAt });
        await tx.done;
        return envelope;
      });
    },

    async load(slot = 'auto') {
      return withDb(async (db) => {
        const raw = await db.get('saves', slot);
        if (!raw) {
          return { status: 'empty' };
        }

        const verified = verifySaveEnvelope<unknown>(raw, config.gameId);
        if (!verified.ok) {
          return slot === 'auto'
            ? tryLoadFromBackups(db, verified.reason)
            : { status: 'corrupted', reason: verified.reason };
        }

        const needsMigration = verified.envelope.schemaVersion < config.schemaVersion;
        if (needsMigration) {
          await db.put(
            'backups',
            verified.envelope,
            `pre-migration-v${verified.envelope.schemaVersion}`,
          );
        }

        const migrated = applyMigrations(verified.envelope);
        if (!migrated.ok) {
          return slot === 'auto'
            ? tryLoadFromBackups(db, migrated.reason)
            : { status: 'corrupted', reason: migrated.reason };
        }

        if (migrated.migratedFrom !== undefined) {
          await db.put('saves', migrated.envelope, slot);
          await db.put('meta', { key: 'schemaVersion', value: config.schemaVersion });
          return {
            status: 'ok',
            envelope: migrated.envelope,
            migratedFrom: migrated.migratedFrom,
          };
        }

        return { status: 'ok', envelope: migrated.envelope };
      });
    },

    async listBackups() {
      return withDb(async (db) => {
        const keys = await db.getAllKeys('backups');
        const items: Array<{ key: string; savedAt: string; schemaVersion: number }> = [];
        for (const key of keys) {
          const val = await db.get('backups', key);
          if (val && typeof val.savedAt === 'string' && typeof val.schemaVersion === 'number') {
            items.push({
              key: String(key),
              savedAt: val.savedAt,
              schemaVersion: val.schemaVersion,
            });
          }
        }
        return items.sort((a, b) => b.savedAt.localeCompare(a.savedAt));
      });
    },

    async exportSave(slot = 'auto') {
      return withDb(async (db) => {
        const raw = await db.get('saves', slot);
        if (!raw) return null;
        return serializeSaveExport(raw);
      });
    },

    async importSave(jsonText: string, slot = 'auto') {
      const parsed = parseSaveImport<unknown>(jsonText, config.gameId);
      if (!parsed.ok) {
        return { status: 'corrupted', reason: parsed.reason };
      }
      const migrated = applyMigrations(parsed.envelope);
      if (!migrated.ok) {
        return { status: 'corrupted', reason: migrated.reason };
      }
      return withDb(async (db) => {
        const existing = await db.get('saves', slot);
        if (existing) {
          await rotateBackup(db, existing);
        }
        await db.put('saves', migrated.envelope, slot);
        await db.put('meta', { key: 'schemaVersion', value: config.schemaVersion });
        await db.put('meta', { key: 'lastSavedAt', value: migrated.envelope.savedAt });
        return migrated.migratedFrom !== undefined
          ? { status: 'ok', envelope: migrated.envelope, migratedFrom: migrated.migratedFrom }
          : { status: 'ok', envelope: migrated.envelope };
      });
    },

    async resetGameData() {
      return withDb(async (db) => {
        const tx = db.transaction(['meta', 'saves', 'backups'], 'readwrite');
        await tx.objectStore('meta').clear();
        await tx.objectStore('saves').clear();
        await tx.objectStore('backups').clear();
        await tx.done;
      });
    },

    close() {
      if (activeOps > 0) {
        closeRequested = true;
        return;
      }
      if (dbPromise) {
        const closing = dbPromise;
        dbPromise = null;
        closeRequested = false;
        void closing.then((db) => db.close());
      }
    },
  };
}
