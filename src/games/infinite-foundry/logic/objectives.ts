import { BigNum } from '../../../core/math/bigNum';
import {
  STAGE_2_IRON_TARGET,
  STAGE_3_STEEL_TARGET,
  STAGE_4_CIRCUITS_TARGET,
  STAGE_5_ALLOYS_TARGET,
  STAGE_6_MICROCONDUCTORS_TARGET,
  TUTORIAL_MIN_IRON_FOR_EXTRACTOR,
} from '../data/constants';
import { MACHINE_BY_ID } from '../data/machines';
import { HELIOS_PHASES } from '../data/reforgeAndChallenges';
import { getMachineCost, getMaxAffordableMachine } from './plantSolver';
import type {
  BuyQuantity,
  FoundrySerializedState,
  ObjectiveStatus,
  PlantEvaluation,
} from './types';

export function getCurrentObjective(state: FoundrySerializedState): ObjectiveStatus {
  const iron = BigNum.from(state.resources.iron ?? '0').toNumber();
  const steel = BigNum.from(state.resources.steel ?? '0').toNumber();
  const circuits = BigNum.from(state.resources.circuits ?? '0').toNumber();
  const alloys = BigNum.from(state.resources.alloys ?? '0').toNumber();
  const microconductors = BigNum.from(state.resources.microconductors ?? '0').toNumber();

  // Metas de arranque (Etapa 1) alineadas con el tutorial de 6 pasos
  if (state.currentStage === 1) {
    if ((state.machines.mineExtractor ?? 0) === 0 && iron < TUTORIAL_MIN_IRON_FOR_EXTRACTOR) {
      return {
        tag: 'META E1',
        title: `Forja ${TUTORIAL_MIN_IRON_FOR_EXTRACTOR} lingotes de Hierro`,
        current: Math.floor(iron),
        target: TUTORIAL_MIN_IRON_FOR_EXTRACTOR,
        progressPct: Math.min(100, Math.round((iron / TUTORIAL_MIN_IRON_FOR_EXTRACTOR) * 100)),
        rewardLabel: 'Abre Extractor',
        unit: 'Fe',
      };
    }
    if ((state.machines.mineExtractor ?? 0) === 0) {
      return {
        tag: 'META E1',
        title: 'Construye 1× Extractor de Mineral',
        current: 0,
        target: 1,
        progressPct: 50,
        rewardLabel: 'Abre I+D y MIN',
      };
    }
    if ((state.machines.coalKiln ?? 0) === 0 || (state.machines.smelterT1 ?? 0) === 0) {
      const built =
        ((state.machines.coalKiln ?? 0) >= 1 ? 1 : 0) +
        ((state.machines.smelterT1 ?? 0) >= 1 ? 1 : 0);
      return {
        tag: 'META E1',
        title: 'Cierra cadena: Carbonera + Alto Horno',
        current: built,
        target: 2,
        progressPct: Math.round((built / 2) * 100),
        rewardLabel: 'Activa Fuelle',
      };
    }
    return {
      tag: 'META E1',
      title: `Reúne ${STAGE_2_IRON_TARGET} Hierro`,
      current: Math.floor(iron),
      target: STAGE_2_IRON_TARGET,
      progressPct: Math.min(100, Math.round((iron / STAGE_2_IRON_TARGET) * 100)),
      rewardLabel: 'Abre Etapa 2',
      unit: 'Fe',
    };
  }

  if (state.currentStage === 2) {
    return {
      tag: 'META E2',
      title: `Reúne ${STAGE_3_STEEL_TARGET} Acero`,
      current: Math.floor(steel),
      target: STAGE_3_STEEL_TARGET,
      progressPct: Math.min(100, Math.round((steel / STAGE_3_STEEL_TARGET) * 100)),
      rewardLabel: 'Abre Etapa 3',
      unit: 'AC',
    };
  }

  if (state.currentStage === 3) {
    return {
      tag: 'META E3',
      title: `Reúne ${STAGE_4_CIRCUITS_TARGET} Circuitos`,
      current: Math.floor(circuits),
      target: STAGE_4_CIRCUITS_TARGET,
      progressPct: Math.min(100, Math.round((circuits / STAGE_4_CIRCUITS_TARGET) * 100)),
      rewardLabel: 'Abre Etapa 4',
      unit: 'CIR',
    };
  }

  if (state.currentStage === 4) {
    return {
      tag: 'META E4',
      title: `Reúne ${STAGE_5_ALLOYS_TARGET} Aleaciones`,
      current: Math.floor(alloys),
      target: STAGE_5_ALLOYS_TARGET,
      progressPct: Math.min(100, Math.round((alloys / STAGE_5_ALLOYS_TARGET) * 100)),
      rewardLabel: 'Abre Órbita E5',
      unit: 'AT',
    };
  }

  if (state.currentStage === 5) {
    return {
      tag: 'META E5',
      title: `Forja ${STAGE_6_MICROCONDUCTORS_TARGET} Microconductores`,
      current: Math.floor(microconductors),
      target: STAGE_6_MICROCONDUCTORS_TARGET,
      progressPct: Math.min(
        100,
        Math.round((microconductors / STAGE_6_MICROCONDUCTORS_TARGET) * 100),
      ),
      rewardLabel: 'Abre Etapa 6',
      unit: 'MC',
    };
  }

  const nextHelios = HELIOS_PHASES.find((p) => p.phase === state.heliosPhase + 1);
  if (nextHelios) {
    return {
      tag: `HELIOS ${state.heliosPhase}/5`,
      title: `Construye Fase ${nextHelios.phase}: ${nextHelios.name}`,
      current: state.heliosPhase,
      target: 5,
      progressPct: Math.round((state.heliosPhase / 5) * 100),
      rewardLabel: 'Anillo Helios',
    };
  }

  return {
    tag: 'HELIOS 5/5',
    title: 'Proyecto Helios completado',
    current: state.completedChallenges.length,
    target: 9,
    progressPct: Math.round((state.completedChallenges.length / 9) * 100),
    rewardLabel: 'Desafíos',
  };
}

export function getMachineEtaSeconds(
  state: FoundrySerializedState,
  evaluation: PlantEvaluation,
  machineId: string,
  qty: BuyQuantity,
): number | null {
  const def = MACHINE_BY_ID[machineId];
  if (!def) return null;
  const countToBuy = qty === 'max' ? Math.max(1, getMaxAffordableMachine(state, machineId)) : qty;
  const cost = getMachineCost(state, machineId, countToBuy);
  const balance = BigNum.from(state.resources[def.costResource] ?? '0');
  if (balance.gte(cost)) return 0;
  const rate = evaluation.resourceBreakdown[def.costResource]?.net ?? 0;
  if (rate <= 0.001) return null;
  const diff = cost.sub(balance).toNumber();
  if (!Number.isFinite(diff) || diff <= 0) return null;
  return diff / rate;
}
