import type { ReactNode } from 'react';

export interface PanelProps {
  children: ReactNode;
  className?: string;
}

export function Panel({ children, className = '' }: PanelProps) {
  return (
    <div
      className={`rounded-[var(--hub-radius-lg)] border border-[var(--hub-border)] bg-[var(--hub-surface-1)] ${className}`}
    >
      {children}
    </div>
  );
}

export function Badge({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold tracking-wide ${className}`}
    >
      {children}
    </span>
  );
}

export function ProgressBar({
  value,
  label,
  accentColor = 'var(--hub-accent)',
}: {
  value: number;
  label: string;
  accentColor?: string;
}) {
  const clamped = Math.min(100, Math.max(0, Number.isFinite(value) ? value : 0));
  return (
    <div className="w-full">
      <div
        role="progressbar"
        aria-label={label}
        aria-valuenow={Math.round(clamped)}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-2 w-full overflow-hidden rounded-full bg-white/10"
      >
        <div
          className="h-full rounded-full transition-[width] duration-300"
          style={{ width: `${clamped}%`, backgroundColor: accentColor }}
        />
      </div>
    </div>
  );
}

export function ResourcePill({
  label,
  value,
  accentColor,
}: {
  label: string;
  value: string;
  accentColor?: string;
}) {
  return (
    <div className="inline-flex items-center gap-2 rounded-[var(--hub-radius-md)] border border-[var(--hub-border)] bg-[var(--hub-surface-2)] px-3 py-1.5">
      {accentColor ? (
        <span
          className="h-2 w-2 rounded-full"
          style={{ backgroundColor: accentColor }}
          aria-hidden="true"
        />
      ) : null}
      <span className="text-xs text-[var(--hub-text-secondary)]">{label}</span>
      <span className="font-mono text-xs font-semibold tabular-nums text-[var(--hub-text-primary)]">
        {value}
      </span>
    </div>
  );
}

export function SkipLink({
  href = '#main-content',
  label = 'Saltar al contenido principal',
}: {
  href?: string;
  label?: string;
}) {
  return (
    <a
      href={href}
      className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-[var(--hub-accent)] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#0B0D12]"
    >
      {label}
    </a>
  );
}
