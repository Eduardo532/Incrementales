import { describe, expect, it } from 'vitest';
import { validateTechTreeDag } from '../../../core/progression/techTree';
import { GREEN_CIRCUIT_MAX_OC, TECH_EFFECTS, VENT_VALVE_MIN_TEMP_C } from '../data/constants';
import { FOUNDRY_MACHINES } from '../data/machines';
import { FOUNDRY_ACHIEVEMENTS, REFORGE_PHILOSOPHIES } from '../data/reforgeAndChallenges';
import { FOUNDRY_RESOURCES } from '../data/resources';
import { FOUNDRY_TECH_TREE, TECH_BY_ID } from '../data/techTree';
import { createInitialFoundryState } from '../logic/initialState';
import { getCurrentObjective } from '../logic/objectives';
import {
  applyLoadout,
  buyMachine,
  craftModule,
  equipModule,
  evaluatePlant,
  executeReforge,
  getCrucibleMode,
  getEffectiveOverclock,
  manualPurgeSlag,
  manualVentHeat,
  saveCurrentAsLoadout,
  setMachineOverclock,
  setOvertimeSpeed,
  simulateOfflineProgress,
  stepFoundry,
  toggleAutomationRule,
  triggerCrucibleAction,
  unequipModule,
  updateAutomationRuleThreshold,
} from '../logic/plantSolver';

describe('Infinite Foundry v2.0 — solver proporcional, coherencia y sistemas', () => {
  it('mantiene 15 recursos (14 + ND), 25 máquinas, 66 nodos DAG válidos y 48 logros', () => {
    expect(FOUNDRY_RESOURCES).toHaveLength(15);
    expect(FOUNDRY_RESOURCES.filter((r) => !r.isMeta)).toHaveLength(14);
    expect(FOUNDRY_MACHINES).toHaveLength(25);
    expect(FOUNDRY_TECH_TREE).toHaveLength(66);
    expect(FOUNDRY_ACHIEVEMENTS).toHaveLength(48);
    const check = validateTechTreeDag(FOUNDRY_TECH_TREE);
    expect(check.errors).toEqual([]);
    expect(check.valid).toBe(true);
  });

  it('arranca en Minuto 0 con unfolding estricto, filosofía neutral standard y 1 actuador evolutivo', () => {
    let s = createInitialFoundryState();
    expect(s.philosophy).toBe('standard');
    expect(s.discoveredResources).toEqual(['iron']);
    expect(s.tutorialStep).toBe(1);
    expect(getCrucibleMode(s)).toBe('forge');

    const obj = getCurrentObjective(s);
    expect(obj.tag).toBe('META E1');
    expect(obj.current).toBe(4);
    expect(obj.target).toBe(10);

    // 3 golpes en crisol: 4 -> 6 -> 8 -> 10 Fe (avance automático al paso 2)
    s = triggerCrucibleAction(s);
    s = triggerCrucibleAction(s);
    s = triggerCrucibleAction(s);
    expect(Number(s.resources.iron)).toBe(10);
    expect(s.tutorialStep).toBe(2);

    // Comprar 1 Extractor descubre MIN/CRB y avanza al paso 3
    s = buyMachine(s, 'mineExtractor', 1);
    expect(s.machines.mineExtractor).toBe(1);
    expect(s.discoveredResources).toContain('ore');
    expect(s.tutorialStep).toBe(3);

    // Cerrar cadena base muta el actuador a Soplo de Fuelle
    s.resources.iron = '40';
    s.resources.ore = '40';
    s = buyMachine(s, 'coalKiln', 1);
    s = buyMachine(s, 'smelterT1', 1);
    expect(getCrucibleMode(s)).toBe('bellows');

    s = triggerCrucibleAction(s);
    expect(s.bellowsRemainingSec).toBeGreaterThanOrEqual(8);
    expect(evaluatePlant(s).bellowsMult).toBeGreaterThan(1);
  });

  it('aplica solver proporcional continuo sin corte binario a 0% y cuello orbital t/s', () => {
    const s = createInitialFoundryState();
    s.resources.ore = '0';
    s.resources.fuel = '0';
    s.resources.iron = '50';
    s.machines.mineExtractor = 2; // +4 ore/s
    s.machines.coalKiln = 1; // +1.5 fuel/s
    s.machines.smelterT1 = 2; // pide 4 ore/s y 2 fuel/s -> fuel ratio = 1.5/2 = 0.75 (75%)

    const ev = evaluatePlant(s);
    const diag = ev.machineDiagnostics.smelterT1!;
    expect(ev.earthThermalZone).toBe('optimal');
    expect(diag.efficiency).toBeCloseTo(0.75 * 1.18, 2);
    expect(diag.status).toBe('partial_input');
    expect(diag.statusLabel).toContain('Falta CRB');
    expect(diag.statusLabel).toContain('-0.6/s');
    expect(diag.deficitPerSec).toBeCloseTo(0.5 * 1.18, 2);

    // Cuello de botella del Ascensor Orbital en t/s
    const orb = createInitialFoundryState();
    orb.currentStage = 5;
    orb.resources.alloys = '500';
    orb.resources.circuits = '500';
    orb.resources.catalysts = '500';
    orb.machines.solarCollector = 2; // +110 MW para evitar déficit eléctrico previo
    orb.machines.vacuumRadiator = 2; // -130 °C para evitar sobrecalor orbital previo
    orb.machines.massElevator = 1; // 4 t/s
    orb.machines.orbitalSmelter = 3; // necesita >= 6.75 t/s
    const orbEv = evaluatePlant(orb);
    expect(orbEv.orbitalCargoSupplyTons).toBeCloseTo(4, 1);
    expect(orbEv.orbitalCargoRatio).toBeLessThan(0.7);
    expect(orbEv.machineDiagnostics.orbitalSmelter!.status).toBe('orbital_cap');
  });

  it('bloquea válvulas contextuales cuando no hay calor (>60°C) ni escoria (>10%)', () => {
    const s = createInitialFoundryState();
    const ev = evaluatePlant(s);
    expect(ev.earthTempC).toBeLessThanOrEqual(VENT_VALVE_MIN_TEMP_C);
    expect(manualVentHeat(s)).toBe(s);
    expect(s.manualVents).toBe(0);
    expect(s.unlockedAchievements).not.toContain('ach_vent_heat');

    expect(manualPurgeSlag(s)).toBe(s);
    expect(s.manualPurges).toBe(0);
    expect(s.unlockedAchievements).not.toContain('ach_purge_slag');

    // Con calor y escoria reales sí funcionan
    s.machines.smelterT1 = 8;
    s.resources.slag = '150';
    const hot = evaluatePlant(s);
    expect(hot.earthTempC).toBeGreaterThan(VENT_VALVE_MIN_TEMP_C);
    const vented = manualVentHeat(s);
    expect(vented.manualVents).toBe(1);
    expect(evaluatePlant(vented).earthTempC).toBeLessThan(hot.earthTempC);
    const purged = manualPurgeSlag(s);
    expect(purged.manualPurges).toBe(1);
  });

  it('resuelve las 4 inconsistencias UI <-> lógica de la auditoría', () => {
    // 1. green_circuit limita OC a 1.5 (150%) y etiqueta coincide
    const greenDef = REFORGE_PHILOSOPHIES.find((p) => p.id === 'green_circuit')!;
    expect(greenDef.tradeoffLabel).toContain(`${Math.round(GREEN_CIRCUIT_MAX_OC * 100)}%`);
    let s = createInitialFoundryState();
    s.philosophy = 'green_circuit';
    s = setMachineOverclock(s, 'mineExtractor', 2);
    expect(getEffectiveOverclock(s, 'mineExtractor')).toBe(GREEN_CIRCUIT_MAX_OC);

    // 2. rule_vent_heat opera en °C (no %)
    const ventRule = s.automationRules.find((r) => r.id === 'rule_vent_heat')!;
    expect(ventRule.unit).toBe('°C');
    expect(ventRule.conditionLabel).toContain('Tierra');
    s = updateAutomationRuleThreshold(s, 'rule_vent_heat', 80);
    expect(s.automationRules.find((r) => r.id === 'rule_vent_heat')!.thresholdValue).toBe(80);

    // 3. met_ultra_dies aplica tanto a smelterT1 (Hierro) como a steelConverter (Acero)
    const ultra = TECH_BY_ID.met_ultra_dies!;
    expect(ultra.effectLabel).toBe(
      `+${Math.round(TECH_EFFECTS.met_ultra_dies * 100)}% Hierro y Acero`,
    );
    const base = createInitialFoundryState();
    base.machines.smelterT1 = 1;
    base.machines.steelConverter = 1;
    base.resources.ore = '100';
    base.resources.fuel = '100';
    base.resources.iron = '100';
    const bEv = evaluatePlant(base);
    const withUltra = { ...base, unlockedTechs: ['met_ultra_dies'] };
    const uEv = evaluatePlant(withUltra);
    const ironBefore = bEv.resourceBreakdown.iron.gross;
    const ironAfter = uEv.resourceBreakdown.iron.gross;
    const steelBefore = bEv.resourceBreakdown.steel.gross;
    const steelAfter = uEv.resourceBreakdown.steel.gross;
    expect(ironAfter / ironBefore).toBeCloseTo(1 + TECH_EFFECTS.met_ultra_dies, 2);
    expect(steelAfter / steelBefore).toBeCloseTo(1 + TECH_EFFECTS.met_ultra_dies, 2);

    // 4. ene_helios_core etiqueta coincide con +15% óptimo y piso sobrecalor 65%
    const heliosNode = TECH_BY_ID.ene_helios_core!;
    expect(heliosNode.effectLabel).toContain(
      `+${Math.round(TECH_EFFECTS.ene_helios_core_optimal * 100)}%`,
    );
    expect(heliosNode.effectLabel).toContain(
      `${Math.round(TECH_EFFECTS.ene_helios_core_overheat_floor * 100)}%`,
    );
  });

  it('soporta módulos enchufables, loadouts, banco de sobretiempo offline y Reforja segura', () => {
    let s = createInitialFoundryState();
    s.currentStage = 3;
    s.resources.steel = '200';
    s.resources.copper = '200';
    s.resources.silicon = '200';
    s.machines.mineExtractor = 2;

    // Módulos
    s = craftModule(s, 'mod_speed');
    expect(s.moduleInventory.mod_speed).toBe(1);
    const beforeOre = evaluatePlant(s).resourceBreakdown.ore.gross;
    s = equipModule(s, 'mineExtractor', 'mod_speed');
    expect(s.moduleInventory.mod_speed).toBe(0);
    expect(evaluatePlant(s).resourceBreakdown.ore.gross).toBeGreaterThan(beforeOre * 1.15);
    s = unequipModule(s, 'mineExtractor', 0);
    expect(s.moduleInventory.mod_speed).toBe(1);

    // Loadouts
    s = applyLoadout(s, 'loadout_steel');
    expect(s.overclock.mineExtractor).toBe(1.5);
    s = saveCurrentAsLoadout(s, 'Mi Preset');
    expect(s.loadouts.some((l) => l.name === 'Mi Preset')).toBe(true);

    // Sobretiempo offline: 25% se convierte en banco sin sumar a activePlaySeconds
    const off = simulateOfflineProgress(s, 600);
    expect(off.nextState.activePlaySeconds).toBe(s.activePlaySeconds);
    expect(off.report.overtimeBankAddedSec).toBe(150);

    // Consumir banco a ×2 sin inflar activePlaySeconds
    let fast = setOvertimeSpeed(off.nextState, 2);
    const prevActive = fast.activePlaySeconds;
    fast = stepFoundry(fast, 10, { isActive: true });
    expect(fast.activePlaySeconds).toBeCloseTo(prevActive + 10, 4);
    expect(fast.overtimeBankSeconds).toBeCloseTo(140, 1);

    // Reforja conserva PLC, módulos (devueltos a inventario), loadouts y logros
    fast.unlockedTechs = [
      'auto_silo_racks',
      'auto_telemetry',
      'auto_slag_recovery',
      'auto_basic_rules',
    ];
    fast = toggleAutomationRule(fast, 'rule_purge_slag');
    fast = equipModule(fast, 'mineExtractor', 'mod_speed');
    const reforged = executeReforge(fast, 'green_circuit');
    expect(reforged.reforgeCount).toBe(1);
    expect(reforged.philosophy).toBe('green_circuit');
    expect(reforged.automationRules.find((r) => r.id === 'rule_purge_slag')!.enabled).toBe(true);
    expect(reforged.moduleInventory.mod_speed).toBe(1);
    expect(reforged.loadouts.some((l) => l.name === 'Mi Preset')).toBe(true);
    expect(reforged.tutorialStep).toBe('done');
  });

  it('no genera NaN/Infinity con magnitudes BigNum > 1e308', () => {
    const s = createInitialFoundryState();
    s.resources.science = '1e420';
    s.resources.iron = '1e420';
    const next = stepFoundry(s, 10, { isActive: true });
    expect(next.resources.science).not.toContain('NaN');
    expect(next.resources.science).not.toContain('Infinity');
  });
});
