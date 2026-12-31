import { describe, expect, it } from 'vitest';
import { FOUNDRY_CONTRACTS } from '../data/contracts';
import { REFORGE_UPGRADES } from '../data/reforgeAndChallenges';
import { FOUNDRY_TECH_TREE } from '../data/techTree';
import { createInitialFoundryState } from '../logic/initialState';
import {
  advanceHeliosPhase,
  buyMachine,
  buyReforgeUpgrade,
  buyTech,
  craftModule,
  deliverContract,
  equipModule,
  estimateReforgeGain,
  evaluatePlant,
  executeReforge,
  getCrucibleMode,
  setMachineOverclock,
  stepFoundry,
  triggerCrucibleAction,
} from '../logic/plantSolver';
import type { FoundrySerializedState } from '../logic/types';

interface BotProfile {
  name: string;
  simStepSec: number;
  useOverclock: boolean;
  useBellows: boolean;
  reforgeTargets: number[];
  maxPerMachine: number;
  efficiencySleepSec: number;
}

const PROFILES: Record<'optimizer' | 'average' | 'casual', BotProfile> = {
  optimizer: {
    name: 'Optimizador',
    simStepSec: 120,
    useOverclock: true,
    useBellows: true,
    reforgeTargets: [6, 12, 20],
    maxPerMachine: 32,
    efficiencySleepSec: 0,
  },
  average: {
    name: 'Promedio',
    simStepSec: 120,
    useOverclock: false,
    useBellows: true,
    reforgeTargets: [8, 15],
    maxPerMachine: 28,
    efficiencySleepSec: 40,
  },
  casual: {
    name: 'Casual',
    simStepSec: 120,
    useOverclock: false,
    useBellows: false,
    reforgeTargets: [10],
    maxPerMachine: 24,
    efficiencySleepSec: 120,
  },
};

function tryBuy(state: FoundrySerializedState, id: string): [FoundrySerializedState, boolean] {
  const before = state.machines[id] ?? 0;
  const next = buyMachine(state, id, 1);
  return [next, (next.machines[id] ?? 0) > before];
}

function runStrategicBot(profile: BotProfile, maxSeconds: number, overrideStepSec?: number) {
  let state = createInitialFoundryState();
  let t = 0;
  let lastStrategicAt = 0;
  let maxStrategicGapSec = 0;
  let strategicDecisions = 0;
  let reforgeDoneCount = 0;
  const stageTimes: Record<number, number> = { 1: 0 };
  const stepSec = overrideStepSec ?? profile.simStepSec;

  const buyOrder = [
    'mineExtractor',
    'coalKiln',
    'smelterT1',
    'labBench',
    'slagSilo',
    'steelConverter',
    'copperRefinery',
    'steamBoiler',
    'slagRecyclerT1',
    'coolingTower',
    'cogenerator',
    'siliconArc',
    'circuitFab',
    'turbineGrid',
    'catalystLab',
    'alloyForge',
    'closedLoopRecycler',
    'droneHub',
    'massElevator',
    'solarCollector',
    'vacuumRadiator',
    'orbitalSmelter',
    'plasmaChamber',
    'hyperCryo',
    'stellarForge',
  ];

  while (t < maxSeconds && state.heliosPhase < 5) {
    let anyActedThisTick = false;

    for (let burst = 0; burst < 6; burst += 1) {
      const ev = evaluatePlant(state);
      let acted = false;

      // 1. Proyecto Helios
      const prevH = state.heliosPhase;
      state = advanceHeliosPhase(state);
      if (state.heliosPhase > prevH) acted = true;

      // 2. Planos permanentes
      if (!acted) {
        for (const upg of REFORGE_UPGRADES) {
          const prevU = state.unlockedReforgeUpgrades.length;
          state = buyReforgeUpgrade(state, upg.id);
          if (state.unlockedReforgeUpgrades.length > prevU) {
            acted = true;
            break;
          }
        }
      }

      // 3. Reforja estratégica planificada
      const nextReforgeTarget = profile.reforgeTargets[reforgeDoneCount];
      if (
        !acted &&
        nextReforgeTarget !== undefined &&
        state.currentStage >= 3 &&
        state.heliosPhase === 0 &&
        estimateReforgeGain(state) >= nextReforgeTarget
      ) {
        state = executeReforge(state, 'gigaplant');
        reforgeDoneCount += 1;
        acted = true;
      }

      // 4. Tecnologías I+D
      if (!acted) {
        for (const tech of FOUNDRY_TECH_TREE) {
          const prevT = state.unlockedTechs.length;
          state = buyTech(state, tech.id);
          if (state.unlockedTechs.length > prevT) {
            acted = true;
            break;
          }
        }
      }

      // 5. Equilibrio reactivo de red eléctrica MW, temperatura, escoria y ascensor
      if (!acted && state.currentStage >= 2) {
        if (ev.powerRatio < 0.95) {
          const tryOrder =
            state.currentStage >= 5
              ? ['solarCollector', 'turbineGrid', 'steamBoiler']
              : state.currentStage >= 3
                ? ['turbineGrid', 'cogenerator', 'steamBoiler']
                : ['steamBoiler'];
          for (const pId of tryOrder) {
            const [next, ok] = tryBuy(state, pId);
            if (ok) {
              state = next;
              acted = true;
              break;
            }
          }
        }
        if (!acted && ev.earthTempC > 82) {
          const [next, ok] = tryBuy(state, 'coolingTower');
          if (ok) {
            state = next;
            acted = true;
          }
        }
        if (!acted && ev.orbitTempC > 82) {
          const [next, ok] = tryBuy(state, 'hyperCryo');
          if (ok) {
            state = next;
            acted = true;
          } else {
            const [n2, ok2] = tryBuy(state, 'vacuumRadiator');
            if (ok2) {
              state = n2;
              acted = true;
            }
          }
        }
        if (!acted && ev.slagPercent > 65) {
          const [next, ok] = tryBuy(state, 'closedLoopRecycler');
          if (ok) {
            state = next;
            acted = true;
          } else {
            const [n2, ok2] = tryBuy(state, 'slagRecyclerT1');
            if (ok2) {
              state = n2;
              acted = true;
            }
          }
        }
        if (!acted && state.currentStage >= 5 && ev.orbitalCargoRatio < 0.9) {
          const [next, ok] = tryBuy(state, 'massElevator');
          if (ok) {
            state = next;
            acted = true;
          }
        }
      }

      // 6. Módulos enchufables (E3+)
      if (
        !acted &&
        state.currentStage >= 3 &&
        Object.values(state.installedModules).flat().length < 4
      ) {
        const modId = state.currentStage >= 4 ? 'mod_telemetry' : 'mod_speed';
        if ((state.moduleInventory[modId] ?? 0) === 0) {
          const next = craftModule(state, modId);
          if (next !== state) {
            state = next;
            acted = true;
          }
        } else {
          const targetMachine =
            (state.machines.plasmaChamber ?? 0) > 0
              ? 'plasmaChamber'
              : (state.machines.labBench ?? 0) > 0
                ? 'labBench'
                : 'mineExtractor';
          const next = equipModule(state, targetMachine, modId);
          if (next !== state) {
            state = next;
            acted = true;
          }
        }
      }

      // 7. Construcción balanceada: prioriza la máquina con menor conteo
      if (!acted) {
        const candidates = buyOrder
          .filter((id) => (state.machines[id] ?? 0) < profile.maxPerMachine)
          .sort((a, b) => (state.machines[a] ?? 0) - (state.machines[b] ?? 0));
        for (const mId of candidates) {
          const [next, ok] = tryBuy(state, mId);
          if (ok) {
            state = next;
            acted = true;
            break;
          }
        }
      }

      // 8. Contratos
      if (!acted) {
        for (const ct of FOUNDRY_CONTRACTS) {
          if (ct.stage > state.currentStage) continue;
          const prevC = state.completedContracts[ct.id] ?? 0;
          state = deliverContract(state, ct.id);
          if ((state.completedContracts[ct.id] ?? 0) > prevC) {
            acted = true;
            break;
          }
        }
      }

      if (acted) {
        anyActedThisTick = true;
        strategicDecisions += 1;
      } else {
        break;
      }
    }

    const evPost = evaluatePlant(state);
    if (
      profile.useOverclock &&
      evPost.powerRatio >= 1 &&
      evPost.earthTempC < 72 &&
      (state.machines.smelterT1 ?? 0) >= 2 &&
      state.overclock.labBench !== 1.5
    ) {
      state = setMachineOverclock(state, 'labBench', 1.5);
    }

    if (anyActedThisTick) {
      maxStrategicGapSec = Math.max(maxStrategicGapSec, t - lastStrategicAt);
      lastStrategicAt = t;
    }

    // Forjar siempre hasta automatizar la cadena base (Extractor + Carbonera + Alto Horno)
    if (getCrucibleMode(state) === 'forge') {
      state = triggerCrucibleAction(state);
    } else if (profile.useBellows && state.bellowsRemainingSec <= 0) {
      state = triggerCrucibleAction(state);
    }

    const dt = Math.min(stepSec + profile.efficiencySleepSec, maxSeconds - t);
    state = stepFoundry(state, dt, { isActive: true });
    t += dt;

    if (!stageTimes[state.currentStage]) {
      stageTimes[state.currentStage] = t;
    }
  }

  return { state, elapsedSec: t, maxStrategicGapSec, strategicDecisions, stageTimes };
}

describe('Infinite Foundry v2.0 — simulación estratégica real con bots sobre stepFoundry()', () => {
  it('completa primeros 15 min (900 s) con aprendizaje ágil y Zona Óptima', () => {
    const res = runStrategicBot(PROFILES.optimizer, 900, 10);
    const ev = evaluatePlant(res.state);
    console.log(
      `[15m] machines=${ev.totalMachinesOwned} techs=${res.state.unlockedTechs.length} optTemp=${res.state.sawOptimalTemp} gap=${res.maxStrategicGapSec}s stage=${res.state.currentStage}`,
    );
    expect(ev.totalMachinesOwned).toBeGreaterThanOrEqual(4);
    expect(res.state.unlockedTechs.length).toBeGreaterThanOrEqual(2);
    expect(res.state.sawOptimalTemp).toBe(true);
    expect(res.maxStrategicGapSec).toBeLessThanOrEqual(300);
  });

  it('valida los 3 perfiles sobre stepFoundry() hasta Helios 5/5 (≥30 h reales)', () => {
    const maxCapSec = 140 * 3600;
    const opt = runStrategicBot(PROFILES.optimizer, maxCapSec);
    const avg = runStrategicBot(PROFILES.average, maxCapSec);
    const cas = runStrategicBot(PROFILES.casual, maxCapSec);

    console.log(
      `[BOT OPT] t=${(opt.elapsedSec / 3600).toFixed(2)}h stages=${JSON.stringify(opt.stageTimes)} techs=${opt.state.unlockedTechs.length} helios=${opt.state.heliosPhase}/5 reforge=${opt.state.reforgeCount} machines=${evaluatePlant(opt.state).totalMachinesOwned} sci=${Math.round(Number(opt.state.resources.science))} maxGap=${opt.maxStrategicGapSec}s`,
    );
    console.log(
      `[BOT AVG] t=${(avg.elapsedSec / 3600).toFixed(2)}h stages=${JSON.stringify(avg.stageTimes)} techs=${avg.state.unlockedTechs.length} helios=${avg.state.heliosPhase}/5 reforge=${avg.state.reforgeCount} machines=${evaluatePlant(avg.state).totalMachinesOwned} maxGap=${avg.maxStrategicGapSec}s`,
    );
    console.log(
      `[BOT CAS] t=${(cas.elapsedSec / 3600).toFixed(2)}h stages=${JSON.stringify(cas.stageTimes)} techs=${cas.state.unlockedTechs.length} helios=${cas.state.heliosPhase}/5 reforge=${cas.state.reforgeCount} machines=${evaluatePlant(cas.state).totalMachinesOwned} maxGap=${cas.maxStrategicGapSec}s`,
    );

    expect(Number.isFinite(Number(opt.state.resources.science))).toBe(true);
    expect(opt.state.heliosPhase).toBe(5);
    expect(avg.state.heliosPhase).toBe(5);
    expect(cas.state.heliosPhase).toBe(5);
    expect(opt.elapsedSec).toBeGreaterThanOrEqual(30 * 3600);
    expect(opt.elapsedSec).toBeLessThan(42 * 3600);
    expect(avg.elapsedSec).toBeGreaterThanOrEqual(34 * 3600);
    expect(avg.elapsedSec).toBeGreaterThan(opt.elapsedSec);
    expect(cas.elapsedSec).toBeGreaterThanOrEqual(45 * 3600);
    expect(cas.elapsedSec).toBeGreaterThan(avg.elapsedSec);
    expect(opt.maxStrategicGapSec).toBeLessThanOrEqual(900);
  }, 60_000);
});
