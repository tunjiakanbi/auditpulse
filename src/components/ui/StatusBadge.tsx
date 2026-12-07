// M3 Status Badge — three-state tonal pill (Figma: M3 Status Badge).
import { CircleAlert, CircleCheck, Clock } from 'lucide-react';
import type { ComplianceStatus } from '../../types/audit';

const STYLES: Record<ComplianceStatus, { cls: string; Icon: typeof CircleCheck }> = {
  Compliant: { cls: 'bg-m3-compliant-container text-m3-compliant', Icon: CircleCheck },
  'In Review': { cls: 'bg-m3-review-container text-m3-review', Icon: Clock },
  'Non-Compliant': { cls: 'bg-m3-error-container text-m3-error', Icon: CircleAlert },
};

export function StatusBadge({ status, className = '' }: { status: ComplianceStatus; className?: string }) {
  const { cls, Icon } = STYLES[status];
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 rounded-full py-1 pr-2.5 pl-2 text-[11px] leading-4 font-medium tracking-[0.5px] whitespace-nowrap ${cls} ${className}`}
    >
      <Icon className="size-3.5" aria-hidden strokeWidth={2.25} />
      {status}
    </span>
  );
}
