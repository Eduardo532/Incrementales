import { BigNum, type BigNumInput } from '../math/bigNum';

export interface ResourceDefinition {
  id: string;
  label: string;
  initial?: BigNumInput;
  cap?: BigNumInput;
  allowNegative?: boolean;
}

export interface ResourceModifier {
  id: string;
  category: string;
  type: 'additive' | 'multiplicative';
  value: number;
}

export interface ResourceTransaction {
  timestamp: number;
  resourceId: string;
  delta: string;
  reason: string;
}

export class ResourceLedger {
  private readonly defs = new Map<string, ResourceDefinition>();
  private readonly balances = new Map<string, BigNum>();
  private readonly baseRates = new Map<string, BigNum>();
  private readonly modifiers = new Map<string, ResourceModifier[]>();
  private readonly history: ResourceTransaction[] = [];
  private readonly maxHistory: number;

  constructor(definitions: ResourceDefinition[], maxHistory = 50) {
    this.maxHistory = Math.max(1, maxHistory);
    for (const def of definitions) {
      this.defs.set(def.id, def);
      this.balances.set(def.id, BigNum.from(def.initial ?? 0));
      this.baseRates.set(def.id, BigNum.zero());
      this.modifiers.set(def.id, []);
    }
  }

  getBalance(resourceId: string): BigNum {
    const val = this.balances.get(resourceId);
    if (!val) throw new Error(`Recurso desconocido: ${resourceId}`);
    return val;
  }

  setBalance(resourceId: string, amount: BigNumInput, reason = 'set'): BigNum {
    const def = this.defs.get(resourceId);
    if (!def) throw new Error(`Recurso desconocido: ${resourceId}`);
    let next = BigNum.from(amount);
    if (!def.allowNegative && next.lt(0)) next = BigNum.zero();
    if (def.cap !== undefined) {
      const cap = BigNum.from(def.cap);
      if (next.gt(cap)) next = cap;
    }
    this.balances.set(resourceId, next);
    this.record(resourceId, next.toCanonicalString(), reason);
    return next;
  }

  add(resourceId: string, delta: BigNumInput, reason = 'add'): BigNum {
    const current = this.getBalance(resourceId);
    const inc = BigNum.from(delta);
    const def = this.defs.get(resourceId)!;
    let next = current.add(inc);
    if (!def.allowNegative && next.lt(0)) next = BigNum.zero();
    if (def.cap !== undefined) {
      const cap = BigNum.from(def.cap);
      if (next.gt(cap)) next = cap;
    }
    this.balances.set(resourceId, next);
    this.record(resourceId, inc.toCanonicalString(), reason);
    return next;
  }

  spend(resourceId: string, cost: BigNumInput, reason = 'spend'): boolean {
    const current = this.getBalance(resourceId);
    const amount = BigNum.from(cost);
    if (current.lt(amount)) return false;
    this.balances.set(resourceId, current.sub(amount));
    this.record(resourceId, amount.neg().toCanonicalString(), reason);
    return true;
  }

  convert(
    fromId: string,
    toId: string,
    fromAmount: BigNumInput,
    toAmount: BigNumInput,
    reason = 'convert',
  ): boolean {
    if (!this.spend(fromId, fromAmount, reason)) return false;
    this.add(toId, toAmount, reason);
    return true;
  }

  setBaseRate(resourceId: string, perSecond: BigNumInput): void {
    if (!this.defs.has(resourceId)) throw new Error(`Recurso desconocido: ${resourceId}`);
    this.baseRates.set(resourceId, BigNum.from(perSecond));
  }

  upsertModifier(resourceId: string, mod: ResourceModifier): void {
    const list = this.modifiers.get(resourceId);
    if (!list) throw new Error(`Recurso desconocido: ${resourceId}`);
    const idx = list.findIndex((item) => item.id === mod.id);
    if (idx >= 0) {
      list[idx] = mod;
    } else {
      list.push(mod);
    }
  }

  removeModifier(resourceId: string, modId: string): void {
    const list = this.modifiers.get(resourceId);
    if (!list) return;
    const idx = list.findIndex((item) => item.id === modId);
    if (idx >= 0) list.splice(idx, 1);
  }

  /**
   * Calcula tasa efectiva: aditivos agrupados por categoría, multiplicativos entre categorías.
   */
  getEffectiveRate(resourceId: string): BigNum {
    const base = this.baseRates.get(resourceId);
    if (!base) throw new Error(`Recurso desconocido: ${resourceId}`);
    const list = this.modifiers.get(resourceId) ?? [];
    const additiveByCat = new Map<string, number>();
    let totalMult = 1;

    for (const mod of list) {
      if (mod.type === 'additive') {
        additiveByCat.set(mod.category, (additiveByCat.get(mod.category) ?? 0) + mod.value);
      } else {
        totalMult *= mod.value;
      }
    }

    let rate = base;
    for (const bonus of additiveByCat.values()) {
      rate = rate.mul(Math.max(0, 1 + bonus));
    }
    return rate.mul(Math.max(0, totalMult));
  }

  tick(deltaSeconds: number): void {
    if (deltaSeconds <= 0) return;
    for (const id of this.defs.keys()) {
      const rate = this.getEffectiveRate(id);
      if (!rate.eq(0)) {
        this.add(id, rate.mul(deltaSeconds), 'tick');
      }
    }
  }

  getHistory(): readonly ResourceTransaction[] {
    return this.history;
  }

  serialize(): Record<string, string> {
    const out: Record<string, string> = {};
    for (const [id, val] of this.balances.entries()) {
      out[id] = val.toCanonicalString();
    }
    return out;
  }

  hydrate(snapshot: Record<string, string>): void {
    for (const [id, raw] of Object.entries(snapshot)) {
      if (this.defs.has(id)) {
        this.setBalance(id, BigNum.fromCanonicalString(raw), 'hydrate');
      }
    }
  }

  private record(resourceId: string, delta: string, reason: string): void {
    if (reason === 'tick') return;
    this.history.push({ timestamp: Date.now(), resourceId, delta, reason });
    if (this.history.length > this.maxHistory) {
      this.history.shift();
    }
  }
}
