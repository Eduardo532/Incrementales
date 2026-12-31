import { openDB } from 'idb';
import { describe, expect, it } from 'vitest';
import { createSaveEnvelope } from '../../../core/persistence/envelope';
import { createGameStorage, getGameDbName } from '../../../core/persistence/gameStorage';
import { createHubStorage } from '../../../core/persistence/hubStorage';
import { createInitialFoundryState } from '../logic/initialState';
import { buyMachine, triggerCrucibleAction } from '../logic/plantSolver';
import { FOUNDRY_GAME_ID, createFoundryStorage } from '../persistence/storage';

describe('Infinite Foundry v2.0 — aislamiento, recuperación y migración v1->v2', () => {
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
    s = triggerCrucibleAction(s);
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

  it('migra un guardado real schemaVersion 1 a v2 conservando backup pre-migration-v1', async () => {
    const legacyPayload = {
      resources: {
        ore: '25',
        fuel: '15',
        iron: '60',
        slag: '5',
        science: '200',
        steel: '100',
        copper: '40',
        plates: '50',
        silicon: '10',
        circuits: '5',
        polymers: '30',
        catalysts: '12',
        alloys: '20',
        orbitalMatter: '80',
        microconductors: '0',
        plasma: '0',
        stellarCore: '0',
        designCores: '0',
      },
      machines: {
        mineExtractor: 3,
        steelConverter: 2,
        platePress: 1,
        polymerReactor: 2,
      },
      machineEnabled: { mineExtractor: true },
      overclock: { mineExtractor: 1 },
      unlockedTechs: ['met_heavy_plates', 'met_polymer_chem'],
      unlockedReforgeUpgrades: [],
      unlockedAchievements: ['ach_first_press'],
      completedChallenges: [],
      completedContracts: {},
      activeChallengeId: null,
      philosophy: 'gigaplant',
      reforgeCount: 0,
      lifetimeDesignCores: 0,
      heliosPhase: 0,
      currentStage: 4,
      manualPresses: 12,
      manualVents: 0,
      manualPurges: 0,
      activePlaySeconds: 1800,
      offlineSecondsTotal: 0,
      automationRules: [
        { id: 'rule_vent_heat', enabled: true, thresholdPercent: 80, kind: 'vent_heat' },
      ],
      earthTempBonusOffset: 0,
      orbitTempBonusOffset: 0,
      sawOptimalTemp: true,
      peakPowerMw: 30,
      peakRecyclePercent: 0,
    };

    const legacyEnv = createSaveEnvelope({
      gameId: FOUNDRY_GAME_ID,
      schemaVersion: 1,
      appVersion: '1.1.0',
      activePlaySeconds: 1800,
      payload: legacyPayload,
    });

    const db = await openDB(getGameDbName(FOUNDRY_GAME_ID), 1, {
      upgrade(upgraded) {
        if (!upgraded.objectStoreNames.contains('meta'))
          upgraded.createObjectStore('meta', { keyPath: 'key' });
        if (!upgraded.objectStoreNames.contains('saves')) upgraded.createObjectStore('saves');
        if (!upgraded.objectStoreNames.contains('backups')) upgraded.createObjectStore('backups');
      },
    });
    await db.put('saves', legacyEnv, 'auto');
    db.close();

    const foundry = createFoundryStorage();
    const res = await foundry.load();
    expect(res.status).toBe('ok');
    if (res.status === 'ok') {
      expect(res.migratedFrom).toBe(1);
      const p = res.envelope.payload;
      // Recursos fusionados: steel(100+50), catalysts(12+30), alloys(20+80)
      expect(Number(p.resources.steel)).toBe(150);
      expect(Number(p.resources.catalysts)).toBe(42);
      expect(Number(p.resources.alloys)).toBe(100);
      // Máquinas fusionadas
      expect(p.machines.steelConverter).toBe(3);
      expect(p.machines.catalystLab).toBe(2);
      // Techs mapeadas
      expect(p.unlockedTechs).toContain('met_heavy_rolling');
      expect(p.unlockedTechs).toContain('met_chemical_reagents');
      // Filosofía inicial reseteada a neutral 'standard' cuando reforgeCount === 0
      expect(p.philosophy).toBe('standard');
      // Regla térmica migrada a °C
      const vent = p.automationRules.find((r) => r.id === 'rule_vent_heat')!;
      expect(vent.enabled).toBe(true);
      expect(vent.unit).toBe('°C');
      expect(vent.thresholdValue).toBe(80);
    }

    const backups = await foundry.listBackups();
    expect(backups.some((b) => b.key === 'pre-migration-v1')).toBe(true);

    await foundry.resetGameData();
    foundry.close();
  });
});
