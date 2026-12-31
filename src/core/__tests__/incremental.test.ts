import { describe, expect, it } from 'vitest';
import {
  calcBulkBuyCost,
  calcGeometricCost,
  calcMaxAffordable,
  calcPrestigeGain,
} from '../incremental/curves';
import { BigNum } from '../math/bigNum';
import { ResourceLedger } from '../resources/resourceLedger';
import { canUnlockNode, evaluateMilestones, validateTechTreeDag } from '../progression/techTree';
import { computeOfflineElapsed } from '../time/offline';
import { createGameLoop } from '../time/gameLoop';

describe('curvas incrementales O(1)', () => {
  it('calcBulkBuyCost coincide con suma iterativa exacta', () => {
    let iterative = BigNum.zero();
    for (let i = 3; i < 13; i += 1) {
      iterative = iterative.add(calcGeometricCost(10, 1.15, i));
    }
    const closedForm = calcBulkBuyCost(10, 1.15, 3, 10);
    const diff = closedForm.sub(iterative).abs().toNumber();
    expect(diff).toBeLessThan(1e-6);
  });

  it('calcMaxAffordable devuelve exactamente la máxima compra posible', () => {
    const budget = calcBulkBuyCost(10, 1.12, 0, 15).add(0.5);
    expect(calcMaxAffordable(10, 1.12, 0, budget)).toBe(15);
    expect(calcMaxAffordable(10, 1.12, 0, 5)).toBe(0);
  });

  it('calcPrestigeGain es sublineal y cero bajo umbral', () => {
    expect(calcPrestigeGain(999, 1000, 0.5).eq(0)).toBe(true);
    expect(calcPrestigeGain(4000, 1000, 0.5).eq(2)).toBe(true);
    expect(calcPrestigeGain(16000, 1000, 0.5).eq(4)).toBe(true);
  });
});

describe('ResourceLedger y modificadores', () => {
  it('agrupa aditivos por categoría y multiplica entre categorías', () => {
    const ledger = new ResourceLedger([
      { id: 'ore', label: 'Mineral', initial: 0, cap: 500 },
      { id: 'ingot', label: 'Lingote', initial: 0 },
    ]);
    ledger.setBaseRate('ore', 10);
    ledger.upsertModifier('ore', { id: 'm1', category: 'tech', type: 'additive', value: 0.5 });
    ledger.upsertModifier('ore', { id: 'm2', category: 'tech', type: 'additive', value: 0.5 }); // +100% -> 2x
    ledger.upsertModifier('ore', {
      id: 'm3',
      category: 'prestige',
      type: 'multiplicative',
      value: 3,
    }); // 3x
    expect(ledger.getEffectiveRate('ore').eq(60)).toBe(true);

    ledger.tick(10); // 600 capado a 500
    expect(ledger.getBalance('ore').eq(500)).toBe(true);
    expect(ledger.convert('ore', 'ingot', 200, 50)).toBe(true);
    expect(ledger.getBalance('ore').eq(300)).toBe(true);
    expect(ledger.getBalance('ingot').eq(50)).toBe(true);
    expect(ledger.spend('ore', 1000)).toBe(false);
  });
});

describe('TechTree DAG y tiempo', () => {
  it('detecta ciclos y exclusiones mutuas', () => {
    const cyclic = validateTechTreeDag([
      { id: 'a', label: 'A', requires: ['b'] },
      { id: 'b', label: 'B', requires: ['a'] },
    ]);
    expect(cyclic.valid).toBe(false);

    const nodes = [
      { id: 'root', label: 'Root', requires: [] },
      { id: 'eco', label: 'Eco', requires: ['root'], exclusiveGroup: 'path' },
      { id: 'raw', label: 'Raw', requires: ['root'], exclusiveGroup: 'path' },
    ];
    expect(validateTechTreeDag(nodes).valid).toBe(true);
    expect(canUnlockNode(nodes[2]!, new Set(['root', 'eco']), nodes)).toBe(false);
    expect(
      evaluateMilestones(
        [{ id: 'm1', label: '10', isReached: (n: number) => n >= 10 }],
        new Set(),
        12,
      ),
    ).toHaveLength(1);
  });

  it('acota tiempo offline y gestiona fixed timestep', () => {
    const now = Date.parse('2026-12-31T10:00:00Z');
    expect(computeOfflineElapsed('2026-12-31T08:00:00Z', now, 3600)).toEqual({
      elapsedSeconds: 3600,
      wasClamped: true,
      clockSkewDetected: false,
    });
    expect(computeOfflineElapsed('2026-12-31T12:00:00Z', now, 3600).clockSkewDetected).toBe(true);

    let ticks = 0;
    const loop = createGameLoop({ fixedStepMs: 100, maxDeltaMs: 500, onTick: () => (ticks += 1) });
    loop.stepManual(1200); // acotado a 500 ms -> 5 ticks
    expect(ticks).toBe(5);
  });
});
