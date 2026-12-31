import Decimal from 'break_eternity.js';
import type { NumberNotation } from '../contracts';

const STANDARD_SUFFIXES = [
  '',
  'K',
  'M',
  'B',
  'T',
  'Qa',
  'Qi',
  'Sx',
  'Sp',
  'Oc',
  'No',
  'Dc',
] as const;

export type BigNumInput = BigNum | Decimal | number | string;

/**
 * Adaptador aislado sobre break_eternity.js para números arbitrariamente grandes.
 * Impide que los juegos dependan directamente de la librería externa y bloquea NaN/Infinity.
 */
export class BigNum {
  private readonly inner: Decimal;

  private constructor(inner: Decimal) {
    if (
      !Number.isFinite(inner.sign) ||
      !Number.isFinite(inner.mag) ||
      !Number.isFinite(inner.layer)
    ) {
      throw new Error('BigNum: valor no finito detectado (NaN o Infinity).');
    }
    this.inner = inner;
  }

  static from(value: BigNumInput): BigNum {
    if (value instanceof BigNum) return value;
    if (value instanceof Decimal) return new BigNum(value);
    if (typeof value === 'number') {
      if (!Number.isFinite(value)) {
        throw new Error(`BigNum.from: número inválido (${value}).`);
      }
      return new BigNum(new Decimal(value));
    }
    const trimmed = value.trim();
    if (!trimmed) {
      throw new Error('BigNum.from: cadena vacía.');
    }
    const parsed = new Decimal(trimmed);
    return new BigNum(parsed);
  }

  static fromCanonicalString(raw: string): BigNum {
    return BigNum.from(raw);
  }

  static zero(): BigNum {
    return new BigNum(Decimal.dZero);
  }

  static one(): BigNum {
    return new BigNum(Decimal.dOne);
  }

  add(other: BigNumInput): BigNum {
    return new BigNum(this.inner.add(BigNum.from(other).inner));
  }

  sub(other: BigNumInput): BigNum {
    return new BigNum(this.inner.sub(BigNum.from(other).inner));
  }

  mul(other: BigNumInput): BigNum {
    return new BigNum(this.inner.mul(BigNum.from(other).inner));
  }

  div(other: BigNumInput): BigNum {
    const divisor = BigNum.from(other).inner;
    if (divisor.eq(0)) {
      throw new Error('BigNum.div: división por cero.');
    }
    return new BigNum(this.inner.div(divisor));
  }

  pow(exponent: BigNumInput): BigNum {
    return new BigNum(this.inner.pow(BigNum.from(exponent).inner));
  }

  log10(): BigNum {
    if (this.inner.lte(0)) {
      throw new Error('BigNum.log10: logaritmo de valor <= 0.');
    }
    return new BigNum(this.inner.log10());
  }

  floor(): BigNum {
    return new BigNum(this.inner.floor());
  }

  neg(): BigNum {
    return new BigNum(this.inner.neg());
  }

  abs(): BigNum {
    return new BigNum(this.inner.abs());
  }

  eq(other: BigNumInput): boolean {
    return this.inner.eq(BigNum.from(other).inner);
  }

  gt(other: BigNumInput): boolean {
    return this.inner.gt(BigNum.from(other).inner);
  }

  gte(other: BigNumInput): boolean {
    return this.inner.gte(BigNum.from(other).inner);
  }

  lt(other: BigNumInput): boolean {
    return this.inner.lt(BigNum.from(other).inner);
  }

  lte(other: BigNumInput): boolean {
    return this.inner.lte(BigNum.from(other).inner);
  }

  static max(a: BigNumInput, b: BigNumInput): BigNum {
    const da = BigNum.from(a);
    const db = BigNum.from(b);
    return da.gte(db) ? da : db;
  }

  static min(a: BigNumInput, b: BigNumInput): BigNum {
    const da = BigNum.from(a);
    const db = BigNum.from(b);
    return da.lte(db) ? da : db;
  }

  toNumber(): number {
    return this.inner.toNumber();
  }

  toCanonicalString(): string {
    return this.inner.toString();
  }

  toRawDecimal(): Decimal {
    return this.inner;
  }

  format(notation: NumberNotation = 'standard', decimals = 2): string {
    return formatBigNum(this, notation, decimals);
  }
}

export function formatBigNum(
  value: BigNumInput,
  notation: NumberNotation = 'standard',
  decimals = 2,
): string {
  const num = BigNum.from(value);
  const raw = num.toRawDecimal();
  if (raw.eq(0)) return '0';
  const sign = raw.lt(0) ? '-' : '';
  const abs = raw.abs();

  if (abs.lt(1000)) {
    const n = abs.toNumber();
    return Number.isInteger(n) ? `${sign}${n}` : `${sign}${n.toFixed(decimals)}`;
  }

  // Magnitudes extremas (layer >= 2, ej. 1e1e10)
  if (abs.layer >= 2) {
    return `${sign}${abs.toExponential(decimals)}`;
  }

  const exp = abs.e;
  const mantissa = abs.m;

  if (notation === 'scientific') {
    return `${sign}${mantissa.toFixed(decimals)}e${exp}`;
  }
  if (notation === 'engineering') {
    const engExp = Math.floor(exp / 3) * 3;
    const shift = exp - engExp;
    const engMantissa = mantissa * 10 ** shift;
    return `${sign}${engMantissa.toFixed(decimals)}e${engExp}`;
  }

  const tier = Math.floor(exp / 3);
  const suffix = STANDARD_SUFFIXES[tier];
  if (suffix !== undefined && tier >= 0) {
    const shift = exp - tier * 3;
    const scaled = mantissa * 10 ** shift;
    return `${sign}${scaled.toFixed(decimals)}${suffix}`;
  }

  return `${sign}${mantissa.toFixed(decimals)}e${exp}`;
}
