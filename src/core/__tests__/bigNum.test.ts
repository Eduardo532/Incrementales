import { describe, expect, it } from 'vitest';
import { BigNum, formatBigNum } from '../math/bigNum';
import { formatDuration, formatPercent, formatPlainNumber } from '../math/formatters';

describe('BigNum adapter (break_eternity.js)', () => {
  it('mantiene precisión por encima de Number.MAX_VALUE (1e308)', () => {
    const a = BigNum.from('1e450');
    const b = BigNum.from('2e450');
    const sum = a.add(b);
    expect(sum.eq('3e450')).toBe(true);
    expect(sum.format('scientific', 2)).toBe('3.00e450');
    expect(BigNum.fromCanonicalString(sum.toCanonicalString()).eq('3e450')).toBe(true);
  });

  it('soporta aritmética y comparaciones básicas', () => {
    const x = BigNum.from(100);
    expect(x.add(50).eq(150)).toBe(true);
    expect(x.sub(30).eq(70)).toBe(true);
    expect(x.mul(3).eq(300)).toBe(true);
    expect(x.div(4).eq(25)).toBe(true);
    expect(x.pow(2).eq(10000)).toBe(true);
    expect(BigNum.max(10, 25).eq(25)).toBe(true);
    expect(BigNum.min(10, 25).eq(10)).toBe(true);
  });

  it('rechaza valores inválidos y división por cero', () => {
    expect(() => BigNum.from(Number.NaN)).toThrow();
    expect(() => BigNum.from(Number.POSITIVE_INFINITY)).toThrow();
    expect(() => BigNum.from('').toCanonicalString()).toThrow();
    expect(() => BigNum.from(10).div(0)).toThrow();
    expect(() => BigNum.from(0).log10()).toThrow();
  });

  it('formatea en standard, scientific y engineering', () => {
    const value = BigNum.from('1.25e9');
    expect(formatBigNum(value, 'standard', 2)).toBe('1.25B');
    expect(formatBigNum(value, 'scientific', 2)).toBe('1.25e9');
    expect(formatBigNum(value, 'engineering', 2)).toBe('1.25e9');

    const big = BigNum.from('4.5e400');
    expect(formatBigNum(big, 'standard', 2)).toBe('4.50e400');
    expect(formatBigNum(big, 'engineering', 2)).toBe('45.00e399');
  });
});

describe('formatters ligeros', () => {
  it('formatea duraciones, porcentajes y números planos', () => {
    expect(formatDuration(45)).toBe('45 s');
    expect(formatDuration(125)).toBe('2 m 05 s');
    expect(formatDuration(3665)).toBe('1 h 01 m');
    expect(formatPercent(140)).toBe('100%');
    expect(formatPlainNumber(1_245_000_000, 'standard')).toBe('1.25B');
    expect(formatPlainNumber(1_245_000_000, 'scientific')).toBe('1.25e9');
  });
});
