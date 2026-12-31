import { createStore } from 'zustand/vanilla';
import type { GameProgressSummary, HubBridge } from '../../../core/contracts';
import { createGameLoop, type GameLoopController } from '../../../core/time/gameLoop';
import { computeOfflineElapsed } from '../../../core/time/offline';
import { foundryAudio } from '../audio/foundryAudio';
import type { ModuleId } from '../data/modules';
import { FOUNDRY_ACHIEVEMENTS, type ReforgePhilosophyId } from '../data/reforgeAndChallenges';
import { STAGE_NAMES } from '../data/resources';
import { createInitialFoundryState } from '../logic/initialState';
import {
  MAX_OFFLINE_SECONDS,
  abandonChallenge,
  advanceHeliosPhase,
  applyLoadout,
  buyMachine,
  buyReforgeUpgrade,
  buyTech,
  computeCompletionPercent,
  craftModule,
  deliverContract,
  equipModule,
  evaluatePlant,
  executeReforge,
  getCrucibleMode,
  manualPurgeSlag,
  manualVentHeat,
  saveCurrentAsLoadout,
  setMachineOverclock,
  setOrbitalPriority,
  setOvertimeSpeed,
  simulateOfflineProgress,
  startChallenge,
  stepFoundry,
  toggleAutomationRule,
  toggleMachineEnabled,
  triggerCrucibleAction,
  unequipModule,
  updateAutomationRuleThreshold,
} from '../logic/plantSolver';
import type {
  BuyQuantity,
  FoundrySerializedState,
  OfflineSummaryReport,
  OrbitalPriority,
  OverclockLevel,
  OvertimeSpeed,
  PlantEvaluation,
} from '../logic/types';
import { createFoundryStorage } from '../persistence/storage';

export interface FoundryStoreSnapshot {
  hydrated: boolean;
  gameState: FoundrySerializedState;
  evaluation: PlantEvaluation;
  buyQty: BuyQuantity;
  offlineReport: OfflineSummaryReport | null;
  recoveryNotice: string | null;
  migrationNotice: string | null;
  lastSavedAt: string | null;
  saveError: string | null;
  ambientEnabled: boolean;
  hydrate: () => Promise<void>;
  setBuyQty: (qty: BuyQuantity) => void;
  dismissOfflineReport: () => void;
  dismissRecoveryNotice: () => void;
  dismissMigrationNotice: () => void;
  triggerCrucible: () => void;
  ventHeat: () => void;
  purgeSlag: () => void;
  purchaseMachine: (id: string) => void;
  setOverclock: (id: string, level: OverclockLevel) => void;
  toggleMachine: (id: string) => void;
  craftMod: (id: ModuleId) => void;
  equipMod: (machineId: string, modId: ModuleId) => void;
  unequipMod: (machineId: string, slotIndex: number) => void;
  useLoadout: (id: string) => void;
  saveLoadout: (name: string) => void;
  changeOvertimeSpeed: (speed: OvertimeSpeed) => void;
  changeOrbitalPriority: (priority: OrbitalPriority) => void;
  researchTech: (id: string) => void;
  completeContract: (id: string) => void;
  toggleRule: (id: string) => void;
  setRuleThreshold: (id: string, threshold: number) => void;
  reforge: (philosophy: ReforgePhilosophyId) => void;
  purchaseReforgeUpgrade: (id: string) => void;
  beginChallenge: (id: string) => void;
  quitChallenge: () => void;
  buildHeliosPhase: () => void;
  skipTutorial: () => void;
  restartTutorial: () => void;
  markCodexRead: (id: string) => void;
  toggleHighPerformance: () => void;
  setAmbientEnabled: (enabled: boolean) => void;
  exportSaveText: () => Promise<string | null>;
  importSaveText: (jsonText: string) => Promise<{ ok: boolean; message: string }>;
  resetRun: () => Promise<void>;
  flushSave: () => Promise<void>;
  setPaused: (paused: boolean) => void;
  dispose: () => void;
}

export function buildProgressSummary(state: FoundrySerializedState): GameProgressSummary {
  return {
    completionPercent: computeCompletionPercent(state),
    stageLabel: STAGE_NAMES[state.currentStage] ?? `Etapa ${state.currentStage}`,
    activePlaySeconds: Math.floor(state.activePlaySeconds),
    achievementsUnlocked: state.unlockedAchievements.length,
    achievementsTotal: FOUNDRY_ACHIEVEMENTS.length,
    lastPlayedAt: new Date().toISOString(),
  };
}

export function createFoundrySessionStore(bridgeRef: { current: HubBridge | null }) {
  const storage = createFoundryStorage();
  const initialState = createInitialFoundryState();
  let loop: GameLoopController | null = null;
  let dirty = false;
  let sinceSaveSec = 0;
  let sinceProgressSec = 0;
  let disposed = false;
  let inFlightSave: Promise<void> | null = null;
  let isPaused = false;

  const commit = (
    next: FoundrySerializedState,
    options: { immediateSave?: boolean; notifyNewAchievements?: boolean } = {},
  ) => {
    const prevState = store.getState().gameState;
    const prevAchCount = prevState.unlockedAchievements.length;
    const prevStage = prevState.currentStage;
    const evaluation = evaluatePlant(next);
    dirty = true;
    store.setState({ gameState: next, evaluation });

    if (next.currentStage > prevStage) {
      foundryAudio.playMilestoneChord();
      const stageBody = STAGE_NAMES[next.currentStage];
      bridgeRef.current?.notify({
        title: `Etapa ${next.currentStage} desbloqueada`,
        ...(stageBody ? { body: stageBody } : {}),
        tone: 'success',
      });
    }

    if (
      options.notifyNewAchievements !== false &&
      next.unlockedAchievements.length > prevAchCount
    ) {
      const latestId = next.unlockedAchievements[next.unlockedAchievements.length - 1];
      const def = FOUNDRY_ACHIEVEMENTS.find((a) => a.id === latestId);
      if (def) {
        foundryAudio.playMilestoneChord();
        bridgeRef.current?.notify({
          title: `Logro: ${def.title}`,
          body: def.description,
          tone: 'success',
        });
      }
    }

    const activityRatio =
      evaluation.totalMachinesOwned === 0 ? 0.08 : Math.min(1, evaluation.totalMachinesOwned / 20);
    foundryAudio.updateAmbient(activityRatio, isPaused);

    if (options.immediateSave) {
      void store.getState().flushSave();
    }
  };

  const startLoop = (get: () => FoundryStoreSnapshot) => {
    if (loop?.isRunning()) return;
    loop = createGameLoop({
      fixedStepMs: 200,
      maxDeltaMs: 1000,
      onTick(deltaSeconds) {
        if (disposed) return;
        const prev = get().gameState;
        const next = stepFoundry(prev, deltaSeconds, { isActive: true });
        commit(next, { notifyNewAchievements: true });

        sinceSaveSec += deltaSeconds;
        sinceProgressSec += deltaSeconds;
        const interval = bridgeRef.current?.getGlobalSettings().autosaveIntervalSeconds ?? 20;
        if (sinceSaveSec >= interval) {
          sinceSaveSec = 0;
          void get().flushSave();
        }
        if (sinceProgressSec >= 5) {
          sinceProgressSec = 0;
          bridgeRef.current?.reportProgress(buildProgressSummary(next));
        }
      },
    });
    loop.start();
  };

  const store = createStore<FoundryStoreSnapshot>((set, get) => ({
    hydrated: false,
    gameState: initialState,
    evaluation: evaluatePlant(initialState),
    buyQty: 1,
    offlineReport: null,
    recoveryNotice: null,
    migrationNotice: null,
    lastSavedAt: null,
    saveError: null,
    ambientEnabled: false,

    async hydrate() {
      disposed = false;
      isPaused = false;
      if (bridgeRef.current) {
        foundryAudio.syncFromGlobal(bridgeRef.current.getGlobalSettings());
      }
      if (get().hydrated) {
        startLoop(get);
        return;
      }
      try {
        const res = await storage.load();
        if (disposed) return;

        let loadedState = createInitialFoundryState();
        let recoveryNotice: string | null = null;
        let migrationNotice: string | null = null;
        let lastSavedAt: string | null = null;
        let offlineReport: OfflineSummaryReport | null = null;

        if (res.status === 'ok' || res.status === 'recovered') {
          loadedState = res.envelope.payload;
          lastSavedAt = res.envelope.savedAt;
          if (res.status === 'recovered') {
            recoveryNotice = `Se recuperó automáticamente tu respaldo (${res.backupKey}) porque el guardado principal presentó daños.`;
          }
          if (res.status === 'ok' && res.migratedFrom !== undefined) {
            migrationNotice = `Tu partida v${res.migratedFrom} se migró a v2.0 (Living Foundry) conservando tu respaldo previo (pre-migration-v${res.migratedFrom}).`;
          }
          const offline = computeOfflineElapsed(
            res.envelope.savedAt,
            Date.now(),
            MAX_OFFLINE_SECONDS,
          );
          if (offline.elapsedSeconds >= 60) {
            const sim = simulateOfflineProgress(loadedState, offline.elapsedSeconds);
            loadedState = sim.nextState;
            offlineReport =
              sim.report.gains.length > 0 || sim.report.overtimeBankAddedSec > 0
                ? sim.report
                : null;
          }
        } else if (res.status === 'corrupted') {
          recoveryNotice = `No se pudo leer la partida guardada (${res.reason}). Se inició una planta nueva sin alterar otros juegos.`;
        }

        const evaluation = evaluatePlant(loadedState);
        set({
          hydrated: true,
          gameState: loadedState,
          evaluation,
          recoveryNotice,
          migrationNotice,
          lastSavedAt,
          offlineReport,
        });

        bridgeRef.current?.reportProgress(buildProgressSummary(loadedState));
        startLoop(get);
      } catch (err) {
        set({
          hydrated: true,
          saveError: err instanceof Error ? err.message : 'Error al abrir IndexedDB',
        });
      }
    },

    setBuyQty(qty) {
      foundryAudio.playRelayClick();
      set({ buyQty: qty });
    },

    dismissOfflineReport() {
      set({ offlineReport: null });
    },

    dismissRecoveryNotice() {
      set({ recoveryNotice: null });
    },

    dismissMigrationNotice() {
      set({ migrationNotice: null });
    },

    triggerCrucible() {
      const prev = get().gameState;
      const mode = getCrucibleMode(prev);
      if (mode === 'forge') foundryAudio.playForgeStrike();
      else foundryAudio.playBellowsBlast();
      commit(triggerCrucibleAction(prev));
    },

    ventHeat() {
      const prev = get().gameState;
      const next = manualVentHeat(prev);
      if (next !== prev) {
        foundryAudio.playSteamVent();
        commit(next);
      }
    },

    purgeSlag() {
      const prev = get().gameState;
      const next = manualPurgeSlag(prev);
      if (next !== prev) {
        foundryAudio.playSlagPurge();
        commit(next);
      }
    },

    purchaseMachine(id) {
      const prev = get().gameState;
      const next = buyMachine(prev, id, get().buyQty);
      if (next !== prev) {
        foundryAudio.playRelayClick();
        commit(next, { immediateSave: false });
      }
    },

    setOverclock(id, level) {
      foundryAudio.playRelayClick();
      commit(setMachineOverclock(get().gameState, id, level));
    },

    toggleMachine(id) {
      foundryAudio.playRelayClick();
      commit(toggleMachineEnabled(get().gameState, id));
    },

    craftMod(id) {
      const prev = get().gameState;
      const next = craftModule(prev, id);
      if (next !== prev) {
        foundryAudio.playRelayClick();
        commit(next);
        bridgeRef.current?.notify({ title: 'Módulo fabricado', tone: 'success' });
      }
    },

    equipMod(machineId, modId) {
      const prev = get().gameState;
      const next = equipModule(prev, machineId, modId);
      if (next !== prev) {
        foundryAudio.playRelayClick();
        commit(next);
      }
    },

    unequipMod(machineId, slotIndex) {
      const prev = get().gameState;
      const next = unequipModule(prev, machineId, slotIndex);
      if (next !== prev) {
        foundryAudio.playRelayClick();
        commit(next);
      }
    },

    useLoadout(id) {
      foundryAudio.playRelayClick();
      commit(applyLoadout(get().gameState, id));
    },

    saveLoadout(name) {
      const prev = get().gameState;
      const next = saveCurrentAsLoadout(prev, name);
      if (next !== prev) {
        foundryAudio.playRelayClick();
        commit(next, { immediateSave: true });
        bridgeRef.current?.notify({ title: `Loadout "${name.trim()}" guardado`, tone: 'success' });
      }
    },

    changeOvertimeSpeed(speed) {
      foundryAudio.playRelayClick();
      commit(setOvertimeSpeed(get().gameState, speed));
    },

    changeOrbitalPriority(priority) {
      foundryAudio.playRelayClick();
      commit(setOrbitalPriority(get().gameState, priority));
    },

    researchTech(id) {
      const prev = get().gameState;
      const next = buyTech(prev, id);
      if (next !== prev) {
        foundryAudio.playMilestoneChord();
        commit(next, { immediateSave: true });
      }
    },

    completeContract(id) {
      const prev = get().gameState;
      const next = deliverContract(prev, id);
      if (next !== prev) {
        foundryAudio.playMilestoneChord();
        commit(next, { immediateSave: true });
        bridgeRef.current?.notify({ title: 'Contrato entregado', tone: 'success' });
      }
    },

    toggleRule(id) {
      foundryAudio.playRelayClick();
      commit(toggleAutomationRule(get().gameState, id));
    },

    setRuleThreshold(id, threshold) {
      commit(updateAutomationRuleThreshold(get().gameState, id, threshold), {
        notifyNewAchievements: false,
      });
    },

    reforge(philosophy) {
      const prev = get().gameState;
      const next = executeReforge(prev, philosophy);
      if (next !== prev) {
        foundryAudio.playMilestoneChord();
        commit(next, { immediateSave: true });
        bridgeRef.current?.notify({
          title: `Reforja #${next.reforgeCount} completada`,
          body: 'Reglas PLC, módulos y Núcleos de Diseño conservados.',
          tone: 'success',
        });
      }
    },

    purchaseReforgeUpgrade(id) {
      const prev = get().gameState;
      const next = buyReforgeUpgrade(prev, id);
      if (next !== prev) {
        foundryAudio.playMilestoneChord();
        commit(next, { immediateSave: true });
      }
    },

    beginChallenge(id) {
      foundryAudio.playRelayClick();
      commit(startChallenge(get().gameState, id), { immediateSave: true });
      bridgeRef.current?.notify({ title: 'Desafío estructural iniciado', tone: 'warning' });
    },

    quitChallenge() {
      foundryAudio.playRelayClick();
      commit(abandonChallenge(get().gameState), { immediateSave: true });
    },

    buildHeliosPhase() {
      const prev = get().gameState;
      const next = advanceHeliosPhase(prev);
      if (next !== prev) {
        foundryAudio.playMilestoneChord();
        commit(next, { immediateSave: true });
        bridgeRef.current?.notify({
          title: `Proyecto Helios — Fase ${next.heliosPhase}/5`,
          tone: 'success',
        });
      }
    },

    skipTutorial() {
      const prev = get().gameState;
      commit({ ...prev, tutorialSkipped: true, tutorialStep: 'done' });
    },

    restartTutorial() {
      const prev = get().gameState;
      commit({ ...prev, tutorialSkipped: false, tutorialStep: 1 });
    },

    markCodexRead(id) {
      const prev = get().gameState;
      if (prev.codexReadIds.includes(id)) return;
      foundryAudio.playRelayClick();
      commit({ ...prev, codexReadIds: [...prev.codexReadIds, id] });
    },

    toggleHighPerformance() {
      const prev = get().gameState;
      foundryAudio.playRelayClick();
      commit({ ...prev, highPerformanceMode: !prev.highPerformanceMode });
    },

    setAmbientEnabled(enabled) {
      foundryAudio.updateSettings({ ambientEnabled: enabled });
      set({ ambientEnabled: enabled });
      foundryAudio.updateAmbient(Math.min(1, get().evaluation.totalMachinesOwned / 20), isPaused);
    },

    async exportSaveText() {
      await get().flushSave();
      return storage.exportSave();
    },

    async importSaveText(jsonText) {
      const res = await storage.importSave(jsonText);
      if (res.status === 'ok') {
        const evaluation = evaluatePlant(res.envelope.payload);
        dirty = false;
        set({
          gameState: res.envelope.payload,
          evaluation,
          lastSavedAt: res.envelope.savedAt,
          saveError: null,
        });
        bridgeRef.current?.reportProgress(buildProgressSummary(res.envelope.payload));
        return { ok: true, message: 'Partida importada y verificada correctamente.' };
      }
      return {
        ok: false,
        message: res.status === 'corrupted' ? res.reason : 'No se pudo importar la partida.',
      };
    },

    async resetRun() {
      await storage.resetGameData();
      const fresh = createInitialFoundryState();
      dirty = false;
      set({
        gameState: fresh,
        evaluation: evaluatePlant(fresh),
        offlineReport: null,
        recoveryNotice: null,
        migrationNotice: null,
        lastSavedAt: null,
        saveError: null,
      });
      await get().flushSave();
      bridgeRef.current?.reportProgress(buildProgressSummary(fresh));
    },

    async flushSave() {
      if (!dirty && get().lastSavedAt !== null) return;
      if (inFlightSave) {
        await inFlightSave;
        if (!dirty) return;
      }
      const saveTask = (async () => {
        try {
          const state = get().gameState;
          const env = await storage.save(state, state.activePlaySeconds);
          dirty = false;
          set({ lastSavedAt: env.savedAt, saveError: null });
          bridgeRef.current?.reportProgress(buildProgressSummary(state));
        } catch (err) {
          set({ saveError: err instanceof Error ? err.message : 'Error al guardar' });
        }
      })();
      inFlightSave = saveTask;
      try {
        await saveTask;
      } finally {
        if (inFlightSave === saveTask) inFlightSave = null;
      }
    },

    setPaused(paused) {
      isPaused = paused;
      if (paused) loop?.pause();
      else loop?.resume();
      foundryAudio.updateAmbient(Math.min(1, get().evaluation.totalMachinesOwned / 20), paused);
    },

    dispose() {
      disposed = true;
      isPaused = true;
      loop?.stop();
      loop = null;
      foundryAudio.updateAmbient(0, true);
      const pending = inFlightSave;
      if (pending) {
        void pending.finally(() => {
          if (disposed) storage.close();
        });
      } else {
        storage.close();
      }
    },
  }));

  return store;
}
