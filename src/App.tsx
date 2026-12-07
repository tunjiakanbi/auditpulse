// src/App.tsx — M3 workspace shell: navigation drawer, top app bar, KPI cards,
// filter chips, vendor table, side sheet and New Audit dialog.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Accessibility,
  ChartLine,
  Check,
  ClipboardList,
  FolderCog,
  LayoutDashboard,
  Plus,
  Search,
  ShieldCheck,
  ShieldAlert,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { AuditControl, ComplianceFramework, ComplianceStatus, VendorAudit } from './types/audit';
import {
  fetchAudits,
  toggleControlStatus,
  updateAuditStatus,
} from './services/auditService';
import { isSupabaseConfigured } from './lib/supabase';
import { computeKpis, formatDate } from './lib/format';
import { StatusBadge } from './components/ui/StatusBadge';
import { FilledButton, OutlinedButton, focusRing } from './components/ui/buttons';
import { AuditSideSheet } from './components/audit/AuditSideSheet';
import { NewAuditDialog } from './components/audit/NewAuditDialog';
import { LottieMilestone } from './components/motion/LottieMilestone';
import { Snackbar } from './components/ui/Snackbar';
import { errorMessage } from './lib/errors';
import type { Toast } from './components/ui/Snackbar';

type FrameworkFilter = 'All Frameworks' | ComplianceFramework;
const FILTERS: FrameworkFilter[] = ['All Frameworks', 'SOC 2 Type II', 'WCAG 2.1 AA', 'ISO 27001'];

export default function App() {
  const [audits, setAudits] = useState<VendorAudit[] | null>(null);
  const [filter, setFilter] = useState<FrameworkFilter>('All Frameworks');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [newOpen, setNewOpen] = useState(false);
  const [toast, setToast] = useState<Toast | null>(null);
  const rowButtons = useRef(new Map<string, HTMLButtonElement>());
  const newAuditButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    fetchAudits().then(setAudits);
  }, []);

  const announce = useCallback((message: string, tone: Toast['tone'] = 'success') => {
    setToast({ id: Date.now(), message, tone });
  }, []);
  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 5000);
    return () => window.clearTimeout(t);
  }, [toast]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (audits ?? []).filter(
      (a) =>
        (filter === 'All Frameworks' || a.framework === filter) &&
        (!q || [a.vendor_name, a.system_description, a.owner_name].some((s) => s.toLowerCase().includes(q)))
    );
  }, [audits, filter, query]);

  const kpis = useMemo(() => computeKpis(audits ?? []), [audits]);
  const selected = audits?.find((a) => a.id === selectedId) ?? null;

  // ───────── mutations (optimistic, reverted on failure) ─────────
  const patchAudit = (id: string, fn: (a: VendorAudit) => VendorAudit) =>
    setAudits((list) => list?.map((a) => (a.id === id ? fn(a) : a)) ?? null);

  const onToggleControl = async (control: AuditControl, checked: boolean) => {
    const audit = audits?.find((a) => a.id === control.audit_id);
    if (!audit) return;
    const next: ComplianceStatus = checked ? 'Compliant' : 'In Review';
    const reopen = !checked && audit.status === 'Compliant';
    const snapshot = audit;

    patchAudit(audit.id, (a) => ({
      ...a,
      status: reopen ? 'In Review' : a.status,
      controls: a.controls.map((c) => (c.id === control.id ? { ...c, status: next } : c)),
    }));
    try {
      await toggleControlStatus(control.id, next);
      if (reopen) await updateAuditStatus(audit.id, 'In Review');
      announce(`${control.control_code} marked ${next}.${reopen ? ` ${audit.vendor_name} reopened for review.` : ''}`);
    } catch (e) {
      patchAudit(audit.id, () => snapshot);
      announce(`Couldn't save ${control.control_code}: ${errorMessage(e)}`, 'error');
    }
  };

  const onApprove = async (audit: VendorAudit) => {
    const prev = audit.status;
    patchAudit(audit.id, (a) => ({ ...a, status: 'Compliant' }));
    try {
      await updateAuditStatus(audit.id, 'Compliant');
      announce(`${audit.vendor_name} approved as Compliant.`);
    } catch (e) {
      patchAudit(audit.id, (a) => ({ ...a, status: prev }));
      announce(`Couldn't approve ${audit.vendor_name}: ${errorMessage(e)}`, 'error');
      throw e;
    }
  };

  const closeSheet = useCallback(() => {
    const id = selectedId;
    setSelectedId(null);
    if (id) requestAnimationFrame(() => rowButtons.current.get(id)?.focus());
  }, [selectedId]);

  return (
    <div className="flex min-h-dvh bg-m3-background">
      <NavDrawer />

      <div className="flex min-w-0 grow flex-col">
        {/* M3 Top App Bar */}
        <header className="flex h-16 items-center justify-between gap-4 px-6">
          <div className="flex items-center gap-2 lg:hidden">
            <ShieldCheck className="size-7 text-m3-primary" aria-hidden />
            <span className="text-lg font-semibold">AuditPulse</span>
          </div>
          <label className="relative hidden h-11 w-full max-w-[420px] items-center sm:flex">
            <span className="sr-only">Search vendors, systems and owners</span>
            <Search className="pointer-events-none absolute left-4 size-5 text-m3-on-surface-variant" aria-hidden />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search vendors, systems, owners"
              className={`h-11 w-full rounded-full bg-m3-container-high pr-4 pl-12 text-base text-m3-on-surface placeholder:text-m3-on-surface-variant ${focusRing}`}
            />
          </label>
          <FilledButton
            ref={newAuditButton}
            icon={<Plus className="relative size-[18px]" aria-hidden />}
            onClick={() => setNewOpen(true)}
          >
            New Audit
          </FilledButton>
        </header>

        <main className="flex flex-col gap-5 px-6 pt-4 pb-10" aria-busy={audits === null}>
          <div>
            <h1 className="text-2xl leading-8 font-semibold">Vendors &amp; Audits</h1>
            <p className="text-sm text-m3-on-surface-variant">
              Q4 2026 audit cycle · SOC 2 Type II · WCAG 2.1 AA · ISO 27001
              <span className="ml-2 rounded-full bg-m3-container-low px-2 py-0.5 text-xs">
                {isSupabaseConfigured ? 'Live · Supabase' : 'Offline seed data'}
              </span>
            </p>
          </div>

          {/* Tonal KPI cards */}
          <section aria-label="Key metrics" className="grid gap-4 md:grid-cols-3">
            <KpiCard
              label="Overall Compliance"
              value={`${kpis.compliancePct.toFixed(1)}%`}
              note={`${kpis.compliantControls} of ${kpis.totalControls} controls compliant`}
              Icon={ChartLine}
            />
            <KpiCard
              label="Active Audits"
              value={String(kpis.activeAudits)}
              note={`${kpis.dueSoon} due in the next 30 days`}
              Icon={ClipboardList}
            />
            <KpiCard
              label="Open Findings"
              value={String(kpis.openFindings)}
              note={`Non-compliant controls across ${kpis.findingVendors} vendor${kpis.findingVendors === 1 ? '' : 's'}`}
              noteClass="text-m3-error"
              Icon={ShieldAlert}
            />
          </section>

          {/* M3 Filter chips */}
          <div role="group" aria-label="Filter by framework" className="flex flex-wrap gap-2">
            {FILTERS.map((f) => (
              <FilterChip key={f} label={f} selected={filter === f} onClick={() => setFilter(f)} />
            ))}
          </div>

          {/* M3 Data table card */}
          <section
            aria-label="Vendor audits"
            className="overflow-hidden rounded-xl border border-m3-outline-variant bg-m3-container-lowest"
          >
            {audits === null ? (
              <p className="p-6 text-sm text-m3-on-surface-variant">Loading audits…</p>
            ) : visible.length === 0 ? (
              <div className="flex flex-col items-center gap-3 px-6 py-12 text-center">
                <LottieMilestone variant="empty" />
                <p className="font-semibold">No audits match these filters</p>
                <p className="text-sm text-m3-on-surface-variant">Zero records to review. Try another framework or search.</p>
                <OutlinedButton
                  className="mt-1 pl-6"
                  onClick={() => {
                    setFilter('All Frameworks');
                    setQuery('');
                  }}
                >
                  Clear filters
                </OutlinedButton>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[820px] border-collapse text-left">
                  <caption className="sr-only">
                    Vendor audits, {visible.length} shown. Select a vendor to review its evidence.
                  </caption>
                  <thead className="bg-m3-container-low text-xs font-medium tracking-[0.5px] text-m3-on-surface-variant">
                    <tr className="h-12">
                      <th scope="col" className="px-6 font-medium">Vendor / System</th>
                      <th scope="col" className="w-40 px-4 font-medium">Framework</th>
                      <th scope="col" className="w-40 px-4 font-medium">Owner</th>
                      <th scope="col" className="w-36 px-4 font-medium">Last audit</th>
                      <th scope="col" className="w-40 px-4 pr-6 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visible.map((a) => (
                      <tr
                        key={a.id}
                        onClick={() => setSelectedId(a.id)}
                        className="h-16 cursor-pointer border-t border-m3-outline-variant transition-colors hover:bg-m3-on-surface/[0.04]"
                      >
                        <td className="px-6">
                          <button
                            type="button"
                            ref={(el) => {
                              if (el) rowButtons.current.set(a.id, el);
                              else rowButtons.current.delete(a.id);
                            }}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedId(a.id);
                            }}
                            aria-haspopup="dialog"
                            className={`flex flex-col rounded text-left ${focusRing}`}
                          >
                            <span className="text-sm font-semibold text-m3-on-surface">
                              {a.vendor_name}
                            </span>
                            <span className="text-xs text-m3-on-surface-variant">{a.system_description}</span>
                          </button>
                        </td>
                        <td className="px-4 text-sm text-m3-on-surface-variant">{a.framework}</td>
                        <td className="px-4 text-sm text-m3-on-surface-variant">{a.owner_name}</td>
                        <td className="px-4 text-sm text-m3-on-surface-variant">{formatDate(a.last_audit_date)}</td>
                        <td className="px-4 pr-6">
                          <StatusBadge status={a.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </main>
      </div>

      <AuditSideSheet
        audit={selected}
        onClose={closeSheet}
        onToggleControl={onToggleControl}
        onApprove={onApprove}
        announce={announce}
        toast={toast}
      />

      <NewAuditDialog
        open={newOpen}
        onClose={() => {
          setNewOpen(false);
          newAuditButton.current?.focus();
        }}
        onCreated={(audit) => {
          setAudits((list) => [audit, ...(list ?? [])]);
          setFilter('All Frameworks');
          setQuery('');
          setNewOpen(false);
          announce(`Added ${audit.vendor_name} (${audit.framework}).`);
        }}
      />

      {/* Page-level snackbar; the side sheet renders its own while open (outside content is inert). */}
      {!selected && <Snackbar toast={toast} />}
    </div>
  );
}

function NavDrawer() {
  const items: { label: string; Icon: LucideIcon; active?: boolean }[] = [
    { label: 'Overview', Icon: LayoutDashboard },
    { label: 'Vendors & Audits', Icon: ShieldCheck, active: true },
    { label: 'Accessibility', Icon: Accessibility },
    { label: 'Evidence Library', Icon: FolderCog },
  ];
  return (
    <nav
      aria-label="Primary"
      className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col gap-1 bg-m3-container-low px-3 py-4 lg:flex"
    >
      <div className="flex items-center gap-2.5 px-4 pt-2 pb-6">
        <ShieldCheck className="size-7 text-m3-primary" aria-hidden />
        <span className="text-[22px] font-semibold">AuditPulse</span>
      </div>
      <ul className="flex flex-col gap-1">
        {items.map(({ label, Icon, active }) => (
          <li key={label}>
            <a
              href={active ? '/' : undefined}
              aria-current={active ? 'page' : undefined}
              aria-disabled={active ? undefined : true}
              title={active ? undefined : `${label} — coming soon`}
              className={`flex h-12 items-center gap-3 rounded-full px-4 text-[13px] font-semibold transition-colors duration-200 ease-m3-standard ${focusRing} ${
                active
                  ? 'bg-m3-secondary-container text-m3-on-secondary-container'
                  : 'cursor-default text-m3-on-surface-variant'
              }`}
            >
              <Icon className="size-5" aria-hidden />
              {label}
              {!active && <span className="sr-only">(coming soon)</span>}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function KpiCard({
  label,
  value,
  note,
  noteClass = 'text-m3-on-surface-variant',
  Icon,
}: {
  label: string;
  value: string;
  note: string;
  noteClass?: string;
  Icon: LucideIcon;
}) {
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-m3-outline-variant bg-m3-container-lowest p-5">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-medium text-m3-on-surface-variant">{label}</h2>
        <Icon className="size-5 text-m3-on-surface-variant" aria-hidden />
      </div>
      <p className="text-[32px] leading-10 font-semibold text-m3-on-surface">{value}</p>
      <p className={`text-xs ${noteClass}`}>{note}</p>
    </div>
  );
}

function FilterChip({ label, selected, onClick }: { label: string; selected: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`relative inline-flex h-8 items-center gap-2 overflow-hidden rounded-lg text-sm font-medium tracking-[0.1px] transition-colors duration-200 ease-m3-standard before:absolute before:inset-0 before:bg-current before:opacity-0 hover:before:opacity-[0.08] active:before:opacity-[0.12] ${focusRing} ${
        selected
          ? 'bg-m3-secondary-container pr-3 pl-2 text-m3-on-secondary-container'
          : 'border border-m3-outline bg-m3-container-lowest px-3 text-m3-on-surface-variant'
      }`}
    >
      {selected && <Check className="relative size-4" aria-hidden />}
      <span className="relative">{label}</span>
    </button>
  );
}
