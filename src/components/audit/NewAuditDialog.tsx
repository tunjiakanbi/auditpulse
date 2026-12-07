// src/components/audit/NewAuditDialog.tsx — M3 basic dialog (28px radius) for "+ New Audit".
import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { X } from 'lucide-react';
import type { ComplianceFramework, VendorAudit } from '../../types/audit';
import { createAudit } from '../../services/auditService';
import { FilledButton, IconButton, OutlinedButton } from '../ui/buttons';

const FRAMEWORKS: ComplianceFramework[] = ['SOC 2 Type II', 'WCAG 2.1 AA', 'ISO 27001'];

const field =
  'h-12 w-full rounded-[4px] border border-m3-outline bg-m3-container-lowest px-4 text-base text-m3-on-surface outline-none transition-colors focus:border-2 focus:border-m3-primary focus:px-[15px] aria-[invalid=true]:border-m3-error';
const labelCls = 'text-sm font-medium text-m3-on-surface';

const isoDate = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export function NewAuditDialog({
  open,
  onClose,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  onCreated: (audit: VendorAudit) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      setError(null);
      d.showModal();
    } else if (!open && d.open) d.close();
  }, [open]);

  // Computed once per mount (not during every render).
  const [{ minDate, defaultDue }] = useState(() => {
    const today = new Date();
    const due = new Date(today);
    due.setDate(due.getDate() + 14);
    return { minDate: isoDate(today), defaultDue: isoDate(due) };
  });

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const get = (k: string) => String(data.get(k) ?? '').trim();
    setSaving(true);
    setError(null);
    try {
      const audit = await createAudit({
        vendor_name: get('vendor_name'),
        system_description: get('system_description'),
        framework: get('framework') as ComplianceFramework,
        owner_name: get('owner_name'),
        due_date: get('due_date'),
      });
      form.reset();
      onCreated(audit);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create the audit.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <dialog
      ref={ref}
      aria-labelledby="new-audit-title"
      onClose={onClose}
      className="m-auto w-[min(560px,calc(100vw-32px))] rounded-[28px] bg-m3-container-high p-0 text-m3-on-surface backdrop:bg-m3-on-surface/32"
    >
      <form onSubmit={submit} className="flex flex-col gap-5 p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="new-audit-title" className="text-2xl font-semibold">
              New audit
            </h2>
            <p className="mt-1 text-sm text-m3-on-surface-variant">
              Adds a vendor or system to the Q4 2026 cycle with status In Review.
            </p>
          </div>
          <IconButton label="Close new audit dialog" onClick={() => ref.current?.close()}>
            <X className="size-6" aria-hidden />
          </IconButton>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="na-vendor" className={labelCls}>
            Vendor or system name
          </label>
          <input id="na-vendor" name="vendor_name" required maxLength={120} autoComplete="off" className={field} />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="na-desc" className={labelCls}>
            Description
          </label>
          <input
            id="na-desc"
            name="system_description"
            required
            maxLength={160}
            placeholder="e.g. Payroll SaaS for US employees"
            className={field}
          />
        </div>
        <div className="grid gap-5 medium:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="na-framework" className={labelCls}>
              Framework
            </label>
            <select id="na-framework" name="framework" required defaultValue="SOC 2 Type II" className={field}>
              {FRAMEWORKS.map((f) => (
                <option key={f}>{f}</option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="na-due" className={labelCls}>
              Due date
            </label>
            <input
              id="na-due"
              name="due_date"
              type="date"
              required
              min={minDate}
              defaultValue={defaultDue}
              className={field}
            />
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="na-owner" className={labelCls}>
            Owner
          </label>
          <input id="na-owner" name="owner_name" required maxLength={80} autoComplete="name" className={field} />
        </div>

        {error && (
          <p role="alert" className="text-sm text-m3-error">
            {error}
          </p>
        )}

        <div className="flex justify-end gap-3 pt-2">
          <OutlinedButton onClick={() => ref.current?.close()} className="pl-6">
            Cancel
          </OutlinedButton>
          <FilledButton type="submit" disabled={saving} className="pl-6">
            {saving ? 'Creating…' : 'Create audit'}
          </FilledButton>
        </div>
      </form>
    </dialog>
  );
}
