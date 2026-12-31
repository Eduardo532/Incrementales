import type { ButtonHTMLAttributes, ReactNode } from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[var(--hub-accent)] text-[#0B0D12] font-semibold hover:bg-[var(--hub-accent-hover)] border border-transparent',
  secondary:
    'bg-[var(--hub-surface-2)] text-[var(--hub-text-primary)] font-medium hover:bg-[var(--hub-surface-3)] border border-[var(--hub-border-strong)]',
  ghost:
    'bg-transparent text-[var(--hub-text-secondary)] font-medium hover:text-[var(--hub-text-primary)] hover:bg-white/5 border border-transparent',
  danger:
    'bg-[#FB7185]/15 text-[#FDA4AF] font-semibold hover:bg-[#FB7185]/25 border border-[#FB7185]/40',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-[38px] px-3 text-xs rounded-[var(--hub-radius-sm)]',
  md: 'min-h-[44px] px-4 text-sm rounded-[var(--hub-radius-md)]',
  lg: 'min-h-[48px] px-6 text-sm rounded-[var(--hub-radius-md)]',
};

export function Button({
  variant = 'secondary',
  size = 'md',
  className = '',
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--hub-accent)] ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...props}
    />
  );
}
