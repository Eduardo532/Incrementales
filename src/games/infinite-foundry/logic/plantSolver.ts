import { calcBulkBuyCost, calcMaxAffordable } from '../../../core/incremental/curves';
import { BigNum } from '../../../core/math/bigNum';
import { canUnlockNode } from '../../../core/progression/techTree';
import {
  BASE_EARTH_COOLING,
  BASE_EARTH_POWER_MW,
  BASE_ORBIT_COOLING,
  BELLOWS_DURATION_E1_3,
  BELLOWS_HEAT_BOOST_C,
  BELLOWS_MULT_E1_3,
  FORGE_BASE_IRON,
  GREEN_CIRCUIT_MAX_OC,
  MAX_OFFLINE_SECONDS,
  OPTIMAL_TEMP_BASE_BONUS,
  OPTIMAL_TEMP_MAX_C,
  OPTIMAL_TEMP_MIN_C,
  ORBITAL_CARGO_WEIGHTS,
  OVERHEATED_BASE_MULT,
  OVERTIME_BANK_MAX_SEC,
  OVERTIME_OFFLINE_CONVERT_RATIO,
  PULSE_DURATION_E4_6,
  PULSE_MULT_E4,
  PULSE_MULT_E5_6,
  PURGE_VALVE_MIN_SLAG_PCT,
  PURGE_VALVE_RATIO,
  SLAG_WARN_PCT,
  STAGE_2_IRON_TARGET,
  STAGE_3_STEEL_TARGET,
  STAGE_4_CIRCUITS_TARGET,
  STAGE_5_ALLOYS_TARGET,
  STAGE_6_MICROCONDUCTORS_TARGET,
  STAGE_CAP_MULT,
  TECH_EFFECTS,
  VENT_VALVE_DELTA_C,
  VENT_VALVE_MIN_TEMP_C,
  WARM_TEMP_MAX_C,
  WARM_TEMP_MULT,
} from '../data/constants';
import { FOUNDRY_CONTRACTS } from '../data/contracts';
import { EVENT_BY_ID, FOUNDRY_EVENTS, type FoundryEventDef } from '../data/events';
import { FOUNDRY_MACHINES, MACHINE_BY_ID, type MachineDef } from '../data/machines';
import { MODULE_BY_ID, type ModuleId } from '../data/modules';
import {
  FOUNDRY_CHALLENGES,
  HELIOS_PHASES,
  REFORGE_UPGRADES,
  type ReforgePhilosophyId,
} from '../data/reforgeAndChallenges';
import { FOUNDRY_RESOURCES, RESOURCE_BY_ID, type ResourceId } from '../data/resources';
import { FOUNDRY_TECH_TREE, TECH_BY_ID } from '../data/techTree';
import { createInitialFoundryState } from './initialState';
import type {
  BuyQuantity,
  CrucibleMode,
  FlowContributor,
  FoundrySerializedState,
  MachineDiagnostic,
  MachineStatus,
  OfflineSummaryReport,
  OrbitalPriority,
  OverclockLevel,
  OvertimeSpeed,
  PlantEvaluation,
  PlantLoadout,
  ResourceFlowDetail,
  ThermalZone,
} from './types';

export { MAX_OFFLINE_SECONDS };

function hasTech(s: FoundrySerializedState, id: string): boolean {
  return s.unlockedTechs.includes(id);
}

function hasRf(s: FoundrySerializedState, id: string): boolean {
  return s.unlockedReforgeUpgrades.includes(id);
}

function hasChallengeReward(s: FoundrySerializedState, id: string): boolean {
  return s.completedChallenges.includes(id);
}

function getActiveEventDef(s: FoundrySerializedState): FoundryEventDef | null {
  if (!s.activeEvent || s.activeEvent.remainingSec <= 0) return null;
  return EVENT_BY_ID[s.activeEvent.id] ?? null;
}

function nextPrng(seed: number): { seed: number; value: number } {
  const nextSeed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return { seed: nextSeed, value: nextSeed / 4294967296 };
}

export function getModuleSlotsForStage(stage: number): number {
  if (stage < 3) return 0;
  if (stage === 3) return 1;
  return 2;
}

export function getCrucibleMode(state: FoundrySerializedState): CrucibleMode {
  const automatedBase =
    (state.machines.mineExtractor ?? 0) >= 1 &&
    (state.machines.coalKiln ?? 0) >= 1 &&
    (state.machines.smelterT1 ?? 0) >= 1;
  if (!automatedBase) return 'forge';
  if (state.currentStage >= 4) return 'pulse';
  return 'bellows';
}

export function getBellowsMultiplier(state: FoundrySerializedState): number {
  if (state.bellowsRemainingSec <= 0) return 1;
  if (state.currentStage >= 5) return PULSE_MULT_E5_6;
  if (state.currentStage === 4) return PULSE_MULT_E4;
  return BELLOWS_MULT_E1_3;
}

export function getCostDiscountFactor(s: FoundrySerializedState): number {
  let factor = 1;
  if (s.philosophy === 'compact_swarm') factor *= 0.88;
  if (hasRf(s, 'rf_cost_1')) factor *= 0.9;
  return factor;
}

export function getMachineCost(
  state: FoundrySerializedState,
  machineId: string,
  count: number,
): BigNum {
  const def = MACHINE_BY_ID[machineId];
  if (!def) return BigNum.zero();
  const owned = state.machines[machineId] ?? 0;
  const discount = getCostDiscountFactor(state);
  const scaledBase = Math.max(1, def.baseCost * discount);
  return calcBulkBuyCost(scaledBase, def.growthFactor, owned, count);
}

export function getMaxAffordableMachine(state: FoundrySerializedState, machineId: string): number {
  const def = MACHINE_BY_ID[machineId];
  if (!def) return 0;
  const owned = state.machines[machineId] ?? 0;
  const discount = getCostDiscountFactor(state);
  const scaledBase = Math.max(1, def.baseCost * discount);
  const budget = BigNum.from(state.resources[def.costResource] ?? '0');
  let max = calcMaxAffordable(scaledBase, def.growthFactor, owned, budget);
  if (state.activeChallengeId === 'compact-plant') {
    max = Math.min(max, Math.max(0, 6 - owned));
  }
  return max;
}

function classifyThermalZone(tempC: number): ThermalZone {
  if (tempC < OPTIMAL_TEMP_MIN_C) return 'cold';
  if (tempC <= OPTIMAL_TEMP_MAX_C) return 'optimal';
  if (tempC <= WARM_TEMP_MAX_C) return 'warm';
  return 'overheated';
}

export function getThermalMultiplier(zone: ThermalZone, state: FoundrySerializedState): number {
  if (zone === 'optimal') {
    let bonus = 1 + OPTIMAL_TEMP_BASE_BONUS;
    if (hasTech(state, 'ene_smart_baffles')) bonus += TECH_EFFECTS.ene_smart_baffles_optimal;
    if (hasTech(state, 'ene_helios_core')) bonus += TECH_EFFECTS.ene_helios_core_optimal;
    return bonus;
  }
  if (zone === 'warm') return WARM_TEMP_MULT;
  if (zone === 'overheated') {
    return hasTech(state, 'ene_helios_core')
      ? TECH_EFFECTS.ene_helios_core_overheat_floor
      : OVERHEATED_BASE_MULT;
  }
  return 1;
}

function getMachineModuleMods(state: FoundrySerializedState, machineId: string) {
  const list = state.installedModules[machineId] ?? [];
  let speedMult = 1;
  let heatMult = 1;
  let coolingMult = 1;
  let powerDemandMult = 1;
  let slagMult = 1;
  let recycleMult = 1;
  let scienceBonusMult = 1;
  let flatSciencePerSec = 0;

  for (const modId of list) {
    const def = MODULE_BY_ID[modId];
    if (!def) continue;
    if (def.speedMult) speedMult *= def.speedMult;
    if (def.heatMult) heatMult *= def.heatMult;
    if (def.coolingMult) coolingMult *= def.coolingMult;
    if (def.powerDemandMult) powerDemandMult *= def.powerDemandMult;
    if (def.slagMult) slagMult *= def.slagMult;
    if (def.recycleMult) recycleMult *= def.recycleMult;
    if (def.scienceBonusMult) scienceBonusMult *= def.scienceBonusMult;
    if (def.flatSciencePerSec) flatSciencePerSec += def.flatSciencePerSec;
  }

  return {
    speedMult,
    heatMult,
    coolingMult,
    powerDemandMult,
    slagMult,
    recycleMult,
    scienceBonusMult,
    flatSciencePerSec,
  };
}

function computeModifiers(state: FoundrySerializedState) {
  let globalOutput = 1;
  let scienceMult = 1;
  let powerSupplyMult = 1;
  let powerDemandMult = 1;
  let heatGenMult = 1;
  let earthCoolMult = 1;
  let slagGenMult = 1;
  let recycleMult = 1;
  let capMult = 1;
  let orbitalCargoMult = 1;
  let solarSupplyMult = 1;
  let extractionMult = 1;

  // Filosofía de Reforja ('standard' = neutral 100%)
  if (state.philosophy === 'gigaplant') {
    globalOutput *= 1.4;
    capMult *= 1.25;
    heatGenMult *= 1.2;
    slagGenMult *= 1.15;
  } else if (state.philosophy === 'green_circuit') {
    slagGenMult *= 0.65;
    recycleMult *= 1.5;
    heatGenMult *= 0.8;
  } else if (state.philosophy === 'compact_swarm') {
    scienceMult *= 1.5;
    capMult *= 0.8;
  }

  // Doctrinas excluyentes & tecnologías clave
  if (hasTech(state, 'doc_raw_output')) {
    globalOutput *= 1.45;
    slagGenMult *= 1.25;
  }
  if (hasTech(state, 'doc_thermal_eff')) {
    heatGenMult *= 0.78;
    powerDemandMult *= 0.78;
  }
  if (hasTech(state, 'doc_green_loop')) {
    slagGenMult *= 0.65;
    recycleMult *= 1.4;
  }
  if (hasTech(state, 'doc_mass_alloy')) {
    powerDemandMult *= 1.15;
  }
  if (hasTech(state, 'doc_autonomous_eco')) {
    scienceMult *= 1.5;
    recycleMult *= 1.35;
  }
  if (hasTech(state, 'met_master_foundry')) globalOutput *= 1.4;
  if (hasTech(state, 'auto_predictive')) globalOutput *= 1.22;
  if (hasTech(state, 'auto_quantum_sched')) {
    globalOutput *= 1.35;
    scienceMult *= 1.35;
  }
  if (hasTech(state, 'auto_zero_waste')) slagGenMult *= 0.5;
  if (hasTech(state, 'ene_high_voltage')) powerSupplyMult *= 1.25;
  if (hasTech(state, 'ene_cryo_coolant')) earthCoolMult *= 1.5;
  if (hasTech(state, 'ene_zero_loss')) powerDemandMult *= 0.75;
  if (hasTech(state, 'orb_ring_sync')) globalOutput *= 1.35;
  if (hasTech(state, 'orb_solar_tether')) {
    powerSupplyMult *= 1.3;
    earthCoolMult *= 1.3;
  }
  if (hasTech(state, 'orb_eternal_alloy')) globalOutput *= 1.45;
  if (hasTech(state, 'orb_apex_helios')) globalOutput *= 1.6;
  if (hasTech(state, 'orb_mag_tracks')) orbitalCargoMult *= 1.45;

  // Mejoras permanentes de Reforja
  if (hasRf(state, 'rf_output_1')) globalOutput *= 1.35;
  if (hasRf(state, 'rf_output_2')) globalOutput *= 1.55;
  if (hasRf(state, 'rf_output_3')) globalOutput *= 1.85;
  if (hasRf(state, 'rf_sci_1')) scienceMult *= 1.45;
  if (hasRf(state, 'rf_sci_2')) scienceMult *= 1.65;
  if (hasRf(state, 'rf_cool_1')) heatGenMult *= 0.88;
  if (hasRf(state, 'rf_slag_1')) {
    slagGenMult *= 0.75;
    recycleMult *= 1.3;
  }
  if (hasRf(state, 'rf_power_2')) powerSupplyMult *= 1.4;
  if (hasRf(state, 'rf_orbit_3')) orbitalCargoMult *= 1.65;
  if (hasRf(state, 'rf_eternal_spark')) {
    globalOutput *= 2;
    scienceMult *= 2;
  }

  // Recompensas permanentes de Desafíos
  if (hasChallengeReward(state, 'compact-plant')) globalOutput *= 1.15;
  if (hasChallengeReward(state, 'zero-slag')) recycleMult *= 1.25;
  if (hasChallengeReward(state, 'no-storage')) scienceMult *= 1.12;
  if (hasChallengeReward(state, 'double-heat')) earthCoolMult *= 1.2;
  if (hasChallengeReward(state, 'zero-blackout')) powerSupplyMult *= 1.2;
  if (hasChallengeReward(state, 'no-overclock')) globalOutput *= 1.15;
  if (hasChallengeReward(state, 'heavy-gravity')) orbitalCargoMult *= 1.3;
  if (hasChallengeReward(state, 'helios-master') && state.currentStage >= 5) globalOutput *= 1.5;

  // Reglas activas de Desafío en curso
  if (state.activeChallengeId === 'double-heat') heatGenMult *= 2;
  if (state.activeChallengeId === 'helios-master') {
    heatGenMult *= 1.5;
    slagGenMult *= 1.5;
  }

  // Evento dinámico mitigable
  const evDef = getActiveEventDef(state);
  if (evDef) {
    if (evDef.extractionMult) extractionMult *= evDef.extractionMult;
    if (evDef.heatGenMult) heatGenMult *= evDef.heatGenMult;
    if (evDef.slagGenMult) slagGenMult *= evDef.slagGenMult;
    if (evDef.powerDemandMult) powerDemandMult *= evDef.powerDemandMult;
    if (evDef.solarSupplyMult) solarSupplyMult *= evDef.solarSupplyMult;
    if (evDef.orbitalCargoMult) orbitalCargoMult *= evDef.orbitalCargoMult;
  }

  return {
    globalOutput,
    scienceMult,
    powerSupplyMult,
    powerDemandMult,
    heatGenMult,
    earthCoolMult,
    slagGenMult,
    recycleMult,
    capMult,
    orbitalCargoMult,
    solarSupplyMult,
    extractionMult,
  };
}

function getEffectiveMachineMultiplier(
  def: MachineDef,
  state: FoundrySerializedState,
  globalOutput: number,
  recycleMult: number,
  extractionMult: number,
): number {
  let mult = globalOutput;
  if (def.id === 'mineExtractor') {
    if (hasTech(state, 'met_hard_bits')) mult *= 1.35;
    mult *= extractionMult;
  }
  if (def.id === 'coalKiln') {
    if (hasTech(state, 'met_coke_ovens')) mult *= 1.35;
    if (hasTech(state, 'ene_fuel_prep')) mult *= 1.25;
    mult *= extractionMult;
  }
  if (def.id === 'smelterT1') {
    if (hasTech(state, 'met_blast_draft')) mult *= 1.3;
    if (hasTech(state, 'met_ultra_dies')) mult *= 1 + TECH_EFFECTS.met_ultra_dies;
  }
  if (def.id === 'steelConverter') {
    if (hasTech(state, 'met_heavy_rolling')) mult *= 1 + TECH_EFFECTS.met_heavy_rolling;
    if (hasTech(state, 'met_bessemer_2')) mult *= 1.35;
    if (hasTech(state, 'met_ultra_dies')) mult *= 1 + TECH_EFFECTS.met_ultra_dies;
  }
  if (def.id === 'copperRefinery' && hasTech(state, 'met_bessemer_2')) {
    mult *= 1.35;
  }
  if (def.id === 'catalystLab') {
    if (hasTech(state, 'met_chemical_reagents')) {
      mult *= 1 + TECH_EFFECTS.met_chemical_reagents_cat;
    }
    if (hasTech(state, 'met_catalysts')) mult *= 1.3;
  }
  if (def.id === 'labBench' && hasTech(state, 'auto_telemetry')) mult *= 1.4;
  if (def.id === 'slagRecyclerT1' || def.id === 'closedLoopRecycler') mult *= recycleMult;
  if (def.id === 'alloyForge' && hasTech(state, 'doc_mass_alloy')) mult *= 1.55;
  if (def.stage >= 4 && def.stage <= 5 && hasTech(state, 'met_zero_defect')) mult *= 1.45;
  if (def.id === 'orbitalSmelter') {
    if (hasTech(state, 'orb_crystal_purity')) mult *= 1.4;
    if (hasRf(state, 'rf_orbit_3')) mult *= 1.65;
  }
  if (def.id === 'plasmaChamber') {
    if (hasTech(state, 'doc_star_dyson')) mult *= 1.55;
    if (hasTech(state, 'orb_magnetic_pinch')) mult *= 1.45;
    if (hasRf(state, 'rf_plasma_3')) mult *= 1.6;
  }
  if (def.id === 'stellarForge') {
    if (hasTech(state, 'met_star_temper')) mult *= 1.5;
    if (hasTech(state, 'doc_star_forge')) mult *= 1.55;
    if (hasTech(state, 'orb_core_matrix')) mult *= 1.4;
    if (hasTech(state, 'orb_apex_helios')) mult *= 1.6;
    if (hasRf(state, 'rf_plasma_3')) mult *= 1.6;
  }
  return mult;
}

export function getEffectiveOverclock(
  state: FoundrySerializedState,
  machineId: string,
): OverclockLevel {
  if (state.activeChallengeId === 'no-overclock') return 1;
  const raw = state.overclock[machineId] ?? 1;
  if (state.philosophy === 'green_circuit' && raw > GREEN_CIRCUIT_MAX_OC) {
    return GREEN_CIRCUIT_MAX_OC;
  }
  return raw;
}

function getOverclockOutputFactor(oc: OverclockLevel, state: FoundrySerializedState): number {
  if (oc <= 1) return oc;
  let extra = oc - 1;
  if (hasTech(state, 'doc_overdrive_grid')) extra *= 1.35;
  if (hasRf(state, 'rf_overclock_2')) extra *= 1.25;
  return 1 + extra;
}

function getStorageCaps(
  state: FoundrySerializedState,
  capMult: number,
): Record<ResourceId, number | null> {
  const silos = state.activeChallengeId === 'no-storage' ? 0 : (state.machines.slagSilo ?? 0);
  const siloUnitBonus = hasTech(state, 'auto_silo_racks') ? 507.5 : 350;
  const stageCapMult = STAGE_CAP_MULT[state.currentStage] ?? 1;
  const out = {} as Record<ResourceId, number | null>;
  for (const r of FOUNDRY_RESOURCES) {
    if (r.baseCap === null) {
      out[r.id] = null;
    } else if (r.isSubproduct) {
      out[r.id] = Math.round((r.baseCap + silos * siloUnitBonus) * capMult);
    } else {
      out[r.id] = Math.round(
        (r.baseCap * stageCapMult + silos * siloUnitBonus) * (1 + silos * 0.12) * capMult,
      );
    }
  }
  return out;
}

function getCargoUnitWeight(resId: ResourceId, state: FoundrySerializedState): number {
  if (resId === 'alloys') {
    return state.activeChallengeId === 'heavy-gravity'
      ? ORBITAL_CARGO_WEIGHTS.alloys * 2
      : ORBITAL_CARGO_WEIGHTS.alloys;
  }
  if (resId === 'circuits') return ORBITAL_CARGO_WEIGHTS.circuits;
  if (resId === 'catalysts') return ORBITAL_CARGO_WEIGHTS.catalysts;
  return 0;
}

/**
 * Evalúa la planta con solver proporcional continuo en 2 pasadas,
 * logística orbital en t/s, módulos enchufables y diagnóstico humano exacto.
 */
export function evaluatePlant(state: FoundrySerializedState): PlantEvaluation {
  const mods = computeModifiers(state);
  const caps = getStorageCaps(state, mods.capMult);
  const bellowsMult = getBellowsMultiplier(state);
  const bellowsActive = state.bellowsRemainingSec > 0;

  let powerSupplyMw = BASE_EARTH_POWER_MW * mods.powerSupplyMult;
  let powerDemandMw = 0;
  let earthHeatGen = 0;
  let earthCooling =
    BASE_EARTH_COOLING * mods.earthCoolMult +
    (hasTech(state, 'ene_draft_ducts') ? 15 : 0) +
    (hasRf(state, 'rf_cool_1') ? 35 : 0);
  let orbitHeatGen = 0;
  let orbitCooling = BASE_ORBIT_COOLING;
  let totalMachinesOwned = 0;
  let orbitalCargoSupplyTons = 0;

  for (const def of FOUNDRY_MACHINES) {
    const owned = state.machines[def.id] ?? 0;
    totalMachinesOwned += owned;
    if (owned === 0) continue;
    if (state.machineEnabled[def.id] === false) continue;
    const oc = getEffectiveOverclock(state, def.id);
    if (oc <= 0) continue;
    const mMods = getMachineModuleMods(state, def.id);

    if (def.orbitalCargoTonsPerSec) {
      orbitalCargoSupplyTons +=
        def.orbitalCargoTonsPerSec * owned * oc * mMods.speedMult * mods.orbitalCargoMult;
    }

    if (def.powerMw > 0) {
      let gen = def.powerMw * owned * oc * mods.powerSupplyMult;
      if (def.id === 'steamBoiler' && hasTech(state, 'ene_steam_valves')) gen *= 1.35;
      if (
        (def.id === 'steamBoiler' || def.id === 'turbineGrid') &&
        state.activeChallengeId === 'clean-energy'
      ) {
        gen *= 0.5;
      }
      if (def.id === 'solarCollector') {
        if (hasTech(state, 'ene_orbital_power')) gen *= 1.3;
        if (hasTech(state, 'doc_star_dyson')) gen *= 1.55;
        if (hasChallengeReward(state, 'clean-energy')) gen *= 1.35;
        gen *= mods.solarSupplyMult;
      }
      powerSupplyMw += gen;
    } else if (def.powerMw < 0) {
      const ocPowFactor = oc > 1 ? oc ** 1.35 : oc;
      powerDemandMw +=
        Math.abs(def.powerMw) * owned * ocPowFactor * mods.powerDemandMult * mMods.powerDemandMult;
    }

    const ocHeatFactor = oc > 1 ? oc ** 1.45 : oc;
    if (def.heatLoad > 0) {
      let heat = def.heatLoad * owned * ocHeatFactor * mods.heatGenMult * mMods.heatMult;
      if (def.id === 'catalystLab' && hasTech(state, 'met_chemical_reagents')) {
        heat *= 1 - TECH_EFFECTS.met_chemical_reagents_heat;
      }
      if (def.zone === 'orbit' && hasTech(state, 'auto_self_repair')) heat *= 0.8;
      if (def.zone === 'earth') earthHeatGen += heat;
      else orbitHeatGen += heat;
    } else if (def.heatLoad < 0) {
      const cool =
        Math.abs(def.heatLoad) *
        owned *
        oc *
        mMods.coolingMult *
        (def.zone === 'earth' ? mods.earthCoolMult : 1);
      if (def.zone === 'earth') earthCooling += cool;
      else orbitCooling += cool;
    }
  }

  // Cogeneración: convierte calor residual en MW adicionales
  const cogenCount =
    state.machineEnabled.cogenerator !== false ? (state.machines.cogenerator ?? 0) : 0;
  let cogenBonusMw = 0;
  if (cogenCount > 0 && earthHeatGen > 0) {
    const rate = hasTech(state, 'ene_thermal_recovery') ? 0.16 : 0.1;
    cogenBonusMw = Math.min(
      earthHeatGen * rate * Math.min(3, 0.5 + cogenCount * 0.25),
      cogenCount * 18,
    );
    powerSupplyMw += cogenBonusMw;
  }

  const rawPowerRatio = powerDemandMw <= 0 ? 1 : Math.min(1, powerSupplyMw / powerDemandMw);
  const powerRatio =
    rawPowerRatio < 1 && state.activeChallengeId === 'zero-blackout'
      ? Math.min(rawPowerRatio, 0.15)
      : rawPowerRatio;

  const rawEarthTemp = Math.min(145, 24 + (earthHeatGen / Math.max(10, earthCooling)) * 58);
  const rawOrbitTemp = Math.min(145, 22 + (orbitHeatGen / Math.max(10, orbitCooling)) * 58);
  const earthTempC = Math.max(20, Math.min(145, rawEarthTemp + state.earthTempBonusOffset));
  const orbitTempC = Math.max(18, Math.min(145, rawOrbitTemp + state.orbitTempBonusOffset));
  const earthThermalZone = classifyThermalZone(earthTempC);
  const orbitThermalZone = classifyThermalZone(orbitTempC);

  const slagCap = caps.slag ?? 300;
  const slagVal = BigNum.from(state.resources.slag ?? '0').toNumber();
  const slagPercent = Math.min(100, Math.max(0, (slagVal / Math.max(1, slagCap)) * 100));

  let slagClogFactor = 1;
  if (state.activeChallengeId === 'zero-slag' && slagPercent > 45) {
    slagClogFactor = 0.3;
  } else if (slagPercent > SLAG_WARN_PCT) {
    let penalty = ((slagPercent - SLAG_WARN_PCT) / (100 - SLAG_WARN_PCT)) * 0.55;
    if (hasTech(state, 'auto_logistics_ai')) penalty *= 0.7;
    if (hasRf(state, 'rf_zero_clog')) penalty *= 0.55;
    slagClogFactor = Math.max(0.35, 1 - penalty);
  }

  // ===== PASADA 1: oferta potencial, demanda potencial y carga orbital t/s =====
  interface MachinePass1 {
    def: MachineDef;
    owned: number;
    oc: OverclockLevel;
    zone: ThermalZone;
    thermalMult: number;
    effectiveScale: number;
    machineMult: number;
    mMods: ReturnType<typeof getMachineModuleMods>;
    cargoTonsNeeded: number;
  }

  const activeMachines: MachinePass1[] = [];
  const potentialSupply = Object.fromEntries(FOUNDRY_RESOURCES.map((r) => [r.id, 0])) as Record<
    ResourceId,
    number
  >;
  const potentialDemand = Object.fromEntries(FOUNDRY_RESOURCES.map((r) => [r.id, 0])) as Record<
    ResourceId,
    number
  >;
  let orbitalCargoDemandTons = 0;

  const diagnostics: Record<string, MachineDiagnostic> = {};

  for (const def of FOUNDRY_MACHINES) {
    const owned = state.machines[def.id] ?? 0;
    const enabled = state.machineEnabled[def.id] !== false;
    const oc = getEffectiveOverclock(state, def.id);
    if (owned === 0) {
      diagnostics[def.id] = {
        machineId: def.id,
        owned,
        enabled,
        overclock: oc,
        efficiency: 0,
        efficiencyPercent: 0,
        status: 'idle',
        statusLabel: 'Sin construir',
      };
      continue;
    }
    if (!enabled || oc <= 0) {
      diagnostics[def.id] = {
        machineId: def.id,
        owned,
        enabled,
        overclock: oc,
        efficiency: 0,
        efficiencyPercent: 0,
        status: 'off',
        statusLabel: 'Pausada',
      };
      continue;
    }

    const zone = def.zone === 'earth' ? earthThermalZone : orbitThermalZone;
    const thermalMult = getThermalMultiplier(zone, state);
    const ocOutFactor = getOverclockOutputFactor(oc, state);
    const mMods = getMachineModuleMods(state, def.id);
    const machineMult = getEffectiveMachineMultiplier(
      def,
      state,
      mods.globalOutput,
      mods.recycleMult * mMods.recycleMult,
      mods.extractionMult,
    );
    const effectiveScale =
      owned *
      ocOutFactor *
      powerRatio *
      thermalMult *
      slagClogFactor *
      bellowsMult *
      mMods.speedMult;

    let cargoTonsNeeded = 0;
    for (const [inId, perUnit] of Object.entries(def.inputs) as Array<[ResourceId, number]>) {
      const need = perUnit * effectiveScale;
      potentialDemand[inId] += need;
      if (def.zone === 'orbit') {
        const w = getCargoUnitWeight(inId, state);
        if (w > 0) cargoTonsNeeded += need * w;
      }
    }
    orbitalCargoDemandTons += cargoTonsNeeded;

    for (const [outId, perUnit] of Object.entries(def.outputs) as Array<[ResourceId, number]>) {
      const outMult =
        outId === 'science' ? machineMult * mods.scienceMult * mMods.scienceBonusMult : machineMult;
      potentialSupply[outId] += perUnit * effectiveScale * outMult;
    }
    if (mMods.flatSciencePerSec > 0) {
      potentialSupply.science += mMods.flatSciencePerSec * owned * mods.scienceMult;
    }
    if (def.slagPerSec) {
      potentialSupply.slag += def.slagPerSec * effectiveScale * mods.slagGenMult * mMods.slagMult;
    }

    activeMachines.push({
      def,
      owned,
      oc,
      zone,
      thermalMult,
      effectiveScale,
      machineMult,
      mMods,
      cargoTonsNeeded,
    });
  }

  // Factor de suministro por recurso (proporcional continuo cuando stock ~ 0)
  const supplyRatio = Object.fromEntries(FOUNDRY_RESOURCES.map((r) => [r.id, 1])) as Record<
    ResourceId,
    number
  >;
  for (const r of FOUNDRY_RESOURCES) {
    const demand = potentialDemand[r.id];
    if (demand <= 0.0001) continue;
    const stock = BigNum.from(state.resources[r.id] ?? '0');
    if (stock.gte(0.01)) {
      supplyRatio[r.id] = 1;
    } else {
      supplyRatio[r.id] = Math.max(0, Math.min(1, potentialSupply[r.id] / demand));
    }
  }

  const orbitalCargoRatio =
    orbitalCargoDemandTons <= 0.0001
      ? 1
      : Math.max(0, Math.min(1, orbitalCargoSupplyTons / orbitalCargoDemandTons));

  // Reparto de prioridad orbital sin exceder el suministro total
  const computeMachineCargoFactor = (p: MachinePass1): number => {
    if (p.cargoTonsNeeded <= 0.0001 || orbitalCargoRatio >= 0.999) return 1;
    if (state.orbitalPriority === 'balanced') return orbitalCargoRatio;
    const hasPriorityInput = Boolean(p.def.inputs[state.orbitalPriority]);
    const boosted = Math.min(1, orbitalCargoRatio * (hasPriorityInput ? 1.25 : 0.75));
    return boosted;
  };

  // ===== PASADA 2: aplicar escalado proporcional continuo y desglose exacto =====
  const net: Record<ResourceId, BigNum> = Object.fromEntries(
    FOUNDRY_RESOURCES.map((r) => [r.id, BigNum.zero()]),
  ) as Record<ResourceId, BigNum>;
  const gross: Record<ResourceId, BigNum> = Object.fromEntries(
    FOUNDRY_RESOURCES.map((r) => [r.id, BigNum.zero()]),
  ) as Record<ResourceId, BigNum>;
  const consumedTotal: Record<ResourceId, BigNum> = Object.fromEntries(
    FOUNDRY_RESOURCES.map((r) => [r.id, BigNum.zero()]),
  ) as Record<ResourceId, BigNum>;

  const producersMap = Object.fromEntries(
    FOUNDRY_RESOURCES.map((r) => [r.id, [] as FlowContributor[]]),
  ) as Record<ResourceId, FlowContributor[]>;
  const consumersMap = Object.fromEntries(
    FOUNDRY_RESOURCES.map((r) => [r.id, [] as FlowContributor[]]),
  ) as Record<ResourceId, FlowContributor[]>;

  let totalSlagGenerated = 0;
  let totalSlagRecycled = 0;

  for (const p of activeMachines) {
    const { def, owned, oc, zone, thermalMult, effectiveScale, machineMult, mMods } = p;

    let minInputFactor = 1;
    let bottleneckResource: ResourceId | undefined;
    let deficitPerSec = 0;

    for (const [inId, perUnit] of Object.entries(def.inputs) as Array<[ResourceId, number]>) {
      const ratio = supplyRatio[inId] ?? 1;
      const needed = perUnit * effectiveScale;
      if (ratio < minInputFactor) {
        minInputFactor = ratio;
        bottleneckResource = inId;
        deficitPerSec = needed * (1 - ratio);
      }
    }

    const cargoFactor = computeMachineCargoFactor(p);
    const cargoLimited = cargoFactor < minInputFactor - 0.001;
    const inputFactor = Math.min(minInputFactor, cargoFactor);

    for (const [inId, perUnit] of Object.entries(def.inputs) as Array<[ResourceId, number]>) {
      const consumeNum = perUnit * effectiveScale * inputFactor;
      if (consumeNum <= 0) continue;
      const consume = BigNum.from(consumeNum);
      net[inId] = net[inId].sub(consume);
      consumedTotal[inId] = consumedTotal[inId].add(consume);
      consumersMap[inId].push({
        machineId: def.id,
        name: def.name,
        count: owned,
        rate: consumeNum,
      });
      if (inId === 'slag') {
        totalSlagRecycled += consumeNum;
      }
    }

    for (const [outId, perUnit] of Object.entries(def.outputs) as Array<[ResourceId, number]>) {
      const outMult =
        outId === 'science' ? machineMult * mods.scienceMult * mMods.scienceBonusMult : machineMult;
      const prodNum = perUnit * effectiveScale * outMult * inputFactor;
      if (prodNum <= 0) continue;
      const prod = BigNum.from(prodNum);
      net[outId] = net[outId].add(prod);
      gross[outId] = gross[outId].add(prod);
      producersMap[outId].push({
        machineId: def.id,
        name: def.name,
        count: owned,
        rate: prodNum,
      });
    }

    if (mMods.flatSciencePerSec > 0) {
      const bonusSciNum = mMods.flatSciencePerSec * owned * mods.scienceMult;
      const bonusSci = BigNum.from(bonusSciNum);
      net.science = net.science.add(bonusSci);
      gross.science = gross.science.add(bonusSci);
      producersMap.science.push({
        machineId: def.id,
        name: `${def.name} (Mód.)`,
        count: owned,
        rate: bonusSciNum,
      });
    }

    if (def.slagPerSec && inputFactor > 0) {
      const slagOut =
        def.slagPerSec * effectiveScale * inputFactor * mods.slagGenMult * mMods.slagMult;
      const slagBn = BigNum.from(slagOut);
      net.slag = net.slag.add(slagBn);
      gross.slag = gross.slag.add(slagBn);
      totalSlagGenerated += slagOut;
      producersMap.slag.push({
        machineId: def.id,
        name: def.name,
        count: owned,
        rate: slagOut,
      });
    }

    const combinedEff = inputFactor * powerRatio * thermalMult * slagClogFactor;
    const effPct = Math.round(combinedEff * 100);
    let status: MachineStatus = 'ok';
    let statusLabel = zone === 'optimal' ? `${Math.max(100, effPct)}% Óptimo` : `${effPct}% Activa`;

    if (cargoLimited) {
      const cargoDef = p.cargoTonsNeeded * (1 - cargoFactor);
      status = 'orbital_cap';
      statusLabel = `${effPct}% · Ascensor (-${cargoDef.toFixed(1)} t/s)`;
    } else if (minInputFactor < 0.001 && bottleneckResource) {
      status = 'no_input';
      statusLabel = `0% · Sin ${RESOURCE_BY_ID[bottleneckResource].short} (-${deficitPerSec.toFixed(1)}/s)`;
    } else if (minInputFactor < 0.999 && bottleneckResource) {
      status = 'partial_input';
      statusLabel = `${effPct}% · Falta ${RESOURCE_BY_ID[bottleneckResource].short} (-${deficitPerSec.toFixed(1)}/s)`;
    } else if (powerRatio < 0.99 && def.powerMw < 0) {
      status = 'low_power';
      statusLabel = `${effPct}% · Déficit MW`;
    } else if (zone === 'overheated') {
      status = 'overheated';
      statusLabel = `${effPct}% · Sobrecalor`;
    } else if (slagClogFactor < 0.95) {
      status = 'slag_clog';
      statusLabel = `${effPct}% · Escoria alta`;
    }

    diagnostics[def.id] = {
      machineId: def.id,
      owned,
      enabled: true,
      overclock: oc,
      efficiency: combinedEff,
      efficiencyPercent: effPct,
      status,
      statusLabel,
      ...(bottleneckResource !== undefined ? { bottleneckResource } : {}),
      ...(deficitPerSec > 0.001 ? { deficitPerSec } : {}),
    };
  }

  const recyclingEfficiencyPercent =
    totalSlagGenerated <= 0.001
      ? totalSlagRecycled > 0
        ? 100
        : 0
      : Math.min(100, Math.round((totalSlagRecycled / totalSlagGenerated) * 100));

  const netRates = {} as Record<ResourceId, string>;
  const grossRates = {} as Record<ResourceId, string>;
  const resourceBreakdown = {} as Record<ResourceId, ResourceFlowDetail>;

  for (const r of FOUNDRY_RESOURCES) {
    const netNum = net[r.id].toNumber();
    const grossNum = gross[r.id].toNumber();
    const consNum = consumedTotal[r.id].toNumber();
    const balNum = BigNum.from(state.resources[r.id] ?? '0').toNumber();
    const cap = caps[r.id];

    let timeToLimitSec: number | null = null;
    let timeLimitKind: 'full' | 'empty' | null = null;
    if (netNum > 0.001 && cap !== null && balNum < cap) {
      timeToLimitSec = (cap - balNum) / netNum;
      timeLimitKind = 'full';
    } else if (netNum < -0.001 && balNum > 0) {
      timeToLimitSec = balNum / Math.abs(netNum);
      timeLimitKind = 'empty';
    }

    netRates[r.id] = net[r.id].toCanonicalString();
    grossRates[r.id] = gross[r.id].toCanonicalString();
    resourceBreakdown[r.id] = {
      id: r.id,
      gross: grossNum,
      consumed: consNum,
      net: netNum,
      producers: producersMap[r.id],
      consumers: consumersMap[r.id],
      timeToLimitSec,
      timeLimitKind,
    };
  }

  return {
    powerSupplyMw,
    powerDemandMw,
    powerRatio,
    cogenBonusMw,
    earthHeatGen,
    earthCooling,
    earthTempC,
    earthThermalZone,
    orbitHeatGen,
    orbitCooling,
    orbitTempC,
    orbitThermalZone,
    slagPercent,
    slagClogFactor,
    recyclingEfficiencyPercent,
    globalOutputMultiplier: mods.globalOutput,
    scienceMultiplier: mods.scienceMult,
    orbitalCargoSupplyTons,
    orbitalCargoDemandTons,
    orbitalCargoRatio,
    bellowsActive,
    bellowsMult,
    caps,
    netRates,
    grossRates,
    resourceBreakdown,
    machineDiagnostics: diagnostics,
    totalMachinesOwned,
  };
}

function revealResource(list: ResourceId[], id: ResourceId): void {
  if (!list.includes(id)) list.push(id);
}

function updateProgressionAndAchievements(
  state: FoundrySerializedState,
  ev: PlantEvaluation,
): void {
  const iron = BigNum.from(state.resources.iron ?? '0').toNumber();
  const steel = BigNum.from(state.resources.steel ?? '0').toNumber();
  const circuits = BigNum.from(state.resources.circuits ?? '0').toNumber();
  const alloys = BigNum.from(state.resources.alloys ?? '0').toNumber();
  const microconductors = BigNum.from(state.resources.microconductors ?? '0').toNumber();
  const plasma = BigNum.from(state.resources.plasma ?? '0').toNumber();

  let stage = state.currentStage;
  if (
    stage < 2 &&
    (iron >= STAGE_2_IRON_TARGET ||
      state.unlockedTechs.includes('met_steel_smelting') ||
      state.reforgeCount >= 1)
  ) {
    stage = 2;
  }
  if (
    stage < 3 &&
    (steel >= STAGE_3_STEEL_TARGET ||
      state.unlockedTechs.includes('ene_liquid_cooling') ||
      state.unlockedTechs.includes('met_silicon_arc'))
  ) {
    stage = 3;
  }
  if (
    stage < 4 &&
    (circuits >= STAGE_4_CIRCUITS_TARGET || state.unlockedTechs.includes('met_chemical_reagents'))
  ) {
    stage = 4;
  }
  if (
    stage < 5 &&
    (alloys >= STAGE_5_ALLOYS_TARGET || state.unlockedTechs.includes('orb_elevator'))
  ) {
    stage = 5;
  }
  if (
    stage < 6 &&
    (microconductors >= STAGE_6_MICROCONDUCTORS_TARGET ||
      plasma >= 5 ||
      state.unlockedTechs.includes('orb_plasma_confinement'))
  ) {
    stage = 6;
  }
  state.currentStage = stage;

  // Revelación progresiva (Unfolding)
  const discovered = state.discoveredResources;
  revealResource(discovered, 'iron');
  if ((state.machines.mineExtractor ?? 0) >= 1) {
    revealResource(discovered, 'ore');
    revealResource(discovered, 'fuel');
  }
  if ((state.machines.coalKiln ?? 0) >= 1) {
    revealResource(discovered, 'fuel');
  }
  if ((state.machines.smelterT1 ?? 0) >= 1 || BigNum.from(state.resources.slag ?? '0').gt(0)) {
    revealResource(discovered, 'slag');
    revealResource(discovered, 'science');
  }
  if ((state.machines.labBench ?? 0) >= 1 || BigNum.from(state.resources.science ?? '0').gt(0)) {
    revealResource(discovered, 'science');
  }
  for (const r of FOUNDRY_RESOURCES) {
    if (r.isMeta) {
      if (state.currentStage >= 2 || state.reforgeCount > 0 || state.lifetimeDesignCores > 0) {
        revealResource(discovered, r.id);
      }
      continue;
    }
    if (
      r.stage >= 2 &&
      (r.stage <= state.currentStage || BigNum.from(state.resources[r.id] ?? '0').gt(0))
    ) {
      revealResource(discovered, r.id);
    }
  }

  // Avance automático del tutorial de 6 pasos (sin bloquear al jugador)
  if (!state.tutorialSkipped && state.tutorialStep !== 'done') {
    const hasExtractor = (state.machines.mineExtractor ?? 0) >= 1;
    const hasSmelter = (state.machines.smelterT1 ?? 0) >= 1 && (state.machines.coalKiln ?? 0) >= 1;
    const hasTech1 = state.unlockedTechs.length >= 1;
    if (state.tutorialStep === 1 && (iron >= 10 || hasExtractor)) {
      state.tutorialStep = 2;
    }
    if (state.tutorialStep === 2 && hasExtractor) {
      state.tutorialStep = 3;
    }
    if (state.tutorialStep === 3 && hasSmelter) {
      state.tutorialStep = 4;
    }
    if (state.tutorialStep === 4 && hasTech1) {
      state.tutorialStep = 5;
    }
    if (
      state.tutorialStep === 5 &&
      (ev.earthThermalZone === 'optimal' || state.currentStage >= 2)
    ) {
      state.tutorialStep = 6;
    }
    if (
      state.tutorialStep === 6 &&
      (Object.values(state.completedContracts).some((n) => n > 0) || state.currentStage >= 3)
    ) {
      state.tutorialStep = 'done';
    }
  }

  if (ev.earthThermalZone === 'optimal' || ev.orbitThermalZone === 'optimal') {
    state.sawOptimalTemp = true;
  }
  state.peakPowerMw = Math.max(state.peakPowerMw, ev.powerSupplyMw);
  state.peakRecyclePercent = Math.max(state.peakRecyclePercent, ev.recyclingEfficiencyPercent);

  const totalContracts = Object.values(state.completedContracts).reduce((a, b) => a + b, 0);
  const anyOverclock = Object.values(state.overclock).some((v) => v >= 1.5);
  const anyRuleEnabled = state.automationRules.some((r) => r.enabled);

  const checks: Array<[string, boolean]> = [
    ['ach_first_press', state.manualPresses >= 1],
    ['ach_press_50', state.manualPresses >= 50],
    ['ach_first_machine', ev.totalMachinesOwned >= 1],
    ['ach_stage_2', state.currentStage >= 2],
    ['ach_stage_3', state.currentStage >= 3],
    ['ach_stage_4', state.currentStage >= 4],
    ['ach_stage_5', state.currentStage >= 5],
    ['ach_stage_6', state.currentStage >= 6],
    ['ach_machines_10', ev.totalMachinesOwned >= 10],
    ['ach_machines_35', ev.totalMachinesOwned >= 35],
    ['ach_machines_75', ev.totalMachinesOwned >= 75],
    ['ach_machines_150', ev.totalMachinesOwned >= 150],
    ['ach_optimal_temp', state.sawOptimalTemp],
    ['ach_vent_heat', state.manualVents >= 1],
    ['ach_purge_slag', state.manualPurges >= 1],
    ['ach_power_50', state.peakPowerMw >= 50],
    ['ach_power_250', state.peakPowerMw >= 250],
    ['ach_overclock', anyOverclock],
    ['ach_recycle_85', state.peakRecyclePercent >= 85],
    ['ach_auto_rule', anyRuleEnabled],
    ['ach_tech_1', state.unlockedTechs.length >= 1],
    ['ach_tech_12', state.unlockedTechs.length >= 12],
    ['ach_tech_25', state.unlockedTechs.length >= 25],
    ['ach_tech_40', state.unlockedTechs.length >= 40],
    ['ach_tech_60', state.unlockedTechs.length >= 60],
    ['ach_contract_1', totalContracts >= 1],
    ['ach_contract_5', totalContracts >= 5],
    ['ach_contract_15', totalContracts >= 15],
    ['ach_steel_1k', steel >= 1000],
    ['ach_alloys_500', alloys >= 500],
    ['ach_reforge_1', state.reforgeCount >= 1],
    ['ach_reforge_3', state.reforgeCount >= 3],
    ['ach_reforge_5', state.reforgeCount >= 5],
    ['ach_rf_upg_1', state.unlockedReforgeUpgrades.length >= 1],
    ['ach_rf_upg_6', state.unlockedReforgeUpgrades.length >= 6],
    ['ach_rf_upg_12', state.unlockedReforgeUpgrades.length >= 12],
    ['ach_cores_25', state.lifetimeDesignCores >= 25],
    ['ach_chal_1', state.completedChallenges.length >= 1],
    ['ach_chal_3', state.completedChallenges.length >= 3],
    ['ach_chal_6', state.completedChallenges.length >= 6],
    ['ach_chal_all', state.completedChallenges.length >= FOUNDRY_CHALLENGES.length],
    ['ach_active_1h', state.activePlaySeconds >= 3600],
    ['ach_active_10h', state.activePlaySeconds >= 36000],
    ['ach_helios_1', state.heliosPhase >= 1],
    ['ach_helios_2', state.heliosPhase >= 2],
    ['ach_helios_3', state.heliosPhase >= 3],
    ['ach_helios_4', state.heliosPhase >= 4],
    ['ach_helios_5', state.heliosPhase >= 5],
  ];

  const unlockedSet = new Set(state.unlockedAchievements);
  for (const [id, met] of checks) {
    if (met && !unlockedSet.has(id)) {
      unlockedSet.add(id);
      state.unlockedAchievements.push(id);
    }
  }

  // Comprobar finalización automática de desafío activo
  if (state.activeChallengeId) {
    const chal = FOUNDRY_CHALLENGES.find((c) => c.id === state.activeChallengeId);
    if (
      chal &&
      (state.currentStage > chal.goalStage ||
        (chal.id === 'helios-master' && BigNum.from(state.resources.stellarCore ?? '0').gte(1)))
    ) {
      if (!state.completedChallenges.includes(chal.id)) {
        state.completedChallenges.push(chal.id);
        state.resources.designCores = BigNum.from(state.resources.designCores ?? '0')
          .add(chal.rewardCores)
          .toCanonicalString();
        state.lifetimeDesignCores += chal.rewardCores;
      }
      state.activeChallengeId = null;
    }
  }
}

export function stepFoundry(
  prev: FoundrySerializedState,
  deltaSeconds: number,
  options: { isActive: boolean } = { isActive: true },
): FoundrySerializedState {
  if (deltaSeconds <= 0) return prev;
  const next: FoundrySerializedState = {
    ...prev,
    resources: { ...prev.resources },
    unlockedAchievements: [...prev.unlockedAchievements],
    completedChallenges: [...prev.completedChallenges],
    discoveredResources: [...prev.discoveredResources],
  };

  // Sobretiempo offline: acelera la simulación sin inflar activePlaySeconds
  let simDelta = deltaSeconds;
  if (options.isActive && next.overtimeSpeed > 1) {
    const neededExtra = deltaSeconds * (next.overtimeSpeed - 1);
    if (next.overtimeBankSeconds > 0) {
      const consumedExtra = Math.min(next.overtimeBankSeconds, neededExtra);
      next.overtimeBankSeconds = Math.max(0, next.overtimeBankSeconds - consumedExtra);
      simDelta = deltaSeconds + consumedExtra;
      if (next.overtimeBankSeconds <= 0.01) {
        next.overtimeBankSeconds = 0;
        next.overtimeSpeed = 1;
      }
    } else {
      next.overtimeSpeed = 1;
    }
  }

  // Soplo de Fuelle / Pulso activo
  if (next.bellowsRemainingSec > 0) {
    next.bellowsRemainingSec = Math.max(0, next.bellowsRemainingSec - deltaSeconds);
  }

  // Eventos dinámicos deterministas (solo activos desde Etapa 2)
  if (options.isActive && next.currentStage >= 2) {
    if (next.activeEvent) {
      const rem = next.activeEvent.remainingSec - deltaSeconds;
      next.activeEvent = rem > 0 ? { ...next.activeEvent, remainingSec: rem } : null;
    } else {
      next.nextEventInSec -= deltaSeconds;
      if (next.nextEventInSec <= 0) {
        const pool = FOUNDRY_EVENTS.filter((e) => e.minStage <= next.currentStage);
        if (pool.length > 0) {
          const r1 = nextPrng(next.eventSeed);
          const r2 = nextPrng(r1.seed);
          const picked = pool[Math.floor(r1.value * pool.length) % pool.length]!;
          next.eventSeed = r2.seed;
          next.activeEvent = {
            id: picked.id,
            remainingSec: picked.durationSec,
            totalSec: picked.durationSec,
          };
          next.nextEventInSec = 140 + Math.floor(r2.value * 90);
        } else {
          next.nextEventInSec = 180;
        }
      }
    }
  }

  // Decaimiento gradual de offsets manuales de enfriamiento / calor
  if (next.earthTempBonusOffset !== 0) {
    next.earthTempBonusOffset =
      Math.abs(next.earthTempBonusOffset) < 0.05
        ? 0
        : next.earthTempBonusOffset * Math.max(0, 1 - simDelta * 0.12);
  }
  if (next.orbitTempBonusOffset !== 0) {
    next.orbitTempBonusOffset =
      Math.abs(next.orbitTempBonusOffset) < 0.05
        ? 0
        : next.orbitTempBonusOffset * Math.max(0, 1 - simDelta * 0.12);
  }

  const ev = evaluatePlant(next);

  // Reglas PLC visuales (comparando en su unidad real: '%' o '°C')
  for (const rule of next.automationRules) {
    if (!rule.enabled) continue;
    if (
      rule.techRequired &&
      !hasTech(next, rule.techRequired) &&
      !hasRf(next, 'rf_auto_keep') &&
      next.reforgeCount < 1
    ) {
      continue;
    }
    if (rule.kind === 'purge_slag' && ev.slagPercent >= rule.thresholdValue) {
      const slag = BigNum.from(next.resources.slag ?? '0');
      next.resources.slag = slag.mul(Math.max(0.2, 1 - 0.18 * simDelta)).toCanonicalString();
    } else if (rule.kind === 'vent_heat' && ev.earthTempC >= rule.thresholdValue) {
      next.earthTempBonusOffset = Math.max(-36, next.earthTempBonusOffset - 4.0 * simDelta);
    } else if (rule.kind === 'science_boost') {
      const ironCap = ev.caps.iron ?? 500;
      const iron = BigNum.from(next.resources.iron ?? '0');
      if (iron.gte((ironCap * rule.thresholdValue) / 100)) {
        const diverted = BigNum.min(iron.mul(0.05 * simDelta), iron.mul(0.2));
        if (diverted.gt(0)) {
          next.resources.iron = iron.sub(diverted).toCanonicalString();
          next.resources.science = BigNum.from(next.resources.science ?? '0')
            .add(diverted.mul(0.25))
            .toCanonicalString();
        }
      }
    } else if (rule.kind === 'throttle_orbit' && ev.orbitTempC >= rule.thresholdValue) {
      next.orbitTempBonusOffset = Math.max(-32, next.orbitTempBonusOffset - 3.0 * simDelta);
    }
  }

  // Avanzar saldos con BigNum respetando límites de almacén y no negatividad
  for (const r of FOUNDRY_RESOURCES) {
    const rate = BigNum.from(ev.netRates[r.id] ?? '0');
    if (rate.eq(0)) continue;
    let updated = BigNum.from(next.resources[r.id] ?? '0').add(rate.mul(simDelta));
    if (updated.lt(0)) updated = BigNum.zero();
    const cap = ev.caps[r.id];
    if (cap !== null && updated.gt(cap)) updated = BigNum.from(cap);
    next.resources[r.id] = updated.toCanonicalString();
  }

  if (options.isActive) {
    next.activePlaySeconds += deltaSeconds;
  } else {
    next.offlineSecondsTotal += deltaSeconds;
  }

  updateProgressionAndAchievements(next, ev);
  return next;
}

export function simulateOfflineProgress(
  state: FoundrySerializedState,
  rawElapsedSeconds: number,
): { nextState: FoundrySerializedState; report: OfflineSummaryReport } {
  const clamped = Math.min(Math.max(0, rawElapsedSeconds), MAX_OFFLINE_SECONDS);
  const wasClamped = rawElapsedSeconds > MAX_OFFLINE_SECONDS;
  if (clamped < 1) {
    return {
      nextState: state,
      report: { elapsedSeconds: 0, wasClamped, overtimeBankAddedSec: 0, gains: [] },
    };
  }

  let current = state;
  const chunkCount = Math.min(200, Math.max(1, Math.ceil(clamped / 60)));
  const stepSec = clamped / chunkCount;
  for (let i = 0; i < chunkCount; i += 1) {
    current = stepFoundry(current, stepSec, { isActive: false });
  }

  // Banco de Sobretiempo: 25% del tiempo offline guardado como presión ×2/×3 (tope 2 h)
  const potentialBank = Math.floor(clamped * OVERTIME_OFFLINE_CONVERT_RATIO);
  const prevBank = current.overtimeBankSeconds;
  const nextBank = Math.min(OVERTIME_BANK_MAX_SEC, prevBank + potentialBank);
  const overtimeBankAddedSec = Math.max(0, nextBank - prevBank);
  current = { ...current, overtimeBankSeconds: nextBank };

  const gains: Array<{ id: ResourceId; amount: string }> = [];
  for (const r of FOUNDRY_RESOURCES) {
    const before = BigNum.from(state.resources[r.id] ?? '0');
    const after = BigNum.from(current.resources[r.id] ?? '0');
    const diff = after.sub(before);
    if (diff.gt(0.5)) {
      gains.push({ id: r.id, amount: diff.toCanonicalString() });
    }
  }

  return {
    nextState: current,
    report: { elapsedSeconds: clamped, wasClamped, overtimeBankAddedSec, gains },
  };
}

// ============ ACCIONES PURAS DEL JUGADOR ============

/**
 * Control manual único evolutivo en el crisol:
 * - 'forge': Forjar Hierro (+2 Fe directo, ×2 con Cámara II)
 * - 'bellows': Soplo de Fuelle (+40% vel. por 8s/10s + +6°C)
 * - 'pulse': Pulso de Catalizador/Magnético (+55%/+65% vel. por 10s)
 */
export function triggerCrucibleAction(state: FoundrySerializedState): FoundrySerializedState {
  const mode = getCrucibleMode(state);
  const next: FoundrySerializedState = {
    ...state,
    resources: { ...state.resources },
    unlockedAchievements: [...state.unlockedAchievements],
    discoveredResources: [...state.discoveredResources],
  };

  if (mode === 'forge') {
    const ev = evaluatePlant(state);
    const pressMult =
      (hasTech(state, 'met_manual_press') ? 2 : 1) * (hasRf(state, 'rf_output_1') ? 1.5 : 1);
    const added = FORGE_BASE_IRON * pressMult;
    let val = BigNum.from(next.resources.iron ?? '0').add(added);
    const cap = ev.caps.iron;
    if (cap !== null && val.gt(cap)) val = BigNum.from(cap);
    next.resources.iron = val.toCanonicalString();
    next.earthTempBonusOffset = Math.min(24, next.earthTempBonusOffset + 2);
  } else if (mode === 'bellows') {
    const bonusDur = hasTech(state, 'met_manual_press') ? 2 : 0;
    next.bellowsRemainingSec = BELLOWS_DURATION_E1_3 + bonusDur;
    next.bellowsUsedCount += 1;
    next.earthTempBonusOffset = Math.min(24, next.earthTempBonusOffset + BELLOWS_HEAT_BOOST_C);
  } else {
    next.bellowsRemainingSec = PULSE_DURATION_E4_6;
    next.bellowsUsedCount += 1;
    next.earthTempBonusOffset = Math.min(24, next.earthTempBonusOffset + 4);
  }

  next.manualPresses += 1;
  updateProgressionAndAchievements(next, evaluatePlant(next));
  return next;
}

export function manualVentHeat(state: FoundrySerializedState): FoundrySerializedState {
  const ev = evaluatePlant(state);
  if (ev.earthTempC <= VENT_VALVE_MIN_TEMP_C && ev.orbitTempC <= VENT_VALVE_MIN_TEMP_C) {
    return state;
  }
  const next: FoundrySerializedState = {
    ...state,
    earthTempBonusOffset: Math.max(-36, state.earthTempBonusOffset - VENT_VALVE_DELTA_C),
    orbitTempBonusOffset: Math.max(-32, state.orbitTempBonusOffset - VENT_VALVE_DELTA_C),
    manualVents: state.manualVents + 1,
    unlockedAchievements: [...state.unlockedAchievements],
    discoveredResources: [...state.discoveredResources],
  };
  updateProgressionAndAchievements(next, evaluatePlant(next));
  return next;
}

export function manualPurgeSlag(state: FoundrySerializedState): FoundrySerializedState {
  const ev = evaluatePlant(state);
  if (ev.slagPercent <= PURGE_VALVE_MIN_SLAG_PCT) {
    return state;
  }
  const slag = BigNum.from(state.resources.slag ?? '0');
  const removed = slag.mul(PURGE_VALVE_RATIO);
  const next: FoundrySerializedState = {
    ...state,
    resources: {
      ...state.resources,
      slag: slag.sub(removed).toCanonicalString(),
    },
    manualPurges: state.manualPurges + 1,
    unlockedAchievements: [...state.unlockedAchievements],
    discoveredResources: [...state.discoveredResources],
  };
  updateProgressionAndAchievements(next, evaluatePlant(next));
  return next;
}

export function buyMachine(
  state: FoundrySerializedState,
  machineId: string,
  qty: BuyQuantity,
): FoundrySerializedState {
  const def = MACHINE_BY_ID[machineId];
  if (!def) return state;
  if (def.techRequired && !hasTech(state, def.techRequired)) return state;
  const owned = state.machines[machineId] ?? 0;
  let count = qty === 'max' ? getMaxAffordableMachine(state, machineId) : qty;
  if (state.activeChallengeId === 'compact-plant') {
    count = Math.min(count, Math.max(0, 6 - owned));
  }
  if (count <= 0) return state;

  const cost = getMachineCost(state, machineId, count);
  const bal = BigNum.from(state.resources[def.costResource] ?? '0');
  if (bal.lt(cost)) return state;

  const next: FoundrySerializedState = {
    ...state,
    resources: {
      ...state.resources,
      [def.costResource]: bal.sub(cost).toCanonicalString(),
    },
    machines: {
      ...state.machines,
      [machineId]: owned + count,
    },
    unlockedAchievements: [...state.unlockedAchievements],
    discoveredResources: [...state.discoveredResources],
  };
  updateProgressionAndAchievements(next, evaluatePlant(next));
  return next;
}

export function setMachineOverclock(
  state: FoundrySerializedState,
  machineId: string,
  level: OverclockLevel,
): FoundrySerializedState {
  if (!MACHINE_BY_ID[machineId]) return state;
  const clamped: OverclockLevel =
    state.activeChallengeId === 'no-overclock' && level > 1
      ? 1
      : state.philosophy === 'green_circuit' && level > GREEN_CIRCUIT_MAX_OC
        ? GREEN_CIRCUIT_MAX_OC
        : level;
  const next: FoundrySerializedState = {
    ...state,
    overclock: { ...state.overclock, [machineId]: clamped },
    activeLoadoutId: null,
    unlockedAchievements: [...state.unlockedAchievements],
    discoveredResources: [...state.discoveredResources],
  };
  updateProgressionAndAchievements(next, evaluatePlant(next));
  return next;
}

export function toggleMachineEnabled(
  state: FoundrySerializedState,
  machineId: string,
): FoundrySerializedState {
  if (!MACHINE_BY_ID[machineId]) return state;
  const cur = state.machineEnabled[machineId] !== false;
  return {
    ...state,
    machineEnabled: { ...state.machineEnabled, [machineId]: !cur },
    activeLoadoutId: null,
  };
}

// ============ MÓDULOS ENCHUFABLES ============

export function craftModule(
  state: FoundrySerializedState,
  moduleId: ModuleId,
): FoundrySerializedState {
  const def = MODULE_BY_ID[moduleId];
  if (!def) return state;
  for (const [resId, req] of Object.entries(def.costs) as Array<[ResourceId, number]>) {
    if (BigNum.from(state.resources[resId] ?? '0').lt(req)) return state;
  }
  const nextResources = { ...state.resources };
  for (const [resId, req] of Object.entries(def.costs) as Array<[ResourceId, number]>) {
    nextResources[resId] = BigNum.from(nextResources[resId] ?? '0')
      .sub(req)
      .toCanonicalString();
  }
  return {
    ...state,
    resources: nextResources,
    moduleInventory: {
      ...state.moduleInventory,
      [moduleId]: (state.moduleInventory[moduleId] ?? 0) + 1,
    },
  };
}

export function equipModule(
  state: FoundrySerializedState,
  machineId: string,
  moduleId: ModuleId,
): FoundrySerializedState {
  if (!MACHINE_BY_ID[machineId] || !MODULE_BY_ID[moduleId]) return state;
  const slots = getModuleSlotsForStage(state.currentStage);
  if (slots <= 0) return state;
  const available = state.moduleInventory[moduleId] ?? 0;
  if (available <= 0) return state;
  const current = state.installedModules[machineId] ?? [];
  if (current.length >= slots) return state;
  return {
    ...state,
    moduleInventory: { ...state.moduleInventory, [moduleId]: available - 1 },
    installedModules: { ...state.installedModules, [machineId]: [...current, moduleId] },
  };
}

export function unequipModule(
  state: FoundrySerializedState,
  machineId: string,
  slotIndex: number,
): FoundrySerializedState {
  const current = state.installedModules[machineId] ?? [];
  const modId = current[slotIndex];
  if (!modId) return state;
  const updated = current.filter((_, idx) => idx !== slotIndex);
  return {
    ...state,
    moduleInventory: {
      ...state.moduleInventory,
      [modId]: (state.moduleInventory[modId] ?? 0) + 1,
    },
    installedModules: { ...state.installedModules, [machineId]: updated },
  };
}

// ============ LOADOUTS / PRESETS ============

export function applyLoadout(
  state: FoundrySerializedState,
  loadoutId: string,
): FoundrySerializedState {
  const loadout = state.loadouts.find((l) => l.id === loadoutId);
  if (!loadout) return state;
  const nextEnabled = { ...state.machineEnabled };
  const nextOc = { ...state.overclock };

  for (const [mId, en] of Object.entries(loadout.machineEnabled)) {
    if (MACHINE_BY_ID[mId]) nextEnabled[mId] = en;
  }
  for (const [mId, rawLv] of Object.entries(loadout.overclock)) {
    if (!MACHINE_BY_ID[mId]) continue;
    let lv: OverclockLevel = rawLv;
    if (state.activeChallengeId === 'no-overclock' && lv > 1) lv = 1;
    if (state.philosophy === 'green_circuit' && lv > GREEN_CIRCUIT_MAX_OC) {
      lv = GREEN_CIRCUIT_MAX_OC;
    }
    nextOc[mId] = lv;
  }

  return {
    ...state,
    machineEnabled: nextEnabled,
    overclock: nextOc,
    activeLoadoutId: loadoutId,
  };
}

export function saveCurrentAsLoadout(
  state: FoundrySerializedState,
  name: string,
): FoundrySerializedState {
  const trimmed = name.trim().slice(0, 20);
  if (!trimmed) return state;
  const customId = `loadout_custom_${state.loadouts.filter((l) => !l.builtin).length + 1}`;
  const entry: PlantLoadout = {
    id: customId,
    name: trimmed,
    builtin: false,
    machineEnabled: { ...state.machineEnabled },
    overclock: { ...state.overclock },
  };
  return {
    ...state,
    loadouts: [...state.loadouts.slice(0, 5), entry],
    activeLoadoutId: customId,
  };
}

export function setOvertimeSpeed(
  state: FoundrySerializedState,
  speed: OvertimeSpeed,
): FoundrySerializedState {
  if (speed > 1 && state.overtimeBankSeconds <= 0) return { ...state, overtimeSpeed: 1 };
  return { ...state, overtimeSpeed: speed };
}

export function setOrbitalPriority(
  state: FoundrySerializedState,
  priority: OrbitalPriority,
): FoundrySerializedState {
  return { ...state, orbitalPriority: priority };
}

// ============ I+D, CONTRATOS, PLC ============

export function buyTech(state: FoundrySerializedState, techId: string): FoundrySerializedState {
  const node = TECH_BY_ID[techId];
  if (!node) return state;
  const unlockedSet = new Set(state.unlockedTechs);
  if (!canUnlockNode(node, unlockedSet, FOUNDRY_TECH_TREE)) return state;
  const sci = BigNum.from(state.resources.science ?? '0');
  if (sci.lt(node.costScience)) return state;

  const next: FoundrySerializedState = {
    ...state,
    resources: {
      ...state.resources,
      science: sci.sub(node.costScience).toCanonicalString(),
    },
    unlockedTechs: [...state.unlockedTechs, techId],
    unlockedAchievements: [...state.unlockedAchievements],
    discoveredResources: [...state.discoveredResources],
  };
  updateProgressionAndAchievements(next, evaluatePlant(next));
  return next;
}

export function deliverContract(
  state: FoundrySerializedState,
  contractId: string,
): FoundrySerializedState {
  const ct = FOUNDRY_CONTRACTS.find((c) => c.id === contractId);
  if (!ct) return state;
  for (const [resId, req] of Object.entries(ct.costs) as Array<[ResourceId, number]>) {
    if (BigNum.from(state.resources[resId] ?? '0').lt(req)) return state;
  }

  const nextResources = { ...state.resources };
  for (const [resId, req] of Object.entries(ct.costs) as Array<[ResourceId, number]>) {
    nextResources[resId] = BigNum.from(nextResources[resId] ?? '0')
      .sub(req)
      .toCanonicalString();
  }

  const evDef = getActiveEventDef(state);
  const eventMult = evDef?.contractBonusMult ?? 1;
  const rewardMult = (hasRf(state, 'rf_contract_2') ? 1.6 : 1) * eventMult;

  nextResources.science = BigNum.from(nextResources.science ?? '0')
    .add(Math.round(ct.rewardScience * rewardMult))
    .toCanonicalString();

  if (ct.rewardBonusResource) {
    const id = ct.rewardBonusResource.id;
    nextResources[id] = BigNum.from(nextResources[id] ?? '0')
      .add(Math.round(ct.rewardBonusResource.amount * rewardMult))
      .toCanonicalString();
  }

  let lifeCores = state.lifetimeDesignCores;
  if (ct.rewardDesignCores) {
    nextResources.designCores = BigNum.from(nextResources.designCores ?? '0')
      .add(ct.rewardDesignCores)
      .toCanonicalString();
    lifeCores += ct.rewardDesignCores;
  }

  const next: FoundrySerializedState = {
    ...state,
    resources: nextResources,
    lifetimeDesignCores: lifeCores,
    completedContracts: {
      ...state.completedContracts,
      [contractId]: (state.completedContracts[contractId] ?? 0) + 1,
    },
    unlockedAchievements: [...state.unlockedAchievements],
    discoveredResources: [...state.discoveredResources],
  };
  updateProgressionAndAchievements(next, evaluatePlant(next));
  return next;
}

export function toggleAutomationRule(
  state: FoundrySerializedState,
  ruleId: string,
): FoundrySerializedState {
  const nextRules = state.automationRules.map((r) => {
    if (r.id !== ruleId) return r;
    if (
      r.techRequired &&
      !hasTech(state, r.techRequired) &&
      !hasRf(state, 'rf_auto_keep') &&
      state.reforgeCount < 1
    ) {
      return r;
    }
    return { ...r, enabled: !r.enabled };
  });
  const next: FoundrySerializedState = {
    ...state,
    automationRules: nextRules,
    unlockedAchievements: [...state.unlockedAchievements],
    discoveredResources: [...state.discoveredResources],
  };
  updateProgressionAndAchievements(next, evaluatePlant(next));
  return next;
}

export function updateAutomationRuleThreshold(
  state: FoundrySerializedState,
  ruleId: string,
  thresholdValue: number,
): FoundrySerializedState {
  return {
    ...state,
    automationRules: state.automationRules.map((r) => {
      if (r.id !== ruleId) return r;
      const clamped = Math.max(r.min, Math.min(r.max, Math.round(thresholdValue)));
      return { ...r, thresholdValue: clamped };
    }),
  };
}

// ============ REFORJA, DESAFÍOS Y HELIOS ============

function returnEquippedModulesToInventory(state: FoundrySerializedState): Record<ModuleId, number> {
  const inv = { ...state.moduleInventory };
  for (const list of Object.values(state.installedModules)) {
    for (const modId of list) {
      inv[modId] = (inv[modId] ?? 0) + 1;
    }
  }
  return inv;
}

export function estimateReforgeGain(state: FoundrySerializedState): number {
  const stageScore = Math.max(0, state.currentStage - 1) * 2.2;
  const techScore = state.unlockedTechs.length * 0.25;
  const machineScore = Object.values(state.machines).reduce((sum, n) => sum + n, 0) * 0.08;
  const heliosScore = state.heliosPhase * 4;
  const raw = stageScore + techScore + machineScore + heliosScore;
  if (raw < 3.5) return 0;
  let gain = Math.floor((raw - 1.5) ** 0.85);
  if (hasRf(state, 'rf_cores_3')) gain = Math.round(gain * 1.4);
  return Math.max(1, gain);
}

export function executeReforge(
  state: FoundrySerializedState,
  philosophy: ReforgePhilosophyId,
): FoundrySerializedState {
  const gain = estimateReforgeGain(state);
  if (gain <= 0) return state;

  const fresh = createInitialFoundryState();
  fresh.philosophy = philosophy;
  fresh.reforgeCount = state.reforgeCount + 1;
  fresh.lifetimeDesignCores = state.lifetimeDesignCores + gain;
  fresh.resources.designCores = BigNum.from(state.resources.designCores ?? '0')
    .add(gain)
    .toCanonicalString();
  fresh.unlockedReforgeUpgrades = [...state.unlockedReforgeUpgrades];
  fresh.unlockedAchievements = [...state.unlockedAchievements];
  fresh.completedChallenges = [...state.completedChallenges];
  fresh.activePlaySeconds = state.activePlaySeconds;
  fresh.offlineSecondsTotal = state.offlineSecondsTotal;
  fresh.peakPowerMw = state.peakPowerMw;
  fresh.peakRecyclePercent = state.peakRecyclePercent;
  fresh.heliosPhase = state.heliosPhase;
  // v2.0: conserva SIEMPRE reglas PLC, módulos, loadouts, codex y omite tutorial tras 1ª Reforja
  fresh.automationRules = state.automationRules.map((r) => ({ ...r }));
  fresh.moduleInventory = returnEquippedModulesToInventory(state);
  fresh.installedModules = {};
  fresh.loadouts = state.loadouts.map((l) => ({
    ...l,
    machineEnabled: { ...l.machineEnabled },
    overclock: { ...l.overclock },
  }));
  fresh.codexReadIds = [...state.codexReadIds];
  fresh.tutorialStep = 'done';
  fresh.tutorialSkipped = true;
  fresh.overtimeBankSeconds = state.overtimeBankSeconds;
  fresh.highPerformanceMode = state.highPerformanceMode;
  fresh.orbitalPriority = state.orbitalPriority;
  fresh.discoveredResources = ['iron', 'ore', 'fuel', 'designCores'];

  if (hasRf(fresh, 'rf_headstart')) {
    fresh.machines.mineExtractor = 2;
    fresh.machines.coalKiln = 1;
    fresh.resources.iron = '50';
  }

  updateProgressionAndAchievements(fresh, evaluatePlant(fresh));
  return fresh;
}

export function buyReforgeUpgrade(
  state: FoundrySerializedState,
  upgradeId: string,
): FoundrySerializedState {
  const upg = REFORGE_UPGRADES.find((u) => u.id === upgradeId);
  if (!upg || state.unlockedReforgeUpgrades.includes(upgradeId)) return state;
  const cores = BigNum.from(state.resources.designCores ?? '0');
  if (cores.lt(upg.cost)) return state;

  const next: FoundrySerializedState = {
    ...state,
    resources: {
      ...state.resources,
      designCores: cores.sub(upg.cost).toCanonicalString(),
    },
    unlockedReforgeUpgrades: [...state.unlockedReforgeUpgrades, upgradeId],
    unlockedAchievements: [...state.unlockedAchievements],
    discoveredResources: [...state.discoveredResources],
  };
  updateProgressionAndAchievements(next, evaluatePlant(next));
  return next;
}

export function startChallenge(
  state: FoundrySerializedState,
  challengeId: string,
): FoundrySerializedState {
  const chal = FOUNDRY_CHALLENGES.find((c) => c.id === challengeId);
  if (!chal) return state;

  const fresh = createInitialFoundryState();
  fresh.activeChallengeId = challengeId;
  fresh.philosophy = state.philosophy;
  fresh.reforgeCount = state.reforgeCount;
  fresh.lifetimeDesignCores = state.lifetimeDesignCores;
  fresh.resources.designCores = state.resources.designCores;
  fresh.unlockedReforgeUpgrades = [...state.unlockedReforgeUpgrades];
  fresh.unlockedAchievements = [...state.unlockedAchievements];
  fresh.completedChallenges = [...state.completedChallenges];
  fresh.activePlaySeconds = state.activePlaySeconds;
  fresh.offlineSecondsTotal = state.offlineSecondsTotal;
  fresh.heliosPhase = state.heliosPhase;
  fresh.automationRules = state.automationRules.map((r) => ({ ...r }));
  fresh.moduleInventory = returnEquippedModulesToInventory(state);
  fresh.installedModules = {};
  fresh.loadouts = state.loadouts.map((l) => ({
    ...l,
    machineEnabled: { ...l.machineEnabled },
    overclock: { ...l.overclock },
  }));
  fresh.codexReadIds = [...state.codexReadIds];
  fresh.tutorialStep = 'done';
  fresh.tutorialSkipped = true;
  fresh.overtimeBankSeconds = state.overtimeBankSeconds;
  fresh.highPerformanceMode = state.highPerformanceMode;
  fresh.discoveredResources = ['iron', 'ore', 'fuel', 'designCores'];

  if (hasRf(fresh, 'rf_headstart')) {
    fresh.machines.mineExtractor = 2;
    fresh.machines.coalKiln = 1;
    fresh.resources.iron = '50';
  }
  updateProgressionAndAchievements(fresh, evaluatePlant(fresh));
  return fresh;
}

export function abandonChallenge(state: FoundrySerializedState): FoundrySerializedState {
  return { ...state, activeChallengeId: null };
}

export function advanceHeliosPhase(state: FoundrySerializedState): FoundrySerializedState {
  const nextPhaseDef = HELIOS_PHASES.find((p) => p.phase === state.heliosPhase + 1);
  if (!nextPhaseDef) return state;
  for (const [resId, cost] of Object.entries(nextPhaseDef.costs) as Array<[ResourceId, number]>) {
    if (BigNum.from(state.resources[resId] ?? '0').lt(cost)) return state;
  }
  const nextResources = { ...state.resources };
  for (const [resId, cost] of Object.entries(nextPhaseDef.costs) as Array<[ResourceId, number]>) {
    nextResources[resId] = BigNum.from(nextResources[resId] ?? '0')
      .sub(cost)
      .toCanonicalString();
  }
  const next: FoundrySerializedState = {
    ...state,
    resources: nextResources,
    heliosPhase: state.heliosPhase + 1,
    unlockedAchievements: [...state.unlockedAchievements],
    discoveredResources: [...state.discoveredResources],
  };
  updateProgressionAndAchievements(next, evaluatePlant(next));
  return next;
}

export function computeCompletionPercent(state: FoundrySerializedState): number {
  const stagePart = ((state.currentStage - 1) / 5) * 40;
  const techPart = (Math.min(66, state.unlockedTechs.length) / 66) * 25;
  const heliosPart = (state.heliosPhase / 5) * 25;
  const chalPart = (state.completedChallenges.length / FOUNDRY_CHALLENGES.length) * 10;
  return Math.min(100, Math.round(stagePart + techPart + heliosPart + chalPart));
}
