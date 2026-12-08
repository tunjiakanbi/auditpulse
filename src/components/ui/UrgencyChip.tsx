// Due-date Urgency Chip (Figma: M3 Urgency Chip). 8px radius to read differently from the full-pill Status Badge.
import { CircleAlert, Clock } from 'lucide-react';
import { dueInfo } from '../../lib/vendor';
import type { Urgency } from '../../lib/vendor';

const STYLES: Record<Urgency, string> = {
  Overdue: 'bg-m3-error-container text-m3-error',
  Soon: 'bg-m3-review-container text-m3-review',
  Upcoming: 'bg-m3-container-low text-m3-on-surface-variant',
};

export function UrgencyChip({ due }: { due: string }) {
  const { urgency, label } = dueInfo(due);
  const Icon = urgency === 'Overdue' ? CircleAlert : Clock;
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 rounded-lg py-1 pr-2 pl-1.5 text-[11px] leading-4 font-medium tracking-[0.5px] whitespace-nowrap ${STYLES[urgency]}`}
    >
      <Icon className="size-3.5" aria-hidden strokeWidth={2.25} />
      {label}
    </span>
  );
}
