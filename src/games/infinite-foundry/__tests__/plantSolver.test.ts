import { describe, expect, it } from 'vitest';
import { validateTechTreeDag } from '../../../core/progression/techTree';
import { FOUNDRY_ACHIEVEMENTS } from '../data/reforgeAndChallenges';
import { FOUNDRY_MACHINES } from '../data/machines';
import { FOUNDRY_TECH_TREE } from '../data/techTree';
import { createInitialFoundryState } from '../logic/initialState';
import {
  buyMachine,
  buyTech,
  evaluatePlant,
  executeReforge,
  manualPress,
  manualPurgeSlag,
  manualVentHeat,
  setMachineOverclock,
  simulateOfflineProgress,
  stepFoundry,
  toggleAutomationRule,
} from '../logic/plantSolver';

describe('Infinite Foundry — solver, DAG y reglas físicas', () => {
  it('mantiene un árbol tecnológico DAG válido de 66 nodos sin ciclos ni faltantes', () => {
    expect(FOUNDRY_TECH_TREE).toHaveLength(66);
    expect(FOUNDRY_MACHINES).toHaveLength(27);
    expect(FOUNDRY_ACHIEVEMENTS).toHaveLength(48);
    const check = validateTechTreeDag(FOUNDRY_TECH_TREE);
    expect(check.errors).toEqual([]);
    expect(check.valid).toBe(true);
  });

  it('aplica déficit eléctrico, zona térmica óptima y sobrecalentamiento real', () => {
    const s = createInitialFoundryState();
    s.machines.mineExtractor = 4;
    s.machines.coalKiln = 3;
    s.machines.smelterT1 = 3; // zona óptima 42..78 °C con cooling base 75
    const optEv = evaluatePlant(s);
    expect(optEv.earthThermalZone).toBe('optimal');
    expect(optEv.earthTempC).toBeGreaterThanOrEqual(42);

    // Forzar sobrecalentamiento y déficit eléctrico
    s.machines.smelterT1 = 25;
    s.machines.steelConverter = 12;
    const hotEv = evaluatePlant(s);
    expect(hotEv.earthThermalZone).toBe('overheated');
    expect(hotEv.powerRatio).toBeLessThan(1);

    // Purga manual reduce temperatura
    const vented = manualVentHeat(s);
    expect(evaluatePlant(vented).earthTempC).toBeLessThan(hotEv.earthTempC);
  });

  it('obstruye por escoria alta y permite reciclar o purgar', () => {
    const s = createInitialFoundryState();
    s.machines.mineExtractor = 2;
    s.resources.slag = '365'; // ~97% con cap gigaplant (375)
    const clogged = evaluatePlant(s);
    expect(clogged.slagClogFactor).toBeLessThan(0.6);

    const purged = manualPurgeSlag(s);
    expect(evaluatePlant(purged).slagPercent).toBeLessThan(clogged.slagPercent);
  });

  it('aplica reglas automáticas if/then y doctrinas excluyentes', () => {
    let s = createInitialFoundryState();
    s.resources.science = '10000';
    s = buyTech(s, 'auto_silo_racks');
    s = buyTech(s, 'auto_telemetry');
    s = buyTech(s, 'auto_slag_recovery');
    s = buyTech(s, 'auto_basic_rules');
    s = buyTech(s, 'doc_green_loop');
    // Doctrina excluyente del mismo grupo debe quedar bloqueada
    const attempted = buyTech(s, 'met_manual_press');
    expect(attempted.unlockedTechs).toContain('met_manual_press');
    s = buyTech(s, 'met_manual_press');
    s = buyTech(s, 'met_hard_bits');
    s = buyTech(s, 'met_coke_ovens');
    s = buyTech(s, 'met_blast_draft');
    s = buyTech(s, 'met_steel_smelting');
    s = buyTech(s, 'met_heavy_plates');
    const before = s.unlockedTechs.length;
    s = buyTech(s, 'doc_raw_output');
    expect(s.unlockedTechs.length).toBe(before);

    s.resources.slag = '280';
    s = toggleAutomationRule(s, 'rule_purge_slag');
    s = stepFoundry(s, 2, { isActive: true });
    expect(Number(s.resources.slag)).toBeLessThan(280);
  });

  it('mantiene paridad entre ticks activos y simulación offline sin contar tiempo pasivo como activo', () => {
    let s = createInitialFoundryState();
    s = manualPress(s, 'ore');
    s.resources.iron = '200';
    s = buyMachine(s, 'mineExtractor', 1);
    s = buyMachine(s, 'coalKiln', 1);
    s = setMachineOverclock(s, 'mineExtractor', 1.5);

    const off = simulateOfflineProgress(s, 600);
    expect(off.nextState.activePlaySeconds).toBe(s.activePlaySeconds);
    expect(off.nextState.offlineSecondsTotal).toBe(600);
    expect(off.report.gains.some((g) => g.id === 'ore')).toBe(true);

    // Reforja conserva logros y moneda permanente
    s.currentStage = 3;
    s.unlockedTechs = ['met_manual_press', 'met_hard_bits', 'ene_draft_ducts'];
    const reforged = executeReforge(s, 'green_circuit');
    expect(reforged.reforgeCount).toBe(1);
    expect(Number(reforged.resources.designCores)).toBeGreaterThan(0);
    expect(reforged.philosophy).toBe('green_circuit');
    expect(reforged.unlockedTechs).toEqual([]);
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
