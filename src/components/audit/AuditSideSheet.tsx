// src/components/audit/AuditSideSheet.tsx
// 540px M3 Modal Side Sheet: 28px left radius, 32% scrim, emphasized-decelerate entrance.
// Native <dialog> gives focus trapping, Esc handling and an inert background for free.
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import type { ChangeEvent, DragEvent } from 'react';
import { Check, FileText, Mail, UploadCloud, X } from 'lucide-react';
import type { AuditControl, VendorAudit } from '../../types/audit';
import { formatDate, sortControls } from '../../lib/format';
import { listEvidence, uploadEvidenceReport } from '../../services/auditService';
import type { EvidenceFile } from '../../services/auditService';
import { LottieMilestone } from '../motion/LottieMilestone';
import { StatusBadge } from '../ui/StatusBadge';
import { Monogram } from '../ui/Monogram';
import { UrgencyChip } from '../ui/UrgencyChip';
import { FilledButton, IconButton, OutlinedButton, focusRing } from '../ui/buttons';
import { Snackbar } from '../ui/Snackbar';
import { errorMessage } from '../../lib/errors';
import type { Toast } from '../ui/Snackbar';

const ENTER_MS = 400;
const EXIT_MS = 200;
const SEAL_MS = 1400;
const MAX_BYTES = 10 * 1024 * 1024;
const ACCEPT = '.pdf,.doc,.docx,application/pdf';

const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

interface Props {
  audit: VendorAudit | null;
  onClose: () => void;
  onToggleControl: (control: AuditControl, checked: boolean) => Promise<void>;
  onApprove: (audit: VendorAudit) => Promise<void>;
  announce: (message: string, tone?: Toast['tone']) => void;
  toast: Toast | null;
}

export function AuditSideSheet({ audit, onClose, onToggleControl, onApprove, announce, toast }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [shown, setShown] = useState(false);
  const [closing, setClosing] = useState(false);
  const open = audit !== null;

  // Open / animate in
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !open || dialog.open) return;
    dialog.showModal();
    setClosing(false);
    const id = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(id);
  }, [open]);

  const requestClose = useCallback(() => {
    if (closing) return;
    setClosing(true);
    setShown(false);
    window.setTimeout(
      () => {
        dialogRef.current?.close();
        setClosing(false);
        onClose();
      },
      reducedMotion() ? 0 : EXIT_MS
    );
  }, [closing, onClose]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="sheet-title"
      onCancel={(e) => {
        e.preventDefault(); // animate out instead of snapping shut on Esc
        requestClose();
      }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-hidden bg-transparent p-0 backdrop:bg-transparent"
    >
      {/* 32% scrim (m3-scrim: #191C20 light / #000 dark) */}
      <div
        aria-hidden="true"
        onClick={requestClose}
        className={`absolute inset-0 bg-m3-scrim/32 transition-opacity motion-reduce:transition-none ${
          shown ? 'opacity-100 duration-400' : 'opacity-0 duration-200'
        }`}
      />
      {audit && (
        <aside
          aria-label="Audit evidence side sheet"
          className={`absolute inset-0 flex w-full flex-col bg-m3-container-high transition-transform motion-reduce:transition-none medium:inset-y-0 medium:right-0 medium:left-auto medium:max-w-[540px] medium:rounded-l-[28px] ${
            shown
              ? 'translate-y-0 ease-m3-emphasized-decelerate medium:translate-x-0'
              : 'translate-y-full ease-m3-emphasized-accelerate medium:translate-x-full medium:translate-y-0'
          }`}
          style={{ transitionDuration: `${shown ? ENTER_MS : EXIT_MS}ms` }}
        >
          <SheetBody
            key={audit.id}
            audit={audit}
            onClose={requestClose}
            onToggleControl={onToggleControl}
            onApprove={onApprove}
            announce={announce}
          />
        </aside>
      )}
      {audit && <Snackbar toast={toast} />}
    </dialog>
  );
}

function SheetBody({
  audit,
  onClose,
  onToggleControl,
  onApprove,
  announce,
}: Omit<Props, 'audit' | 'toast'> & { audit: VendorAudit }) {
  const controls = sortControls(audit.controls);
  const verified = controls.filter((c) => c.status === 'Compliant').length;
  const allVerified = controls.length > 0 && verified === controls.length;
  const approved = audit.status === 'Compliant';

  const [pending, setPending] = useState<Set<string>>(new Set());
  const [approving, setApproving] = useState(false);
  const [sealing, setSealing] = useState(false);
  const approveHintId = useId();

  const toggle = async (control: AuditControl, checked: boolean) => {
    setPending((p) => new Set(p).add(control.id));
    try {
      await onToggleControl(control, checked);
    } finally {
      setPending((p) => {
        const next = new Set(p);
        next.delete(control.id);
        return next;
      });
    }
  };

  const approve = async () => {
    setApproving(true);
    try {
      await onApprove(audit);
      if (!reducedMotion()) {
        setSealing(true);
        window.setTimeout(() => setSealing(false), SEAL_MS);
      }
    } finally {
      setApproving(false);
    }
  };

  const requestEvidence = () => {
    const outstanding = controls.filter((c) => c.status !== 'Compliant');
    const subject = `Evidence request: ${audit.vendor_name} (${audit.framework})`;
    const body = [
      `Hi ${audit.owner_name},`,
      '',
      `Please upload evidence for the following ${audit.framework} controls by ${formatDate(audit.due_date)}:`,
      ...outstanding.map((c) => `• ${c.control_code} · ${c.title} (${c.status})`),
      '',
      'Thanks,',
    ].join('\n');
    window.location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  return (
    <>
      {/* Header */}
      <header className="flex items-start gap-2 px-4 pt-3 pb-4 medium:gap-3 medium:px-6 medium:pt-6">
        <div className="flex min-w-0 grow flex-col gap-2 pt-2.5 medium:pt-0">
          <p className="text-xs font-medium tracking-[0.5px] text-m3-on-surface-variant uppercase">Audit evidence</p>
          <div className="flex items-center gap-3">
            <Monogram name={audit.vendor_name} size={40} />
            <h2
              id="sheet-title"
              tabIndex={-1}
              autoFocus
              className="text-[22px] leading-7 font-semibold text-m3-on-surface outline-none"
            >
              {audit.vendor_name}
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {sealing ? <LottieMilestone variant="seal" /> : <StatusBadge status={audit.status} />}
            <UrgencyChip due={audit.due_date} />
            <p className="text-xs text-m3-on-surface-variant">
              {audit.framework} · Owner: {audit.owner_name}
            </p>
          </div>
        </div>
        <IconButton label="Close audit evidence" onClick={onClose} className="order-first medium:order-none">
          <X className="size-6" aria-hidden />
        </IconButton>
      </header>

      <div className="flex min-h-0 grow flex-col gap-6 overflow-y-auto border-t border-m3-outline-variant px-4 py-5 medium:px-6">
        <EvidenceUpload audit={audit} announce={announce} />

        {/* Controls checklist */}
        <section aria-labelledby="controls-heading" className="flex flex-col gap-3">
          <h3 id="controls-heading" className="text-sm font-semibold text-m3-on-surface">
            Controls ({controls.length}) · {verified} of {controls.length} verified
          </h3>
          {controls.length === 0 ? (
            <p className="rounded-xl border border-dashed border-m3-outline-variant p-4 text-sm text-m3-on-surface-variant">
              No controls have been mapped to this audit yet.
            </p>
          ) : (
            <ul className="flex flex-col gap-3">
              {controls.map((c) => (
                <ControlItem
                  key={c.id}
                  control={c}
                  busy={pending.has(c.id)}
                  onChange={(checked) => toggle(c, checked)}
                />
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Action bar */}
      <footer className="flex flex-col gap-2 border-t border-m3-outline-variant px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] medium:px-6">
        <div className="grid grid-cols-2 gap-3 medium:flex medium:flex-wrap medium:items-center medium:justify-end">
          <OutlinedButton icon={<Mail className="relative size-[18px]" aria-hidden />} onClick={requestEvidence}>
            <span className="medium:hidden">Request</span>
            <span className="hidden medium:inline">Request Evidence</span>
          </OutlinedButton>
          <FilledButton
            icon={<Check className="relative size-[18px]" aria-hidden />}
            onClick={approve}
            disabled={!allVerified || approved || approving}
            aria-describedby={approveHintId}
          >
            {approved ? 'Approved' : approving ? 'Approving…' : (
              <>
                <span className="medium:hidden">Approve</span>
                <span className="hidden medium:inline">Approve Control</span>
              </>
            )}
          </FilledButton>
        </div>
        <p id={approveHintId} className="text-xs text-m3-on-surface-variant medium:text-right">
          {approved
            ? 'All controls verified. This audit is approved as Compliant.'
            : allVerified
              ? 'All controls verified and ready to approve.'
              : controls.length === 0
                ? 'Map controls to this audit before approving.'
                : `Verify all ${controls.length} controls to approve (${controls.length - verified} remaining).`}
        </p>
      </footer>
    </>
  );
}

function ControlItem({
  control,
  busy,
  onChange,
}: {
  control: AuditControl;
  busy: boolean;
  onChange: (checked: boolean) => void;
}) {
  const id = `control-${control.id}`;
  const checked = control.status === 'Compliant';
  return (
    <li className="flex items-center gap-3 rounded-xl border border-m3-outline-variant bg-m3-container-lowest px-4 py-3">
      <span className="relative inline-flex size-[18px] shrink-0">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          disabled={busy}
          aria-describedby={`${id}-meta`}
          onChange={(e) => onChange(e.target.checked)}
          className={`peer size-[18px] cursor-pointer appearance-none rounded-[2px] border-2 border-m3-on-surface-variant transition-colors duration-200 ease-m3-standard checked:border-m3-primary checked:bg-m3-primary disabled:cursor-wait disabled:opacity-60 ${focusRing}`}
        />
        <Check
          aria-hidden
          strokeWidth={3}
          className="pointer-events-none absolute inset-0.5 size-3.5 text-m3-on-primary opacity-0 transition-opacity duration-200 ease-m3-standard peer-checked:opacity-100"
        />
      </span>
      <div className="flex min-w-0 grow flex-col gap-0.5">
        <label htmlFor={id} className="cursor-pointer text-[13px] leading-5 font-semibold text-m3-on-surface">
          {control.control_code} · {control.title}
        </label>
        <p id={`${id}-meta`} className="text-[11px] leading-4 tracking-[0.2px] text-m3-on-surface-variant">
          {control.evidence_summary}
        </p>
      </div>
      <StatusBadge status={control.status} />
    </li>
  );
}

function EvidenceUpload({ audit, announce }: { audit: VendorAudit; announce: Props['announce'] }) {
  const [files, setFiles] = useState<EvidenceFile[]>([]);
  const [uploading, setUploading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const inputId = useId();

  useEffect(() => {
    let live = true;
    listEvidence(audit.id)
      .then((f) => live && setFiles(f))
      .catch((e) => console.warn('[evidence] list failed', e));
    return () => {
      live = false;
    };
  }, [audit.id]);

  const handle = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    if (!/\.(pdf|docx?)$/i.test(file.name)) return setError('Upload a PDF or Word (.doc, .docx) report.');
    if (file.size > MAX_BYTES) return setError('That file is larger than 10 MB.');
    setUploading(file.name);
    try {
      const url = await uploadEvidenceReport(audit.id, file);
      setFiles((f) => [{ name: file.name, url }, ...f]);
      announce(`Uploaded ${file.name} to ${audit.vendor_name}.`);
    } catch (e) {
      setError(`Upload failed: ${errorMessage(e)}`);
    } finally {
      setUploading(null);
    }
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    void handle(e.dataTransfer.files[0]);
  };

  return (
    <section aria-labelledby="evidence-heading" className="flex flex-col gap-3">
      <h3 id="evidence-heading" className="text-sm font-semibold text-m3-on-surface">
        Evidence reports
      </h3>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={`relative flex items-center gap-4 rounded-xl border border-dashed px-4 py-4 transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-m3-primary ${
          dragging ? 'border-m3-primary bg-m3-secondary-container' : 'border-m3-outline bg-m3-container-lowest'
        }`}
      >
        {uploading ? (
          <>
            <LottieMilestone variant="scan" />
            <p role="status" className="text-sm text-m3-on-surface">
              Scanning and uploading <span className="font-semibold">{uploading}</span>…
            </p>
          </>
        ) : (
          <>
            <UploadCloud className="size-8 shrink-0 text-m3-primary" aria-hidden />
            <div className="flex flex-col">
              <label htmlFor={inputId} className="cursor-pointer text-sm font-semibold text-m3-primary underline-offset-2 hover:underline">
                Choose a SOC 2 PDF or WCAG VPAT
                <span className="font-normal text-m3-on-surface-variant"> or drag it here</span>
              </label>
              <span className="text-xs text-m3-on-surface-variant">PDF, DOC or DOCX · up to 10 MB</span>
            </div>
            <input
              id={inputId}
              type="file"
              accept={ACCEPT}
              className="absolute inset-0 cursor-pointer opacity-0"
              onChange={(e: ChangeEvent<HTMLInputElement>) => {
                void handle(e.target.files?.[0]);
                e.target.value = '';
              }}
            />
          </>
        )}
      </div>
      {error && (
        <p role="alert" className="text-xs text-m3-error">
          {error}
        </p>
      )}
      {files.length > 0 && (
        <ul aria-label="Uploaded evidence" className="flex flex-col gap-1">
          {files.map((f) => (
            <li key={f.url}>
              <a
                href={f.url}
                target="_blank"
                rel="noreferrer"
                className={`inline-flex items-center gap-2 rounded text-sm text-m3-primary underline-offset-2 hover:underline ${focusRing}`}
              >
                <FileText className="size-4" aria-hidden />
                {f.name}
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
