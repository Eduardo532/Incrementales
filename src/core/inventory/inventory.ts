export type ItemRarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';

export interface InventoryItemDef {
  id: string;
  name: string;
  category: string;
  rarity: ItemRarity;
  maxStack: number;
  tags?: readonly string[];
}

export interface InventoryStack {
  itemId: string;
  quantity: number;
  slotIndex: number;
}

export interface InventoryFilter {
  category?: string;
  rarity?: ItemRarity;
  query?: string;
}

export class InventoryManager {
  private readonly defs = new Map<string, InventoryItemDef>();
  private readonly stacks = new Map<number, InventoryStack>();
  readonly capacity: number;

  constructor(capacity: number, definitions: readonly InventoryItemDef[] = []) {
    this.capacity = Math.max(1, Math.floor(capacity));
    for (const def of definitions) {
      this.defs.set(def.id, def);
    }
  }

  registerItem(def: InventoryItemDef): void {
    this.defs.set(def.id, def);
  }

  addItem(itemId: string, quantity = 1): { added: number; remainder: number } {
    const def = this.defs.get(itemId);
    if (!def) throw new Error(`Objeto no registrado: ${itemId}`);
    let remaining = Math.max(0, Math.floor(quantity));
    if (remaining === 0) return { added: 0, remainder: 0 };

    // 1. Apilar en slots existentes
    for (const stack of this.stacks.values()) {
      if (remaining === 0) break;
      if (stack.itemId !== itemId) continue;
      const space = def.maxStack - stack.quantity;
      if (space <= 0) continue;
      const take = Math.min(space, remaining);
      stack.quantity += take;
      remaining -= take;
    }

    // 2. Ocupar slots libres
    for (let slot = 0; slot < this.capacity && remaining > 0; slot += 1) {
      if (this.stacks.has(slot)) continue;
      const take = Math.min(def.maxStack, remaining);
      this.stacks.set(slot, { itemId, quantity: take, slotIndex: slot });
      remaining -= take;
    }

    return { added: Math.max(0, Math.floor(quantity)) - remaining, remainder: remaining };
  }

  removeItem(itemId: string, quantity = 1): boolean {
    const target = Math.max(0, Math.floor(quantity));
    if (this.countItem(itemId) < target) return false;
    let left = target;
    const slots = [...this.stacks.values()].filter((s) => s.itemId === itemId);
    slots.sort((a, b) => a.quantity - b.quantity);
    for (const stack of slots) {
      if (left === 0) break;
      const take = Math.min(stack.quantity, left);
      stack.quantity -= take;
      left -= take;
      if (stack.quantity === 0) {
        this.stacks.delete(stack.slotIndex);
      }
    }
    return true;
  }

  countItem(itemId: string): number {
    let total = 0;
    for (const stack of this.stacks.values()) {
      if (stack.itemId === itemId) total += stack.quantity;
    }
    return total;
  }

  listStacks(filter: InventoryFilter = {}): Array<InventoryStack & { def: InventoryItemDef }> {
    const q = filter.query?.trim().toLowerCase() ?? '';
    const out: Array<InventoryStack & { def: InventoryItemDef }> = [];
    for (const stack of this.stacks.values()) {
      const def = this.defs.get(stack.itemId);
      if (!def) continue;
      if (filter.category && def.category !== filter.category) continue;
      if (filter.rarity && def.rarity !== filter.rarity) continue;
      if (q && !def.name.toLowerCase().includes(q) && !def.category.toLowerCase().includes(q)) {
        continue;
      }
      out.push({ ...stack, def });
    }
    out.sort((a, b) => a.slotIndex - b.slotIndex);
    return out;
  }

  serialize(): InventoryStack[] {
    return [...this.stacks.values()].sort((a, b) => a.slotIndex - b.slotIndex);
  }

  hydrate(rawStacks: readonly InventoryStack[]): void {
    this.stacks.clear();
    for (const stack of rawStacks) {
      if (
        stack.slotIndex >= 0 &&
        stack.slotIndex < this.capacity &&
        stack.quantity > 0 &&
        this.defs.has(stack.itemId)
      ) {
        this.stacks.set(stack.slotIndex, { ...stack });
      }
    }
  }
}
