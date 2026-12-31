import { openDB } from 'idb';
import { describe, expect, it } from 'vitest';
import { createGameStorage, getGameDbName } from '../../../core/persistence/gameStorage';
import { createHubStorage } from '../../../core/persistence/hubStorage';
import { createInitialFoundryState } from '../logic/initialState';
import { buyMachine, manualPress } from '../logic/plantSolver';
import { FOUNDRY_GAME_ID, createFoundryStorage } from '../persistence/storage';

describe('Infinite Foundry — aislamiento y recuperación de persistencia', () => {
  it('no afecta al HUB ni a otro juego al corromper o borrar su base inc_game_infinite-foundry', async () => {
    const hub = createHubStorage();
    await hub.saveMeta({
      favorites: ['void-corporation'],
      recentlyPlayed: [{ gameId: FOUNDRY_GAME_ID, lastPlayedAt: new Date().toISOString() }],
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

    const other = createGameStorage<{ score: number }>({
      gameId: 'other-synthetic-game',
      schemaVersion: 1,
      appVersion: '1.0.0',
    });
    await other.save({ score: 999 }, 50);

    const foundry = createFoundryStorage();
    let s = createInitialFoundryState();
    s = manualPress(s, 'ore');
    s.resources.iron = '100';
    s = buyMachine(s, 'mineExtractor', 1);
    s = buyMachine(s, 'mineExtractor', 1);
    await foundry.save(s, 15);
    s.resources.iron = '250';
    await foundry.save(s, 30);

    // Corromper "auto" en Infinite Foundry
    const db = await openDB(getGameDbName(FOUNDRY_GAME_ID), 1);
    const bad = await db.get('saves', 'auto');
    bad.payload.resources.iron = '999999';
    await db.put('saves', bad, 'auto');
    db.close();

    const recovered = await foundry.load();
    expect(recovered.status).toBe('recovered');
    if (recovered.status === 'recovered') {
      expect(recovered.envelope.payload.machines.mineExtractor).toBe(2);
    }

    await foundry.resetGameData();
    expect((await foundry.load()).status).toBe('empty');

    const otherLoad = await other.load();
    expect(otherLoad.status).toBe('ok');
    if (otherLoad.status === 'ok') {
      expect(otherLoad.envelope.payload.score).toBe(999);
    }
    expect((await hub.loadMeta()).favorites).toEqual(['void-corporation']);

    foundry.close();
    other.close();
    hub.close();
  });
});
