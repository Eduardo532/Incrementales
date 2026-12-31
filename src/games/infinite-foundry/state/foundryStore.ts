import { createStore } from 'zustand/vanilla';
import type { GameProgressSummary, HubBridge } from '../../../core/contracts';
import { sharedAudio } from '../../../core/audio/audioEngine';
import { createGameLoop, type GameLoopController } from '../../../core/time/gameLoop';
import { computeOfflineElapsed } from '../../../core/time/offline';
import { FOUNDRY_ACHIEVEMENTS, type ReforgePhilosophyId } from '../data/reforgeAndChallenges';
import { STAGE_NAMES } from '../data/resources';
import { createInitialFoundryState } from '../logic/initialState';
import {
  MAX_OFFLINE_SECONDS,
  abandonChallenge,
  advanceHeliosPhase,
  buyMachine,
  buyReforgeUpgrade,
  buyTech,
  computeCompletionPercent,
  deliverContract,
  evaluatePlant,
  executeReforge,
  manualPress,
  manualPurgeSlag,
  manualVentHeat,
  setMachineOverclock,
  simulateOfflineProgress,
  startChallenge,
  stepFoundry,
  toggleAutomationRule,
  toggleMachineEnabled,
  updateAutomationRuleThreshold,
} from '../logic/plantSolver';
import type {
  BuyQuantity,
  FoundrySerializedState,
  OfflineSummaryReport,
  OverclockLevel,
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
  lastSavedAt: string | null;
  saveError: string | null;
  hydrate: () => Promise<void>;
  setBuyQty: (qty: BuyQuantity) => void;
  dismissOfflineReport: () => void;
  dismissRecoveryNotice: () => void;
  press: (resource: 'ore' | 'fuel' | 'iron') => void;
  ventHeat: () => void;
  purgeSlag: () => void;
  purchaseMachine: (id: string) => void;
  setOverclock: (id: string, level: OverclockLevel) => void;
  toggleMachine: (id: string) => void;
  researchTech: (id: string) => void;
  completeContract: (id: string) => void;
  toggleRule: (id: string) => void;
  setRuleThreshold: (id: string, threshold: number) => void;
  reforge: (philosophy: ReforgePhilosophyId) => void;
  purchaseReforgeUpgrade: (id: string) => void;
  beginChallenge: (id: string) => void;
  quitChallenge: () => void;
  buildHeliosPhase: () => void;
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

  const commit = (
    next: FoundrySerializedState,
    options: { immediateSave?: boolean; notifyNewAchievements?: boolean } = {},
  ) => {
    const prevAchCount = store.getState().gameState.unlockedAchievements.length;
    const evaluation = evaluatePlant(next);
    dirty = true;
    store.setState({ gameState: next, evaluation });

    if (
      options.notifyNewAchievements !== false &&
      next.unlockedAchievements.length > prevAchCount
    ) {
      const latestId = next.unlockedAchievements[next.unlockedAchievements.length - 1];
      const def = FOUNDRY_ACHIEVEMENTS.find((a) => a.id === latestId);
      if (def) {
        sharedAudio.playSuccess();
        bridgeRef.current?.notify({
          title: `Logro: ${def.title}`,
          body: def.description,
          tone: 'success',
        });
      }
    }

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
    lastSavedAt: null,
    saveError: null,

    async hydrate() {
      disposed = false;
      if (get().hydrated) {
        startLoop(get);
        return;
      }
      try {
        const res = await storage.load();
        if (disposed) return;

        let loadedState = createInitialFoundryState();
        let recoveryNotice: string | null = null;
        let lastSavedAt: string | null = null;
        let offlineReport: OfflineSummaryReport | null = null;

        if (res.status === 'ok' || res.status === 'recovered') {
          loadedState = res.envelope.payload;
          lastSavedAt = res.envelope.savedAt;
          if (res.status === 'recovered') {
            recoveryNotice = `Se recuperó automáticamente tu respaldo (${res.backupKey}) porque el guardado principal presentó daños.`;
          }
          const offline = computeOfflineElapsed(
            res.envelope.savedAt,
            Date.now(),
            MAX_OFFLINE_SECONDS,
          );
          if (offline.elapsedSeconds >= 60) {
            const sim = simulateOfflineProgress(loadedState, offline.elapsedSeconds);
            loadedState = sim.nextState;
            offlineReport = sim.report.gains.length > 0 ? sim.report : null;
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
      set({ buyQty: qty });
    },

    dismissOfflineReport() {
      set({ offlineReport: null });
    },

    dismissRecoveryNotice() {
      set({ recoveryNotice: null });
    },

    press(resource) {
      sharedAudio.playTone({
        frequency: resource === 'iron' ? 240 : 380,
        durationMs: 55,
        type: 'square',
        gain: 0.06,
      });
      commit(manualPress(get().gameState, resource));
    },

    ventHeat() {
      sharedAudio.playTone({ frequency: 920, durationMs: 140, type: 'sawtooth', gain: 0.03 });
      commit(manualVentHeat(get().gameState));
    },

    purgeSlag() {
      sharedAudio.playTone({ frequency: 190, durationMs: 110, type: 'triangle', gain: 0.07 });
      commit(manualPurgeSlag(get().gameState));
    },

    purchaseMachine(id) {
      const next = buyMachine(get().gameState, id, get().buyQty);
      if (next !== get().gameState) {
        sharedAudio.playClick();
        commit(next, { immediateSave: false });
      }
    },

    setOverclock(id, level) {
      sharedAudio.playClick();
      commit(setMachineOverclock(get().gameState, id, level));
    },

    toggleMachine(id) {
      sharedAudio.playClick();
      commit(toggleMachineEnabled(get().gameState, id));
    },

    researchTech(id) {
      const next = buyTech(get().gameState, id);
      if (next !== get().gameState) {
        sharedAudio.playSuccess();
        commit(next, { immediateSave: true });
      }
    },

    completeContract(id) {
      const next = deliverContract(get().gameState, id);
      if (next !== get().gameState) {
        sharedAudio.playSuccess();
        commit(next, { immediateSave: true });
        bridgeRef.current?.notify({ title: 'Contrato entregado', tone: 'success' });
      }
    },

    toggleRule(id) {
      sharedAudio.playClick();
      commit(toggleAutomationRule(get().gameState, id));
    },

    setRuleThreshold(id, threshold) {
      commit(updateAutomationRuleThreshold(get().gameState, id, threshold), {
        notifyNewAchievements: false,
      });
    },

    reforge(philosophy) {
      const next = executeReforge(get().gameState, philosophy);
      if (next !== get().gameState) {
        sharedAudio.playTone({ frequency: 140, durationMs: 280, type: 'sawtooth', gain: 0.08 });
        commit(next, { immediateSave: true });
        bridgeRef.current?.notify({
          title: `Reforja #${next.reforgeCount} completada`,
          body: 'Núcleos de Diseño asegurados permanentemente.',
          tone: 'success',
        });
      }
    },

    purchaseReforgeUpgrade(id) {
      const next = buyReforgeUpgrade(get().gameState, id);
      if (next !== get().gameState) {
        sharedAudio.playSuccess();
        commit(next, { immediateSave: true });
      }
    },

    beginChallenge(id) {
      const next = startChallenge(get().gameState, id);
      commit(next, { immediateSave: true });
      bridgeRef.current?.notify({ title: 'Desafío estructural iniciado', tone: 'warning' });
    },

    quitChallenge() {
      commit(abandonChallenge(get().gameState), { immediateSave: true });
    },

    buildHeliosPhase() {
      const next = advanceHeliosPhase(get().gameState);
      if (next !== get().gameState) {
        sharedAudio.playSuccess();
        commit(next, { immediateSave: true });
        bridgeRef.current?.notify({
          title: `Proyecto Helios — Fase ${next.heliosPhase}/5`,
          tone: 'success',
        });
      }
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
      if (paused) loop?.pause();
      else loop?.resume();
    },

    dispose() {
      disposed = true;
      loop?.stop();
      loop = null;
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
