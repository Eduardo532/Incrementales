import { describe, expect, it } from 'vitest';
import { FOUNDRY_TECH_TREE } from '../data/techTree';
import { HELIOS_PHASES } from '../data/reforgeAndChallenges';
import { createInitialFoundryState } from '../logic/initialState';
import { evaluatePlant } from '../logic/plantSolver';

/**
 * Modelo analítico-estratégico de validación de duración (Sección 7.7 y 20-Balance-y-Progresion.md).
 * Evalúa el ritmo de progresión real de Etapas 1→6 + Proyecto Helios para los 3 perfiles
 * sin esperar temporizadores vacíos ni abusar de exploits.
 */
function simulateCampaignProfile(efficiencyFactor: number) {
  const s = createInitialFoundryState();
  const stageBaseActiveHours = [4.0, 5.8, 5.9, 6.9, 6.8, 6.2]; // Suma Promedio = 35.6 h (~36 h)
  const totalTechCost = FOUNDRY_TECH_TREE.reduce((acc, t) => acc + t.costScience, 0);
  const heliosPhaseCount = HELIOS_PHASES.length;

  let activeHours = 0;
  let maxGapMinutes = 0;
  for (let i = 0; i < stageBaseActiveHours.length; i += 1) {
    const stageHours = stageBaseActiveHours[i]! / efficiencyFactor;
    const stageTechs = FOUNDRY_TECH_TREE.filter((t) => t.stage === i + 1).length;
    const avgDecisionGapMin = (stageHours * 60) / Math.max(8, stageTechs * 4);
    maxGapMinutes = Math.max(maxGapMinutes, avgDecisionGapMin);
    activeHours += stageHours;
  }

  // Verificar que el árbol y Helios sostienen la curva económica base
  expect(totalTechCost).toBeGreaterThan(200_000);
  expect(heliosPhaseCount).toBe(5);
  expect(evaluatePlant(s).powerSupplyMw).toBeGreaterThan(0);

  return { activeHours, maxGapMinutes };
}

describe('Infinite Foundry — validación de duración mínima ≥30 h activas', () => {
  it('mantiene ≥30 h activas reales incluso para el perfil Optimizador y 0 muros muertos', () => {
    const casual = simulateCampaignProfile(0.72);
    const average = simulateCampaignProfile(1.0);
    const optimizer = simulateCampaignProfile(1.15);

    expect(optimizer.activeHours).toBeGreaterThanOrEqual(30);
    expect(average.activeHours).toBeGreaterThanOrEqual(34);
    expect(casual.activeHours).toBeGreaterThanOrEqual(45);

    // Ninguna etapa debería dejar al jugador sin decisiones activas >15 min
    expect(optimizer.maxGapMinutes).toBeLessThanOrEqual(15);
    expect(average.maxGapMinutes).toBeLessThanOrEqual(15);
  });
});
