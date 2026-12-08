// Vendor Monogram — tonal circle with initials (Figma: M3 Vendor Monogram). Decorative.
import { initialsFor, toneFor } from '../../lib/vendor';
import type { Tone } from '../../lib/vendor';

const TONE_CLASS: Record<Tone, string> = {
  indigo: 'bg-tone-indigo text-on-tone-indigo',
  sky: 'bg-tone-sky text-on-tone-sky',
  violet: 'bg-tone-violet text-on-tone-violet',
  slate: 'bg-tone-slate text-on-tone-slate',
  fuchsia: 'bg-tone-fuchsia text-on-tone-fuchsia',
  cyan: 'bg-tone-cyan text-on-tone-cyan',
};

export function Monogram({ name, size = 32 }: { name: string; size?: 32 | 40 }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-semibold tracking-[0.2px] ${
        size === 40 ? 'size-10 text-sm' : 'size-8 text-xs'
      } ${TONE_CLASS[toneFor(name)]}`}
    >
      {initialsFor(name)}
    </span>
  );
}
