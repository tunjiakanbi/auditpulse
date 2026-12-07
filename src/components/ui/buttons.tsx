// M3 common buttons + shared focus ring. Press feedback = motion/state-layer/tactile
// (ease-out 150ms, scale 0.98). Hover/pressed state layers at 8% / 12%.
import type { ComponentProps, ReactNode } from 'react';

export const focusRing =
  'outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-m3-primary';

const base = `relative inline-flex h-10 shrink-0 items-center justify-center gap-2 overflow-hidden rounded-full pr-6 pl-4 text-sm font-medium tracking-[0.1px] transition-transform duration-150 ease-out active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100 disabled:cursor-not-allowed ${focusRing}`;

// State layer: a pseudo-element tinted with the content colour.
const stateLayer =
  'before:absolute before:inset-0 before:bg-current before:opacity-0 before:transition-opacity hover:before:opacity-[0.08] active:before:opacity-[0.12] disabled:before:opacity-0';

type Props = ComponentProps<'button'> & { icon?: ReactNode };

export function FilledButton({ icon, children, className = '', ...rest }: Props) {
  return (
    <button
      type="button"
      className={`${base} ${stateLayer} bg-m3-primary text-m3-on-primary disabled:bg-m3-on-surface/12 disabled:text-m3-on-surface/50 ${className}`}
      {...rest}
    >
      {icon}
      <span className="relative">{children}</span>
    </button>
  );
}

export function OutlinedButton({ icon, children, className = '', ...rest }: Props) {
  return (
    <button
      type="button"
      className={`${base} ${stateLayer} border border-m3-outline text-m3-primary disabled:border-m3-on-surface/12 disabled:text-m3-on-surface/50 ${className}`}
      {...rest}
    >
      {icon}
      <span className="relative">{children}</span>
    </button>
  );
}

export function IconButton({
  label,
  children,
  className = '',
  ...rest
}: ComponentProps<'button'> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`relative inline-flex size-10 shrink-0 items-center justify-center rounded-full text-m3-on-surface-variant ${stateLayer} ${focusRing} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
