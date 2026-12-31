import { openDB } from 'idb';
import { beforeEach, describe, expect, it } from 'vitest';
import { createGameStorage, getGameDbName } from '../persistence/gameStorage';
import { createHubStorage } from '../persistence/hubStorage';

interface SaveV1 {
  coins: number;
}
interface SaveV2 {
  coins: number;
  stage: string;
}

describe('Persistencia independiente IndexedDB', () => {
  const storageA = createGameStorage<SaveV2>({
    gameId: 'test-game-a',
    schemaVersion: 2,
    appVersion: '0.1.0',
    migrations: {
      1: (raw) => {
        const old = raw as SaveV1;
        return { coins: old.coins, stage: 'migrated-from-v1' };
      },
    },
    validate: (raw): raw is SaveV2 =>
      typeof raw === 'object' &&
      raw !== null &&
      typeof (raw as SaveV2).coins === 'number' &&
      typeof (raw as SaveV2).stage === 'string',
  });

  const storageB = createGameStorage<SaveV2>({
    gameId: 'test-game-b',
    schemaVersion: 2,
    appVersion: '0.1.0',
  });

  beforeEach(async () => {
    await storageA.resetGameData();
    await storageB.resetGameData();
  });

  it('guarda, rota 3 backups y recupera automáticamente ante corrupción de auto', async () => {
    await storageA.save({ coins: 10, stage: 's1' }, 10);
    await storageA.save({ coins: 20, stage: 's2' }, 20);
    await storageA.save({ coins: 30, stage: 's3' }, 30);
    await storageA.save({ coins: 40, stage: 's4' }, 40);

    const backups = await storageA.listBackups();
    expect(backups.length).toBeGreaterThanOrEqual(3);

    // Corromper deliberadamente la entrada "auto" del Juego A
    const db = await openDB(getGameDbName('test-game-a'), 1);
    const corrupted = await db.get('saves', 'auto');
    corrupted.payload.coins = 999999; // rompe checksum
    await db.put('saves', corrupted, 'auto');
    db.close();

    const loaded = await storageA.load();
    expect(loaded.status).toBe('recovered');
    if (loaded.status === 'recovered') {
      expect(loaded.envelope.payload.coins).toBe(30);
      expect(loaded.backupKey).toBe('backup-0');
    }
  });

  it('migra v1 -> v2 creando backup pre-migration-v1', async () => {
    const v1Storage = createGameStorage<SaveV1>({
      gameId: 'test-game-a',
      schemaVersion: 1,
      appVersion: '0.0.1',
    });
    await v1Storage.save({ coins: 77 }, 300);
    v1Storage.close();

    const migrated = await storageA.load();
    expect(migrated.status).toBe('ok');
    if (migrated.status === 'ok') {
      expect(migrated.migratedFrom).toBe(1);
      expect(migrated.envelope.payload).toEqual({ coins: 77, stage: 'migrated-from-v1' });
    }
    const backups = await storageA.listBackups();
    expect(backups.some((b) => b.key === 'pre-migration-v1')).toBe(true);
  });

  it('rechaza importación cruzada y aísla completamente A, B y el HUB', async () => {
    const hub = createHubStorage();
    await hub.saveMeta({
      favorites: ['infinite-foundry'],
      recentlyPlayed: [],
      progressByGame: {},
      seenUpdates: [],
      settings: {
        notation: 'standard',
        masterVolume: 0.7,
        sfxVolume: 0.8,
        ambientVolume: 0.4,
        muted: false,
        reducedMotion: false,
        highContrast: false,
        autosaveIntervalSeconds: 20,
        language: 'es',
      },
    });

    await storageA.save({ coins: 123, stage: 'alpha' }, 60);
    await storageB.save({ coins: 456, stage: 'beta' }, 120);

    const exportB = await storageB.exportSave();
    expect(exportB).not.toBeNull();
    const crossImport = await storageA.importSave(exportB!);
    expect(crossImport.status).toBe('corrupted');

    // Borrar por completo el Juego A no afecta al Juego B ni al HUB
    await storageA.resetGameData();
    const loadA = await storageA.load();
    const loadB = await storageB.load();
    const hubMeta = await hub.loadMeta();

    expect(loadA.status).toBe('empty');
    expect(loadB.status).toBe('ok');
    if (loadB.status === 'ok') {
      expect(loadB.envelope.payload.coins).toBe(456);
    }
    expect(hubMeta.favorites).toEqual(['infinite-foundry']);
    hub.close();
  });
});
