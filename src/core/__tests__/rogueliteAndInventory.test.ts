import { describe, expect, it } from 'vitest';
import { TypedEventBus } from '../events/eventBus';
import { InventoryManager } from '../inventory/inventory';
import { createSeededRng } from '../roguelite/prng';
import { StatsTracker } from '../stats/statsTracker';
import { evaluateAchievements } from '../achievements/achievements';

describe('roguelite PRNG, inventario, eventos y stats', () => {
  it('genera secuencias deterministas para la misma semilla', () => {
    const a = createSeededRng(42);
    const b = createSeededRng(42);
    expect(a.nextInt(1, 100)).toBe(b.nextInt(1, 100));
    expect(a.shuffle([1, 2, 3, 4, 5])).toEqual(b.shuffle([1, 2, 3, 4, 5]));
    expect(
      a.pickWeighted([
        { item: 'common', weight: 10 },
        { item: 'rare', weight: 0 },
      ]),
    ).toBe('common');
  });

  it('apila, filtra y serializa inventario', () => {
    const inv = new InventoryManager(3, [
      { id: 'potion', name: 'Poción', category: 'consumable', rarity: 'common', maxStack: 5 },
      { id: 'relic', name: 'Reliquia', category: 'gear', rarity: 'legendary', maxStack: 1 },
    ]);
    expect(inv.addItem('potion', 7)).toEqual({ added: 7, remainder: 0 });
    expect(inv.addItem('relic', 2)).toEqual({ added: 1, remainder: 1 });
    expect(inv.listStacks({ rarity: 'legendary' })).toHaveLength(1);
    expect(inv.removeItem('potion', 6)).toBe(true);
    expect(inv.countItem('potion')).toBe(1);
  });

  it('emite eventos tipados, rastrea stats y evalúa logros', () => {
    const bus = new TypedEventBus<{ gain: number }>();
    let sum = 0;
    const unsub = bus.on('gain', (n) => (sum += n));
    bus.emit('gain', 5);
    unsub();
    bus.emit('gain', 10);
    expect(sum).toBe(5);

    const stats = new StatsTracker();
    stats.addActiveTime(120);
    stats.increment('clicks', 4);
    stats.recordMax('peak', 99);
    const unlocked = evaluateAchievements(
      [
        {
          id: 'a1',
          title: 'Inicio',
          description: '...',
          condition: (s) => s.counters.clicks! >= 3,
        },
      ],
      new Set(),
      stats.getSnapshot(),
    );
    expect(unlocked.map((a) => a.id)).toEqual(['a1']);
  });
});
