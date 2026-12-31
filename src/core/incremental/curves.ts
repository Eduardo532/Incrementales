import { BigNum, type BigNumInput } from '../math/bigNum';

export function calcGeometricCost(
  baseCost: BigNumInput,
  growthFactor: number,
  owned: number,
): BigNum {
  return BigNum.from(baseCost).mul(BigNum.from(growthFactor).pow(Math.max(0, owned)));
}

/**
 * Calcula el costo exacto de comprar `count` unidades desde `owned` en O(1).
 */
export function calcBulkBuyCost(
  baseCost: BigNumInput,
  growthFactor: number,
  owned: number,
  count: number,
): BigNum {
  const n = Math.max(0, Math.floor(count));
  if (n === 0) return BigNum.zero();
  const first = calcGeometricCost(baseCost, growthFactor, owned);
  if (Math.abs(growthFactor - 1) < 1e-12) {
    return first.mul(n);
  }
  const r = BigNum.from(growthFactor);
  const numerator = r.pow(n).sub(1);
  const denominator = r.sub(1);
  return first.mul(numerator.div(denominator));
}

/**
 * Calcula la cantidad máxima comprable con `currency` usando serie geométrica cerrada.
 */
export function calcMaxAffordable(
  baseCost: BigNumInput,
  growthFactor: number,
  owned: number,
  currency: BigNumInput,
): number {
  const budget = BigNum.from(currency);
  const first = calcGeometricCost(baseCost, growthFactor, owned);
  if (budget.lt(first)) return 0;

  if (Math.abs(growthFactor - 1) < 1e-12) {
    return Math.max(0, Math.floor(budget.div(first).toNumber()));
  }

  const r = BigNum.from(growthFactor);
  const inside = budget.mul(r.sub(1)).div(first).add(1);
  const estimate = Math.floor(inside.log10().div(r.log10()).toNumber());
  let count = Math.max(0, estimate);

  // Ajuste fino por precisión de punto flotante en exponentes
  while (calcBulkBuyCost(baseCost, growthFactor, owned, count + 1).lte(budget)) {
    count += 1;
  }
  while (count > 0 && calcBulkBuyCost(baseCost, growthFactor, owned, count).gt(budget)) {
    count -= 1;
  }
  return count;
}

/**
 * Ganancia sublineal de prestigio para incentivar avanzar más allá de la marca previa.
 */
export function calcPrestigeGain(
  runValue: BigNumInput,
  threshold: BigNumInput,
  exponent = 0.5,
  multiplier: BigNumInput = 1,
): BigNum {
  const val = BigNum.from(runValue);
  const th = BigNum.from(threshold);
  if (val.lt(th) || th.lte(0)) return BigNum.zero();
  return val.div(th).pow(exponent).mul(multiplier).floor();
}
