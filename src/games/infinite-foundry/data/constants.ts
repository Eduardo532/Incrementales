/**
 * Fuente única de verdad numérica para Infinite Foundry v2.0 (Living Foundry).
 * Toda etiqueta numérica de UI, I+D, filosofías y reglas PLC debe derivarse de aquí
 * para impedir discrepancias entre interfaz y simulación.
 */

export const OPTIMAL_TEMP_MIN_C = 42;
export const OPTIMAL_TEMP_MAX_C = 78;
export const WARM_TEMP_MAX_C = 96;
export const OPTIMAL_TEMP_BASE_BONUS = 0.18;
export const WARM_TEMP_MULT = 0.92;
export const OVERHEATED_BASE_MULT = 0.48;

export const VENT_VALVE_MIN_TEMP_C = 60;
export const VENT_VALVE_DELTA_C = 18;

export const PURGE_VALVE_MIN_SLAG_PCT = 10;
export const PURGE_VALVE_RATIO = 0.5;
export const SLAG_WARN_PCT = 65;
export const SLAG_CRIT_PCT = 90;

export const GREEN_CIRCUIT_MAX_OC = 1.5;

export const TECH_EFFECTS = {
  met_ultra_dies: 0.4,
  met_heavy_rolling: 0.3,
  met_chemical_reagents_cat: 0.25,
  met_chemical_reagents_heat: 0.15,
  ene_smart_baffles_optimal: 0.08,
  ene_helios_core_optimal: 0.15,
  ene_helios_core_overheat_floor: 0.65,
} as const;

export const BELLOWS_DURATION_E1_3 = 8;
export const BELLOWS_MULT_E1_3 = 1.4;
export const BELLOWS_HEAT_BOOST_C = 6;

export const PULSE_DURATION_E4_6 = 10;
export const PULSE_MULT_E4 = 1.55;
export const PULSE_MULT_E5_6 = 1.65;

export const FORGE_BASE_IRON = 2;

export const ORBITAL_CARGO_WEIGHTS = {
  alloys: 1.0,
  circuits: 0.5,
  catalysts: 0.5,
} as const;

export const MAX_OFFLINE_SECONDS = 8 * 3600;
export const OVERTIME_BANK_MAX_SEC = 7200;
export const OVERTIME_OFFLINE_CONVERT_RATIO = 0.25;

export const BASE_EARTH_POWER_MW = 12;
export const BASE_EARTH_COOLING = 75;
export const BASE_ORBIT_COOLING = 50;

export const STAGE_CAP_MULT: Readonly<Record<number, number>> = {
  1: 1,
  2: 3,
  3: 10,
  4: 40,
  5: 180,
  6: 1200,
};

export const TUTORIAL_MIN_IRON_FOR_EXTRACTOR = 10;
export const STAGE_2_IRON_TARGET = 400;
export const STAGE_3_STEEL_TARGET = 1200;
export const STAGE_4_CIRCUITS_TARGET = 2500;
export const STAGE_5_ALLOYS_TARGET = 5000;
export const STAGE_6_MICROCONDUCTORS_TARGET = 12000;
