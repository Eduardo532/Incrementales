import { calcBulkBuyCost, calcMaxAffordable } from '../../../core/incremental/curves';
import { BigNum } from '../../../core/math/bigNum';
import { canUnlockNode } from '../../../core/progression/techTree';
import { FOUNDRY_CONTRACTS } from '../data/contracts';
import { FOUNDRY_MACHINES, MACHINE_BY_ID, type MachineDef } from '../data/machines';
import {
  FOUNDRY_CHALLENGES,
  HELIOS_PHASES,
  REFORGE_UPGRADES,
  type ReforgePhilosophyId,
} from '../data/reforgeAndChallenges';
import { FOUNDRY_RESOURCES, type ResourceId } from '../data/resources';
import { FOUNDRY_TECH_TREE, TECH_BY_ID } from '../data/techTree';
import { createInitialFoundryState } from './initialState';
import type {
  BuyQuantity,
  FoundrySerializedState,
  MachineDiagnostic,
  OfflineSummaryReport,
  OverclockLevel,
  PlantEvaluation,
  ThermalZone,
} from './types';

export const MAX_OFFLINE_SECONDS = 8 * 3600; // 8 horas de tope seguro
const BASE_EARTH_POWER_MW = 12;
const BASE_EARTH_COOLING = 75;
const BASE_ORBIT_COOLING = 50;

function hasTech(s: FoundrySerializedState, id: string): boolean {
  return s.unlockedTechs.includes(id);
}

function hasRf(s: FoundrySerializedState, id: string): boolean {
  return s.unlockedReforgeUpgrades.includes(id);
}

function hasChallengeReward(s: FoundrySerializedState, id: string): boolean {
  return s.completedChallenges.includes(id);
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
  if (tempC < 42) return 'cold';
  if (tempC <= 78) return 'optimal';
  if (tempC <= 96) return 'warm';
  return 'overheated';
}

function getThermalMultiplier(zone: ThermalZone, state: FoundrySerializedState): number {
  if (zone === 'optimal') {
    let bonus = 1.18;
    if (hasTech(state, 'ene_smart_baffles')) bonus += 0.08;
    if (hasTech(state, 'ene_helios_core')) bonus += 0.15;
    return bonus;
  }
  if (zone === 'warm') return 0.92;
  if (zone === 'overheated') return hasTech(state, 'ene_helios_core') ? 0.65 : 0.48;
  return 1;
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

  // Filosofía de Reforja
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
  if (hasChallengeReward(state, 'helios-master') && state.currentStage >= 5) globalOutput *= 1.5;

  // Reglas activas de Desafío en curso
  if (state.activeChallengeId === 'double-heat') heatGenMult *= 2;
  if (state.activeChallengeId === 'helios-master') {
    heatGenMult *= 1.5;
    slagGenMult *= 1.5;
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
  };
}

function getEffectiveMachineMultiplier(
  def: MachineDef,
  state: FoundrySerializedState,
  globalOutput: number,
  recycleMult: number,
): number {
  let mult = globalOutput;
  if (def.id === 'mineExtractor' && hasTech(state, 'met_hard_bits')) mult *= 1.35;
  if (def.id === 'coalKiln') {
    if (hasTech(state, 'met_coke_ovens')) mult *= 1.35;
    if (hasTech(state, 'ene_fuel_prep')) mult *= 1.25;
  }
  if (def.id === 'smelterT1' && hasTech(state, 'met_blast_draft')) mult *= 1.3;
  if (
    (def.id === 'steelConverter' || def.id === 'copperRefinery') &&
    hasTech(state, 'met_bessemer_2')
  ) {
    mult *= 1.35;
  }
  if (def.id === 'platePress' && hasTech(state, 'met_ultra_dies')) mult *= 1.4;
  if (def.id === 'labBench' && hasTech(state, 'auto_telemetry')) mult *= 1.4;
  if (def.id === 'slagRecyclerT1' || def.id === 'closedLoopRecycler') mult *= recycleMult;
  if (def.id === 'alloyForge' && hasTech(state, 'doc_mass_alloy')) mult *= 1.55;
  if (def.stage >= 4 && def.stage <= 5 && hasTech(state, 'met_zero_defect')) mult *= 1.45;
  if (def.id === 'massElevator') {
    if (hasTech(state, 'orb_mag_tracks')) mult *= 1.45;
    if (hasRf(state, 'rf_orbit_3')) mult *= 1.65;
    if (hasChallengeReward(state, 'heavy-gravity')) mult *= 1.3;
  }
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
  if (state.philosophy === 'green_circuit' && raw > 1.5) return 1.5;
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
  const extraCap = silos * siloUnitBonus;
  const out = {} as Record<ResourceId, number | null>;
  for (const r of FOUNDRY_RESOURCES) {
    if (r.baseCap === null) {
      out[r.id] = null;
    } else {
      out[r.id] = Math.round((r.baseCap + extraCap) * capMult);
    }
  }
  return out;
}

/**
 * Evalúa toda la planta sin mutar el estado (energía, calor, escoria, tasas y diagnósticos).
 */
export function evaluatePlant(state: FoundrySerializedState): PlantEvaluation {
  const mods = computeModifiers(state);
  const caps = getStorageCaps(state, mods.capMult);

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

  for (const def of FOUNDRY_MACHINES) {
    const owned = state.machines[def.id] ?? 0;
    totalMachinesOwned += owned;
    if (owned === 0) continue;
    const enabled = state.machineEnabled[def.id] !== false;
    if (!enabled) continue;
    const oc = getEffectiveOverclock(state, def.id);
    if (oc <= 0) continue;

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
      }
      powerSupplyMw += gen;
    } else if (def.powerMw < 0) {
      const ocPowFactor = oc > 1 ? oc ** 1.35 : oc;
      powerDemandMw += Math.abs(def.powerMw) * owned * ocPowFactor * mods.powerDemandMult;
    }

    const ocHeatFactor = oc > 1 ? oc ** 1.45 : oc;
    if (def.heatLoad > 0) {
      let heat = def.heatLoad * owned * ocHeatFactor * mods.heatGenMult;
      if (def.zone === 'orbit' && hasTech(state, 'auto_self_repair')) heat *= 0.8;
      if (def.zone === 'earth') earthHeatGen += heat;
      else orbitHeatGen += heat;
    } else if (def.heatLoad < 0) {
      const cool =
        Math.abs(def.heatLoad) * owned * oc * (def.zone === 'earth' ? mods.earthCoolMult : 1);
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
  } else if (slagPercent > 65) {
    let penalty = ((slagPercent - 65) / 35) * 0.55;
    if (hasTech(state, 'auto_logistics_ai')) penalty *= 0.7;
    if (hasRf(state, 'rf_zero_clog')) penalty *= 0.55;
    slagClogFactor = Math.max(0.35, 1 - penalty);
  }

  const net: Record<ResourceId, BigNum> = Object.fromEntries(
    FOUNDRY_RESOURCES.map((r) => [r.id, BigNum.zero()]),
  ) as Record<ResourceId, BigNum>;
  const gross: Record<ResourceId, BigNum> = Object.fromEntries(
    FOUNDRY_RESOURCES.map((r) => [r.id, BigNum.zero()]),
  ) as Record<ResourceId, BigNum>;

  const diagnostics: Record<string, MachineDiagnostic> = {};
  let totalSlagGenerated = 0;
  let totalSlagRecycled = 0;

  // Paso 1: calcular producción y consumo bruto por máquina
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
        status: 'off',
        statusLabel: 'Pausada',
      };
      continue;
    }

    const zone = def.zone === 'earth' ? earthThermalZone : orbitThermalZone;
    const thermalMult = getThermalMultiplier(zone, state);
    const ocOutFactor = getOverclockOutputFactor(oc, state);
    const machineMult = getEffectiveMachineMultiplier(
      def,
      state,
      mods.globalOutput,
      mods.recycleMult,
    );
    const effectiveScale = owned * ocOutFactor * powerRatio * thermalMult * slagClogFactor;

    // Verificar si algún insumo está agotado (saldo actual = 0)
    let missingInput = false;
    for (const [inId, perUnit] of Object.entries(def.inputs) as Array<[ResourceId, number]>) {
      const heavyMult =
        def.id === 'massElevator' &&
        inId === 'alloys' &&
        state.activeChallengeId === 'heavy-gravity'
          ? 2
          : 1;
      const balance = BigNum.from(state.resources[inId] ?? '0');
      const neededRate = BigNum.from(perUnit * heavyMult).mul(effectiveScale);
      if (neededRate.gt(0) && balance.lte(0.001) && net[inId].lte(0)) {
        missingInput = true;
      }
    }

    let status: MachineDiagnostic['status'] = 'ok';
    let statusLabel = zone === 'optimal' ? 'Óptimo +°C' : 'Operativa';
    if (missingInput) {
      status = 'no_input';
      statusLabel = 'Falta insumo';
    } else if (powerRatio < 0.99 && def.powerMw < 0) {
      status = 'low_power';
      statusLabel = 'Déficit MW';
    } else if (zone === 'overheated') {
      status = 'overheated';
      statusLabel = 'Sobrecalentado';
    } else if (slagClogFactor < 0.95) {
      status = 'slag_clog';
      statusLabel = 'Escoria alta';
    }

    const inputFactor = missingInput ? 0 : 1;

    for (const [inId, perUnit] of Object.entries(def.inputs) as Array<[ResourceId, number]>) {
      const heavyMult =
        def.id === 'massElevator' &&
        inId === 'alloys' &&
        state.activeChallengeId === 'heavy-gravity'
          ? 2
          : 1;
      const consume = BigNum.from(perUnit * heavyMult).mul(effectiveScale * inputFactor);
      net[inId] = net[inId].sub(consume);
      if (inId === 'slag') {
        totalSlagRecycled += consume.toNumber();
      }
    }

    for (const [outId, perUnit] of Object.entries(def.outputs) as Array<[ResourceId, number]>) {
      const outMult = outId === 'science' ? machineMult * mods.scienceMult : machineMult;
      const prod = BigNum.from(perUnit).mul(effectiveScale * outMult * inputFactor);
      net[outId] = net[outId].add(prod);
      gross[outId] = gross[outId].add(prod);
    }

    if (def.slagPerSec && inputFactor > 0) {
      const slagOut = def.slagPerSec * effectiveScale * mods.slagGenMult;
      net.slag = net.slag.add(slagOut);
      gross.slag = gross.slag.add(slagOut);
      totalSlagGenerated += slagOut;
    }

    diagnostics[def.id] = {
      machineId: def.id,
      owned,
      enabled,
      overclock: oc,
      efficiency: missingInput ? 0 : powerRatio * thermalMult * slagClogFactor,
      status,
      statusLabel,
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
  for (const r of FOUNDRY_RESOURCES) {
    netRates[r.id] = net[r.id].toCanonicalString();
    grossRates[r.id] = gross[r.id].toCanonicalString();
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
    caps,
    netRates,
    grossRates,
    machineDiagnostics: diagnostics,
    totalMachinesOwned,
  };
}

function updateProgressionAndAchievements(
  state: FoundrySerializedState,
  ev: PlantEvaluation,
): void {
  // Avance automático de Etapa según hitos técnicos reales
  const iron = BigNum.from(state.resources.iron ?? '0').toNumber();
  const steel = BigNum.from(state.resources.steel ?? '0').toNumber();
  const alloys = BigNum.from(state.resources.alloys ?? '0').toNumber();
  const circuits = BigNum.from(state.resources.circuits ?? '0').toNumber();
  const orbitalMatter = BigNum.from(state.resources.orbitalMatter ?? '0').toNumber();
  const plasma = BigNum.from(state.resources.plasma ?? '0').toNumber();

  let stage = state.currentStage;
  if (
    stage < 2 &&
    (iron >= 80 || state.unlockedTechs.includes('met_steel_smelting') || state.reforgeCount >= 1)
  ) {
    stage = 2;
  }
  if (
    stage < 3 &&
    (steel >= 120 ||
      state.unlockedTechs.includes('ene_liquid_cooling') ||
      state.unlockedTechs.includes('met_silicon_arc'))
  ) {
    stage = 3;
  }
  if (stage < 4 && (circuits >= 80 || state.unlockedTechs.includes('met_polymer_chem'))) {
    stage = 4;
  }
  if (stage < 5 && (alloys >= 120 || state.unlockedTechs.includes('orb_elevator'))) {
    stage = 5;
  }
  if (
    stage < 6 &&
    (orbitalMatter >= 180 || plasma >= 5 || state.unlockedTechs.includes('orb_plasma_confinement'))
  ) {
    stage = 6;
  }
  state.currentStage = stage;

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
  };

  // Decaimiento gradual de offsets manuales de enfriamiento
  if (next.earthTempBonusOffset !== 0) {
    next.earthTempBonusOffset =
      Math.abs(next.earthTempBonusOffset) < 0.05
        ? 0
        : next.earthTempBonusOffset * Math.max(0, 1 - deltaSeconds * 0.15);
  }
  if (next.orbitTempBonusOffset !== 0) {
    next.orbitTempBonusOffset =
      Math.abs(next.orbitTempBonusOffset) < 0.05
        ? 0
        : next.orbitTempBonusOffset * Math.max(0, 1 - deltaSeconds * 0.15);
  }

  const ev = evaluatePlant(next);

  // Aplicar reglas automáticas if/then desbloqueadas
  for (const rule of next.automationRules) {
    if (!rule.enabled) continue;
    if (rule.techRequired && !hasTech(next, rule.techRequired) && !hasRf(next, 'rf_auto_keep')) {
      continue;
    }
    if (rule.kind === 'purge_slag' && ev.slagPercent >= rule.thresholdPercent) {
      const slag = BigNum.from(next.resources.slag ?? '0');
      next.resources.slag = slag.mul(Math.max(0.2, 1 - 0.18 * deltaSeconds)).toCanonicalString();
    } else if (rule.kind === 'vent_heat' && ev.earthTempC >= rule.thresholdPercent) {
      next.earthTempBonusOffset = Math.max(-28, next.earthTempBonusOffset - 3.5 * deltaSeconds);
    } else if (rule.kind === 'science_boost') {
      const ironCap = ev.caps.iron ?? 600;
      const iron = BigNum.from(next.resources.iron ?? '0');
      if (iron.gte((ironCap * rule.thresholdPercent) / 100)) {
        const diverted = BigNum.min(iron.mul(0.05 * deltaSeconds), iron.mul(0.2));
        if (diverted.gt(0)) {
          next.resources.iron = iron.sub(diverted).toCanonicalString();
          next.resources.science = BigNum.from(next.resources.science ?? '0')
            .add(diverted.mul(0.25))
            .toCanonicalString();
        }
      }
    } else if (rule.kind === 'throttle_orbit' && ev.orbitTempC >= rule.thresholdPercent) {
      next.orbitTempBonusOffset = Math.max(-24, next.orbitTempBonusOffset - 2.5 * deltaSeconds);
    }
  }

  // Avanzar saldos con BigNum respetando límites de almacén y no negatividad
  for (const r of FOUNDRY_RESOURCES) {
    const rate = BigNum.from(ev.netRates[r.id] ?? '0');
    if (rate.eq(0)) continue;
    let updated = BigNum.from(next.resources[r.id] ?? '0').add(rate.mul(deltaSeconds));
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
    return { nextState: state, report: { elapsedSeconds: 0, wasClamped, gains: [] } };
  }

  let current = state;
  const chunkCount = Math.min(200, Math.max(1, Math.ceil(clamped / 60)));
  const stepSec = clamped / chunkCount;
  for (let i = 0; i < chunkCount; i += 1) {
    current = stepFoundry(current, stepSec, { isActive: false });
  }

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
    report: { elapsedSeconds: clamped, wasClamped, gains },
  };
}

// ============ ACCIONES PURAS DEL JUGADOR ============

export function manualPress(
  state: FoundrySerializedState,
  resource: 'ore' | 'fuel' | 'iron',
): FoundrySerializedState {
  const next = { ...state, resources: { ...state.resources } };
  const pressMult =
    (hasTech(state, 'met_manual_press') ? 2 : 1) * (hasRf(state, 'rf_output_1') ? 1.5 : 1);
  const ev = evaluatePlant(state);
  const addSafe = (id: ResourceId, amt: number) => {
    let val = BigNum.from(next.resources[id] ?? '0').add(amt * pressMult);
    const cap = ev.caps[id];
    if (cap !== null && val.gt(cap)) val = BigNum.from(cap);
    next.resources[id] = val.toCanonicalString();
  };

  if (resource === 'ore') {
    addSafe('ore', 3);
  } else if (resource === 'fuel') {
    addSafe('fuel', 2.5);
  } else {
    const ore = BigNum.from(next.resources.ore ?? '0');
    const fuel = BigNum.from(next.resources.fuel ?? '0');
    if (ore.gte(2) && fuel.gte(1)) {
      next.resources.ore = ore.sub(2).toCanonicalString();
      next.resources.fuel = fuel.sub(1).toCanonicalString();
      addSafe('iron', 2);
      addSafe('slag', 0.4);
      addSafe('science', 0.6);
    }
  }
  next.manualPresses += 1;
  updateProgressionAndAchievements(next, evaluatePlant(next));
  return next;
}

export function manualVentHeat(state: FoundrySerializedState): FoundrySerializedState {
  const next = {
    ...state,
    earthTempBonusOffset: Math.max(-25, state.earthTempBonusOffset - 12),
    orbitTempBonusOffset: Math.max(-25, state.orbitTempBonusOffset - 12),
    manualVents: state.manualVents + 1,
    unlockedAchievements: [...state.unlockedAchievements],
  };
  updateProgressionAndAchievements(next, evaluatePlant(next));
  return next;
}

export function manualPurgeSlag(state: FoundrySerializedState): FoundrySerializedState {
  const slag = BigNum.from(state.resources.slag ?? '0');
  const removed = slag.mul(0.5);
  const next = {
    ...state,
    resources: {
      ...state.resources,
      slag: slag.sub(removed).toCanonicalString(),
    },
    manualPurges: state.manualPurges + 1,
    unlockedAchievements: [...state.unlockedAchievements],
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
      : state.philosophy === 'green_circuit' && level > 1.5
        ? 1.5
        : level;
  const next = {
    ...state,
    overclock: { ...state.overclock, [machineId]: clamped },
    unlockedAchievements: [...state.unlockedAchievements],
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
  };
}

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

  const rewardMult = hasRf(state, 'rf_contract_2') ? 1.6 : 1;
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
    if (r.techRequired && !hasTech(state, r.techRequired) && !hasRf(state, 'rf_auto_keep')) {
      return r;
    }
    return { ...r, enabled: !r.enabled };
  });
  const next = {
    ...state,
    automationRules: nextRules,
    unlockedAchievements: [...state.unlockedAchievements],
  };
  updateProgressionAndAchievements(next, evaluatePlant(next));
  return next;
}

export function updateAutomationRuleThreshold(
  state: FoundrySerializedState,
  ruleId: string,
  thresholdPercent: number,
): FoundrySerializedState {
  const clamped = Math.max(25, Math.min(95, Math.round(thresholdPercent)));
  return {
    ...state,
    automationRules: state.automationRules.map((r) =>
      r.id === ruleId ? { ...r, thresholdPercent: clamped } : r,
    ),
  };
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

  if (hasRf(fresh, 'rf_headstart')) {
    fresh.machines.mineExtractor = 2;
    fresh.machines.coalKiln = 1;
    fresh.resources.iron = '50';
  }
  if (hasRf(fresh, 'rf_auto_keep')) {
    fresh.automationRules = state.automationRules.map((r) => ({ ...r }));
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
  const fresh = executeReforgeOrResetForChallenge(state, challengeId);
  return fresh;
}

function executeReforgeOrResetForChallenge(
  state: FoundrySerializedState,
  challengeId: string | null,
): FoundrySerializedState {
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
  if (hasRf(fresh, 'rf_headstart')) {
    fresh.machines.mineExtractor = 2;
    fresh.machines.coalKiln = 1;
    fresh.resources.iron = '50';
  }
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
