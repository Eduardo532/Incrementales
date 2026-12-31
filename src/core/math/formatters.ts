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

export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  if (value < min) return min;
  if (value > max) return max;
  return value;
}

export function lerp(start: number, end: number, t: number): number {
  return start + (end - start) * clamp(t, 0, 1);
}

export function formatDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(Number.isFinite(totalSeconds) ? totalSeconds : 0));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  if (hours > 0) {
    return `${hours} h ${minutes.toString().padStart(2, '0')} m`;
  }
  if (minutes > 0) {
    return `${minutes} m ${seconds.toString().padStart(2, '0')} s`;
  }
  return `${seconds} s`;
}

export function formatPercent(value: number, decimals = 0): string {
  const bounded = clamp(value, 0, 100);
  return `${bounded.toFixed(decimals)}%`;
}

export function formatPlainNumber(
  value: number,
  notation: NumberNotation = 'standard',
  decimals = 2,
): string {
  if (!Number.isFinite(value)) return '0';
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : '';
  if (abs < 1000) {
    return Number.isInteger(value) ? `${value}` : `${sign}${abs.toFixed(Math.min(decimals, 2))}`;
  }
  const exp = Math.floor(Math.log10(abs));
  if (notation === 'scientific') {
    const mantissa = abs / 10 ** exp;
    return `${sign}${mantissa.toFixed(decimals)}e${exp}`;
  }
  if (notation === 'engineering') {
    const engExp = Math.floor(exp / 3) * 3;
    const mantissa = abs / 10 ** engExp;
    return `${sign}${mantissa.toFixed(decimals)}e${engExp}`;
  }
  const tier = Math.floor(exp / 3);
  const suffix = STANDARD_SUFFIXES[tier];
  if (suffix !== undefined) {
    const scaled = abs / 10 ** (tier * 3);
    return `${sign}${scaled.toFixed(decimals)}${suffix}`;
  }
  const mantissa = abs / 10 ** exp;
  return `${sign}${mantissa.toFixed(decimals)}e${exp}`;
}
